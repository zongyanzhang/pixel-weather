package com.pixelweather.fieldstation;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.webkit.*;
import android.graphics.Color;
import android.net.Uri;
import org.json.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import java.text.SimpleDateFormat;

public final class StationActivity extends Activity {
    private static final String BASE="https://pixelweather.local/";
    private WebView web;
    private SharedPreferences prefs;
    private final Handler main=new Handler(Looper.getMainLooper());
    private final ExecutorService network=Executors.newFixedThreadPool(3);
    private final ExecutorService albumIO=Executors.newSingleThreadExecutor();
    private LocationManager manager;
    private LocationListener listener;
    private String locationToken=null;private boolean locationLookup=false;
    private Runnable locatorTimeout;
    private static final String FIELDS="temperature_2m,weather_code,wind_speed_10m";
    private static final String DAYFIELDS="weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset";
    private static final String[][] PRESETS={{"合肥","31.82","117.23"},{"宁德","26.67","119.55"},{"武汉","30.59","114.30"},{"上海","31.23","121.47"},{"北京","39.90","116.41"},{"深圳","22.54","114.06"},{"杭州","30.27","120.15"},{"成都","30.57","104.07"},{"南京","32.06","118.80"},{"广州","23.13","113.26"},{"西安","34.34","108.94"},{"哈尔滨","45.80","126.53"},{"東京 Tokyo","35.68","139.69"},{"新加坡 Singapore","1.35","103.82"},{"London","51.51","-0.13"},{"Paris","48.85","2.35"},{"New York","40.71","-74.01"},{"Sydney","-33.87","151.21"},{"敦煌","40.14","94.66"},{"桂林","25.27","110.29"},{"青岛","36.07","120.38"},{"Dubai","25.20","55.27"}};
    private static final Set<String> THEMES=new HashSet<>(Arrays.asList("lake","coast","city","sky","forest","desert","rural","river","landmark"));
    @Override public void onCreate(Bundle state){
        super.onCreate(state); prefs=getSharedPreferences("station",MODE_PRIVATE);
        web=new WebView(this);web.setBackgroundColor(0xff203733);
        WebSettings s=web.getSettings();
        s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setMediaPlaybackRequiresUserGesture(true);
        s.setBlockNetworkLoads(false);s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setSupportMultipleWindows(false);
        web.addJavascriptInterface(new Bridge(),"NativeStation");
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
            @Override public boolean shouldOverrideUrlLoading(WebView v,String url){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                String url=r.getUrl().toString();
                if(url.startsWith(BASE)){
                    String path=r.getUrl().getPath();
                    String file=path!=null&&path.startsWith("/")?path.substring(1):"";
                    if(file.matches("music/[a-z0-9-]+\\.ogg"))return musicResponse(file,r.getRequestHeaders().containsKey("Range")?r.getRequestHeaders().get("Range"):r.getRequestHeaders().get("range"));
                    final Set<String> files=new HashSet<>(Arrays.asList("index.html","style.css","station.js","scenes.js","landscapes.js","landmarks.js","coast.js","audio.js","postcards.js","worldscapes.js","world.js","world-catalog26.js","world-china-a.js","world-china-b.js","world-global-b.js","world-china-c.js","world-global-c.js","world-extra-d.js","world-catalog27.js","place-index.js","music_catalog.js","station.svg"));
                    if(files.contains(file))try {
                        String type=file.endsWith(".html")?"text/html":file.endsWith(".css")?"text/css":file.endsWith(".svg")?"image/svg+xml":"application/javascript";
                        return new WebResourceResponse(type,"UTF-8",getAssets().open(file));
                    } catch(IOException ignore){}
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
            }
        });
        setContentView(web);web.loadUrl(BASE+"index.html");
    }
    @Override protected void onPause(){
        super.onPause(); if(web!=null){web.evaluateJavascript("window.weatherPlayback&&weatherPlayback.pause();window.weatherAudio&&weatherAudio.pause()",null);web.onPause();}
        if(locationToken!=null&&(listener!=null||locationLookup))failLocation("已离开应用，定位已取消。");
    }
    @Override protected void onResume(){super.onResume();if(web!=null){web.onResume();web.evaluateJavascript("window.weatherPlayback&&weatherPlayback.resume();window.weatherAudio&&weatherAudio.resume()",null);}}
    @Override protected void onDestroy(){stopLocator();locationToken=null;network.shutdownNow();albumIO.shutdown();if(web!=null){web.removeJavascriptInterface("NativeStation");web.destroy();web=null;}super.onDestroy();}
    private static JSONObject obj(Object... arr){
        JSONObject o=new JSONObject();try{for(int i=0;i<arr.length;i+=2)o.put((String)arr[i],arr[i+1]);}catch(JSONException ex){throw new IllegalArgumentException(ex);}return o;
    }
    private static JSONObject city(JSONObject raw)throws Exception{
        double lat=raw.getDouble("lat"),lon=raw.getDouble("lon");String n=raw.getString("name").trim();
        if(!Double.isFinite(lat)||!Double.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180||n.length()==0)throw new IllegalArgumentException("无效城市/坐标");
        String region=raw.optString("region","");
        boolean loc=raw.optString("source").equals("location");double precision=loc?100.0:1000.0;
        JSONObject result=obj("name",n.substring(0,Math.min(n.length(),60)),"lat",Math.round(lat*precision)/precision,"lon",Math.round(lon*precision)/precision,"region",region.substring(0,Math.min(region.length(),100)));
        if(loc){result.put("source","location");result.put("nearby",raw.optBoolean("nearby"));}
        return result;
    }
    private JSONArray presets(){
        JSONArray a=new JSONArray();for(String[] p:PRESETS)a.put(obj("name",p[0],"lat",Double.parseDouble(p[1]),"lon",Double.parseDouble(p[2]),"region",p[0].matches("[\\u4e00-\\u9fa5]+")?"中国":""));return a;
    }
    private JSONObject setting(){
        JSONObject saved;
        try{saved=new JSONObject(prefs.getString("settings",""));saved.put("city",city(saved.getJSONObject("city")));if(!THEMES.contains(saved.optString("theme")))saved.put("theme","lake");}
        catch(Exception e){saved=obj("city",presets().optJSONObject(0),"theme","lake");}
        return saved;
    }
    public final class Bridge{
        @JavascriptInterface public String init(){return obj("presets",presets(),"settings",setting()).toString();}
        @JavascriptInterface public boolean save(String payload){try{JSONObject s=new JSONObject(payload);String theme=s.optString("theme","lake");return prefs.edit().putString("settings",obj("city",city(s.getJSONObject("city")),"theme",THEMES.contains(theme)?theme:"lake").toString()).commit();}catch(Exception e){return false;}}
        @JavascriptInterface public void query(String kind,String token,String raw){
            if(token.length()>60)return;
            if(kind.equals("postcard_load")||kind.equals("postcard_save")){if(raw.length()<=9000000)albumIO.execute(()->album(kind,token,raw));return;}
            if(kind.equals("tree_load")||kind.equals("tree_save")){if(raw.length()<=20000)albumIO.execute(()->tree(kind,token,raw));return;}
            if(kind.equals("postcard_export")){if(raw.length()<=1500000)main.post(()->sharePostcard(token,raw));return;}
            if(raw.length()>1000)return;
            if(kind.equals("location")){main.post(()->requestLocation(token));return;}
            if(kind.equals("cancel_location")){main.post(()->{if(token.equals(locationToken))failLocation("已取消定位");});return;}
            if(!kind.equals("weather")&&!kind.equals("places"))return;
            network.execute(()->{try {Object result=kind.equals("weather")?forecast(city(new JSONObject(raw))):search(new JSONArray("["+raw+"]").getString(0));send(kind,token,result,null);}catch(Exception e){send(kind,token,null,"暂时无法连接搜索服务，请用手动坐标或常用城市。");}});
        }
    }
    private void send(String k,String token,Object value,String error){
        final JSONObject result=error==null?obj("kind",k,"id",token,"value",value):obj("kind",k,"id",token,"error",error);
        main.post(()->{if(web!=null)web.evaluateJavascript("window.androidStationReceived&&window.androidStationReceived("+JSONObject.quote(result.toString()).replace("\u2028","\\u2028").replace("\u2029","\\u2029")+")",null);});
    }
    private synchronized void album(String kind,String token,String raw){
        JSONObject result=obj("ok",false);
        try{
            android.util.AtomicFile file=new android.util.AtomicFile(new File(getFilesDir(),"postcards.json"));
            if(kind.equals("postcard_load")){
                JSONArray list=new JSONArray();
                if(file.getBaseFile().exists())list=new JSONArray(new String(file.readFully(),StandardCharsets.UTF_8));
                if(list.length()>40)throw new IOException("Album");
                result=obj("ok",true,"cards",list);
            }else{
                JSONArray list=new JSONArray(raw);if(list.length()>40)throw new IOException("Album");
                FileOutputStream stream=null;
                try{stream=file.startWrite();stream.write(list.toString().getBytes(StandardCharsets.UTF_8));file.finishWrite(stream);}
                catch(Exception e){if(stream!=null)file.failWrite(stream);throw e;}
                result=obj("ok",true);
            }
        }catch(Exception ignored){}
        send(kind,token,result,null);
    }
    private synchronized void tree(String kind,String token,String raw){
        JSONObject result=obj("ok",false);
        try{
            android.util.AtomicFile file=new android.util.AtomicFile(new File(getFilesDir(),"christmas-tree.json"));
            boolean loading=kind.equals("tree_load");JSONArray list=loading?(file.getBaseFile().exists()?new JSONArray(new String(file.readFully(),StandardCharsets.UTF_8)):new JSONArray()):new JSONArray(raw);
            if(list.length()>112)throw new IOException("Tree");JSONArray clean=new JSONArray();
            for(int i=0;i<list.length();i++){JSONObject row=list.getJSONObject(i);String id=row.getString("id");int count=row.getInt("count");if(!id.matches("[a-z0-9-]{1,30}")||count<1||count>9999)throw new IOException("Tree data");clean.put(obj("id",id,"count",count));}
            if(!loading){FileOutputStream stream=null;try{stream=file.startWrite();stream.write(clean.toString().getBytes(StandardCharsets.UTF_8));file.finishWrite(stream);}catch(Exception e){if(stream!=null)file.failWrite(stream);throw e;}}
            result=obj("ok",true,"items",clean);
        }catch(Exception ignored){}
        send(kind,token,result,null);
    }
    private void sharePostcard(String token,String raw){
        try{
            JSONObject item=new JSONObject(raw);String png=item.getString("png"),prefix="data:image/png;base64,";
            if(!png.startsWith(prefix))throw new IOException("Bad PNG");
            byte[] data=android.util.Base64.decode(png.substring(prefix.length()),android.util.Base64.DEFAULT);
            if(data.length<32||data.length>1000000||data[0]!=(byte)137||data[1]!=80||data[2]!=78||data[3]!=71)throw new IOException("Bad image");
            java.nio.ByteBuffer size=java.nio.ByteBuffer.wrap(data,16,8);
            if(size.getInt()!=720||size.getInt()!=855)throw new IOException("Bad image size");
            File dir=new File(getCacheDir(),"postcards");if(!dir.isDirectory()&&!dir.mkdirs())throw new IOException("Share cache");
            File output=new File(dir,"postcard-"+java.util.UUID.randomUUID().toString()+".png");
            try(FileOutputStream stream=new FileOutputStream(output)){stream.write(data);}
            Uri uri=new Uri.Builder().scheme("content").authority(getPackageName()+".postcards").appendPath(output.getName()).build();
            android.content.Intent send=new android.content.Intent(android.content.Intent.ACTION_SEND);
            send.setType("image/png");send.putExtra(android.content.Intent.EXTRA_STREAM,uri);
            send.setClipData(android.content.ClipData.newUri(getContentResolver(),"像素天气明信片",uri));
            send.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(android.content.Intent.createChooser(send,"分享像素天气明信片"));
            send("postcard_export",token,obj("message","明信片已交给系统分享"),null);
        }catch(Exception e){send("postcard_export",token,obj("message","明信片暂无法分享"),null);}
    }
    private JSONObject fetch(String root,Map<String,String> params)throws Exception{
        StringBuilder u=new StringBuilder(root+"?");for(Map.Entry<String,String> entry:params.entrySet()){
            if(u.charAt(u.length()-1)!='?')u.append('&');u.append(entry.getKey()).append('=').append(URLEncoder.encode(entry.getValue(),"UTF-8"));
        }
        Exception prev=null;
        for(int attempt=0;attempt<2;attempt++){
            HttpURLConnection h=null;
            try{
                h=(HttpURLConnection)new URL(u.toString()).openConnection();h.setInstanceFollowRedirects(false);
                h.setConnectTimeout(6500);h.setReadTimeout(6500);h.setRequestProperty("Accept","application/json");h.setRequestProperty("User-Agent","PixelWeatherField/2.0 (Android)");
                int status=h.getResponseCode();if(status!=200)throw new IOException("HTTP "+status);
                try(InputStream in=h.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] buf=new byte[8192];int size;
                    while((size=in.read(buf))!=-1){if(out.size()+size>500000)throw new IOException("Too large");out.write(buf,0,size);}
                    return new JSONObject(out.toString("UTF-8"));}
            }catch(Exception e){prev=e;if(e.getMessage()!=null&&e.getMessage().startsWith("HTTP "))break;}finally{if(h!=null)h.disconnect();}
        }throw prev==null?new IOException("Network"):prev;
    }
    private static Map<String,String> params(String... pairs){Map<String,String> m=new LinkedHashMap<>();for(int i=0;i<pairs.length;i+=2)m.put(pairs[i],pairs[i+1]);return m;}
    private static void numeric(JSONObject o,String key,int n)throws Exception{JSONArray a=o.getJSONArray(key);if(a.length()!=n)throw new IOException("Incomplete forecast");for(int i=0;i<n;i++)if(!Double.isFinite(a.getDouble(i)))throw new IOException("Invalid reading");}
    private JSONObject validate(JSONObject d)throws Exception{
        JSONObject daily=d.getJSONObject("daily"),hourly=d.getJSONObject("hourly"),current=d.getJSONObject("current");
        JSONArray dates=daily.getJSONArray("time"),hours=hourly.getJSONArray("time");if(dates.length()!=7)throw new IOException("Incomplete week");
        if(hours.length()<161||hours.length()>175)throw new IOException("Incomplete hours");
        for(String f:DAYFIELDS.split(",")){if(f.equals("sunrise")||f.equals("sunset")){if(daily.getJSONArray(f).length()!=7)throw new IOException("Missing solar time");}else numeric(daily,f,7);}
        for(String f:FIELDS.split(",")){numeric(hourly,f,hours.length());if(!Double.isFinite(current.getDouble(f)))throw new IOException("Invalid current reading");}
        boolean has=false;String time=current.getString("time");if(time.length()<16)throw new IOException("Invalid current date");
        for(int i=0;i<dates.length();i++){String date=dates.getString(i);if(!date.matches("\\d{4}-\\d{2}-\\d{2}"))throw new IOException("Invalid forecast date");if(time.startsWith(date))has=true;
            int count=0;for(int j=0;j<hours.length();j++)if(hours.getString(j).startsWith(date+"T")&&hours.getString(j).length()>=16)count++;if(count<23||count>25)throw new IOException("Incomplete day");}
        if(!has)throw new IOException("No current day");return d;
    }
    private JSONObject forecast(JSONObject c){
        String key="weather/"+Math.round(c.optDouble("lat")*1000)+"/"+Math.round(c.optDouble("lon")*1000);
        try{
            JSONObject d=validate(fetch("https://api.open-meteo.com/v1/forecast",params("latitude",c.getString("lat"),"longitude",c.getString("lon"),"timezone","auto","current",FIELDS,"hourly",FIELDS,"daily",DAYFIELDS,"forecast_days","7")));
            JSONObject result=obj("mode","live","data",d,"saved",System.currentTimeMillis()/1000);
            prefs.edit().putString(key,result.toString()).apply();return result;
        }catch(Exception e){try{JSONObject saved=new JSONObject(prefs.getString(key,""));validate(saved.getJSONObject("data"));saved.put("mode","cache");saved.put("reason","未取得新预报，显示上次下载的数据");return saved;}
        catch(Exception ignore){return obj("mode","demo","reason","未取得该位置的预报，当前为演示数据");}}
    }
    private JSONArray search(String q)throws Exception{
        q=q.trim();if(q.length()<2)return new JSONArray();q=q.substring(0,Math.min(q.length(),80));
        JSONObject raw=fetch("https://geocoding-api.open-meteo.com/v1/search",params("name",q,"count","12","language","zh","format","json"));
        JSONArray hits=raw.optJSONArray("results"),out=new JSONArray();if(hits==null)return out;
        for(int i=0;i<hits.length();i++){JSONObject h=hits.getJSONObject(i);LinkedHashSet<String> regions=new LinkedHashSet<>();for(String f:Arrays.asList("admin3","admin2","admin1","country")){String v=h.optString(f);if(!v.isEmpty())regions.add(v);}
            out.put(city(obj("name",h.getString("name"),"lat",h.getDouble("latitude"),"lon",h.getDouble("longitude"),"region",String.join(" · ",regions))));}return out;
    }
    private void requestLocation(String token){
        if(locationToken!=null)failLocation("前一次定位已取消");locationToken=token;
        if(checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)!=PackageManager.PERMISSION_GRANTED){requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION},77);return;}
        obtainLocation();
    }
    @Override public void onRequestPermissionsResult(int code,String[] perms,int[] results){
        super.onRequestPermissionsResult(code,perms,results);if(code!=77||locationToken==null)return;
        if(results.length>0&&results[0]==PackageManager.PERMISSION_GRANTED)obtainLocation();else failLocation("未授权定位，仍可搜索城市或输入坐标。");
    }
    private void obtainLocation(){
        try {
            manager=(LocationManager)getSystemService(Context.LOCATION_SERVICE);
            if(manager==null)throw new IllegalStateException();
            String provider=null;
            if(manager.isProviderEnabled(LocationManager.NETWORK_PROVIDER))provider=LocationManager.NETWORK_PROVIDER;
            else if(android.os.Build.VERSION.SDK_INT>=31&&manager.isProviderEnabled(LocationManager.FUSED_PROVIDER))provider=LocationManager.FUSED_PROVIDER;
            if(provider==null){failLocation("系统没有启用可用的约略位置服务，请手动搜索。");return;}
            listener=new LocationListener(){public void onLocationChanged(Location l){if(locationToken==null)return;double y=Math.round(l.getLatitude()*100)/100.0,x=Math.round(l.getLongitude()*100)/100.0;
                final String token=locationToken;stopLocator();locationLookup=true;
                network.execute(()->{JSONObject result=nearbyLocation(y,x);main.post(()->{if(token.equals(locationToken))finishLocation(result,null);});});}
                public void onProviderDisabled(String p){failLocation("位置服务已关闭，请手动搜索。");}public void onProviderEnabled(String p){}
                public void onStatusChanged(String p,int status,Bundle b){}};
            manager.requestSingleUpdate(provider,listener,Looper.getMainLooper());
            locatorTimeout=()->failLocation("定位超时，请手动搜索城市。");main.postDelayed(locatorTimeout,18000);
        }catch(Exception e){failLocation("系统无法提供约略位置，请搜索城市或输入坐标。");}
    }
    private JSONObject nearbyLocation(double lat,double lon){
        String bestName=null,bestRegion=null;double best=Double.MAX_VALUE,cos=Math.max(.01,Math.cos(Math.toRadians(lat)));
        try(BufferedReader in=new BufferedReader(new InputStreamReader(getAssets().open("geo/places.tsv"),StandardCharsets.UTF_8),65536)){
            String row;while((row=in.readLine())!=null){
                String[] f=row.split("\t",-1);if(f.length<6)continue;
                double dy=(Double.parseDouble(f[0])-lat)*111.2;if(Math.abs(dy)>36)continue;
                double delta=Math.abs(Double.parseDouble(f[1])-lon),dx=Math.min(delta,360-delta)*111.2*cos;
                double d=Math.hypot(dy,dx);if(d>32)continue;
                double score=d-Math.min(3.2,Math.log10(Long.parseLong(f[4])+1)*.42);
                if(score<best){best=score;bestName=f[2];bestRegion=f[3];}
            }
        }catch(Exception ignored){bestName=null;}
        return obj("name",bestName==null?"约略位置":bestName,"lat",lat,"lon",lon,
                   "region",bestName==null?"附近城市未确认 · 可手动选择":bestRegion,"source","location","nearby",bestName!=null);
    }
    private WebResourceResponse musicResponse(String file,String range){
        try(InputStream in=getAssets().open(file);ByteArrayOutputStream out=new ByteArrayOutputStream()){
            byte[] buf=new byte[8192];int read;while((read=in.read(buf))!=-1){out.write(buf,0,read);if(out.size()>6000000)throw new IOException("audio asset too large");}
            byte[] data=out.toByteArray();int start=0,end=data.length-1,status=200;Map<String,String> headers=new HashMap<>();
            headers.put("Accept-Ranges","bytes");headers.put("Content-Type","audio/ogg");
            if(range!=null&&range.startsWith("bytes=")){
                String[] pieces=range.substring(6).split("-",-1);
                if(pieces.length==2&&!pieces[0].isEmpty()){
                    start=Integer.parseInt(pieces[0]);if(!pieces[1].isEmpty())end=Math.min(end,Integer.parseInt(pieces[1]));
                }else if(pieces.length==2&&!pieces[1].isEmpty())start=Math.max(0,data.length-Integer.parseInt(pieces[1]));
                if(start<0||start>=data.length||end<start)return new WebResourceResponse("text/plain","UTF-8",416,"Range Not Satisfiable",Collections.singletonMap("Content-Range","bytes */"+data.length),new ByteArrayInputStream(new byte[0]));
                status=206;headers.put("Content-Range","bytes "+start+"-"+end+"/"+data.length);
            }
            int length=end-start+1;headers.put("Content-Length",String.valueOf(length));
            return new WebResourceResponse("audio/ogg",null,status,status==206?"Partial Content":"OK",headers,new ByteArrayInputStream(data,start,length));
        }catch(Exception ignored){return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));}
    }
    private void stopLocator(){if(locatorTimeout!=null){main.removeCallbacks(locatorTimeout);locatorTimeout=null;}
        if(manager!=null&&listener!=null)try{manager.removeUpdates(listener);}catch(Exception ignored){}listener=null;}
    private void failLocation(String msg){finishLocation(null,msg);}
    private void finishLocation(JSONObject result,String error){String t=locationToken;locationToken=null;locationLookup=false;stopLocator();if(t!=null)send("location",t,result,error);}
}
