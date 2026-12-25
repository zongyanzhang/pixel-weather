/* Developer-defined verified destination metadata. No end-user catalog list. */
(function(){
'use strict';
const records=[
 {
  "id": "forbidden",
  "title": "故宫·太和殿",
  "place": "中国 · 北京",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "黄琉璃瓦、红柱和三层石台代表传统宫殿中轴礼制。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "potala",
  "title": "布达拉宫",
  "place": "中国 · 西藏拉萨",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "红白宫殿随红山展开，层叠墙体形成高原天际线。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "huangshan",
  "title": "黄山迎客松",
  "place": "中国 · 安徽黄山",
  "country": "中国",
  "type": "自然",
  "kind": "custom",
  "note": "花岗岩峰林、古松和云海是黄山的自然特色。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "terracotta",
  "title": "秦始皇兵马俑",
  "place": "中国 · 陕西西安",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "成排陶制武士俑与战车是秦始皇陵遗址的重要组成。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "tulou",
  "title": "福建土楼",
  "place": "中国 · 福建龙岩",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "环形夯土围楼内有多层木构居住空间，是聚族而居建筑。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "leshan",
  "title": "乐山大佛",
  "place": "中国 · 四川乐山",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "唐代依岩而凿的巨大佛像坐于江流交汇处附近。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "suzhou",
  "title": "苏州拙政园",
  "place": "中国 · 江苏苏州",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "园林以水面、亭廊、叠石和借景组织空间。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "jiuzhai",
  "title": "九寨沟五花海",
  "place": "中国 · 四川阿坝",
  "country": "中国",
  "type": "自然",
  "kind": "custom",
  "note": "林间澄澈的湖水、倒影与层层彩色钙华景观构成山谷风貌。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "zhangjiajie",
  "title": "张家界石英砂岩峰林",
  "place": "中国 · 湖南张家界",
  "country": "中国",
  "type": "自然",
  "kind": "custom",
  "note": "武陵源的高耸石柱和深谷形成奇特砂岩峰林。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "hongcun",
  "title": "宏村月沼",
  "place": "中国 · 安徽黟县",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "白墙黛瓦、马头墙沿月牙形水塘排列。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "pingyao",
  "title": "平遥古城",
  "place": "中国 · 山西晋中",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "保存有城墙、门楼和传统街巷的历史城市。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "hongkong",
  "title": "香港维多利亚港",
  "place": "中国 · 香港",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "两岸密集高楼、山体和渡轮形成鲜明港湾城市景观。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "macau",
  "title": "大三巴牌坊",
  "place": "中国 · 澳门",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "石砌教堂立面遗存和阶梯是澳门历史城区的重要意象。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "canton",
  "title": "广州塔",
  "place": "中国 · 广东广州",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "细腰扭转格构塔身和江岸高楼是珠江天际线标志。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "shenzhen",
  "title": "平安金融中心",
  "place": "中国 · 广东深圳",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "纤长的现代摩天大楼带有收分的几何塔冠。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "anshun",
  "title": "安顺廊桥",
  "place": "中国 · 四川成都",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "带传统楼阁屋檐的廊桥横跨河面，夜色灯光尤具特色。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "hongya",
  "title": "洪崖洞",
  "place": "中国 · 重庆",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "江边山坡上层叠的吊脚楼意象和暖色夜灯组成特色城市风景。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "yellowcrane",
  "title": "黄鹤楼",
  "place": "中国 · 湖北武汉",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "多层楼阁与飞檐居于蛇山，高处可眺望长江。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "nanjing",
  "title": "中华门城堡",
  "place": "中国 · 江苏南京",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "厚重的明城墙和瓮城门洞体现古城防御建筑。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "bellxian",
  "title": "西安钟楼",
  "place": "中国 · 陕西西安",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "方形砖砌高台承托多层木构攒尖屋顶，位于城市中心。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "harbin",
  "title": "圣索菲亚教堂",
  "place": "中国 · 黑龙江哈尔滨",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "深红砖墙、绿色洋葱式穹顶组成独特教堂轮廓。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "qingdao",
  "title": "青岛栈桥回澜阁",
  "place": "中国 · 山东青岛",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "海上长堤末端的八角形阁楼与海滨构成标志景观。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "dali",
  "title": "大理崇圣寺三塔",
  "place": "中国 · 云南大理",
  "country": "中国",
  "type": "人文",
  "kind": "custom",
  "note": "高低相间的三座砖塔矗立在苍山洱海之间。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "sanya",
  "title": "天涯海角",
  "place": "中国 · 海南三亚",
  "country": "中国",
  "type": "自然",
  "kind": "custom",
  "note": "海岸巨石、椰树与南方海湾构成热带滨海画卷。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "fuji",
  "title": "富士山",
  "place": "日本 · 静冈/山梨",
  "country": "海外",
  "type": "自然",
  "kind": "custom",
  "note": "独立锥形火山和山顶积雪形成广为人知的日本自然剪影。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "colosseum",
  "title": "罗马斗兽场",
  "place": "意大利 · 罗马",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "椭圆形古罗马建筑的多层连续拱券具有辨识度。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "acropolis",
  "title": "雅典卫城",
  "place": "希腊 · 雅典",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "岩丘上的帕特农神庙以柱列、三角山花呈现古典建筑。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "petra",
  "title": "佩特拉古城",
  "place": "约旦 · 马安省",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "红色砂岩峭壁中雕凿出立面宏大的建筑。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "angkor",
  "title": "吴哥窟",
  "place": "柬埔寨 · 暹粒",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "五座莲苞形塔楼、回廊及水面轴线构成寺庙轮廓。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "machu",
  "title": "马丘比丘",
  "place": "秘鲁 · 库斯科大区",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "安第斯山脊上分布印加石墙、梯田与山间遗址。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "chichen",
  "title": "奇琴伊察库库尔坎金字塔",
  "place": "墨西哥 · 尤卡坦",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "阶梯式玛雅神庙以四面阶梯和顶部神殿构成清晰几何形体。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "burj",
  "title": "哈利法塔",
  "place": "阿联酋 · 迪拜",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "阶梯式收分的细长摩天塔与现代城市天际线相连。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "marina",
  "title": "滨海湾金沙",
  "place": "新加坡",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "三座塔楼上横跨船形空中平台，成为城市滨海建筑标志。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "petronas",
  "title": "双子塔",
  "place": "马来西亚 · 吉隆坡",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "成对的尖顶塔楼在中部由空中桥连接。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "gyeongbok",
  "title": "景福宫",
  "place": "韩国 · 首尔",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "传统宫殿屋顶、朱绿色木构与宫门构成朝鲜王朝宫殿风貌。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "watarun",
  "title": "郑王庙",
  "place": "泰国 · 曼谷",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "河畔高耸中央塔及周边尖塔具有醒目的层叠轮廓。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "hagia",
  "title": "圣索菲亚大教堂",
  "place": "土耳其 · 伊斯坦布尔",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "巨型中央穹顶和周围高塔体现不同历史时期的建筑层叠。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "brandenburg",
  "title": "勃兰登堡门",
  "place": "德国 · 柏林",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "排列的古典柱廊之上为四马战车雕像。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "kinderdijk",
  "title": "小孩堤防风车群",
  "place": "荷兰 · 南荷兰",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "水道两侧的风车和堤坝展现历史水利工程。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "neuschwan",
  "title": "新天鹅堡",
  "place": "德国 · 巴伐利亚",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "山间白色城堡的众多尖塔与高低错落的屋顶形似童话建筑。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "montmichel",
  "title": "圣米歇尔山",
  "place": "法国 · 诺曼底",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "潮汐海湾岩岛上的修道院与村落自下而上围绕尖塔。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "sagrada",
  "title": "圣家堂",
  "place": "西班牙 · 巴塞罗那",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "高耸的细长尖塔和繁复石雕显示高迪建筑精细形态。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "cristo",
  "title": "救世基督像",
  "place": "巴西 · 里约热内卢",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "展开双臂的雕像立于科尔科瓦多山上，俯瞰城市和海湾。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "niagara",
  "title": "尼亚加拉瀑布",
  "place": "加拿大/美国 · 尼亚加拉河",
  "country": "海外",
  "type": "自然",
  "kind": "custom",
  "note": "河水从宽阔崖缘跌入峡谷，水雾翻涌。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "louise",
  "title": "路易斯湖",
  "place": "加拿大 · 班夫",
  "country": "海外",
  "type": "自然",
  "kind": "custom",
  "note": "碧色冰川湖与落基山、林岸组合成高山自然风景。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "grandcanyon",
  "title": "科罗拉多大峡谷",
  "place": "美国 · 亚利桑那州",
  "country": "海外",
  "type": "自然",
  "kind": "custom",
  "note": "长期侵蚀形成宽广峡谷与层状岩壁。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "tablemount",
  "title": "桌山",
  "place": "南非 · 开普敦",
  "country": "海外",
  "type": "自然",
  "kind": "custom",
  "note": "平顶山体是开普敦的地理标志，可表现云幕与城市海岸。",
  "spot": [
   128,
   128
  ]
 },
 {
  "id": "moai",
  "title": "拉帕努伊摩艾石像",
  "place": "智利 · 复活节岛",
  "country": "海外",
  "type": "人文",
  "kind": "custom",
  "note": "巨石人像以其细长头部轮廓与海岛草原景观著称。",
  "spot": [
   128,
   128
  ]
 }
];
window.WORLD_CATALOG.push(...records);
const matches=[["potala","拉萨","lhasa",29.65,91.13,55],["huangshan","黄山","huangshan",29.71,118.31,60],["tulou","龙岩","longyan",25.08,117.02,65],["leshan","乐山","leshan",29.58,103.76,40],["suzhou","苏州","suzhou",31.3,120.62,47],["jiuzhai","九寨沟","jiuzhaigou",33.25,104.22,60],["zhangjiajie","张家界","zhangjiajie",29.12,110.48,55],["hongcun","黟县","yixian",29.92,117.94,35],["pingyao","平遥","pingyao",37.2,112.18,35],["hongkong","香港","hongkong",22.31,114.17,45],["macau","澳门","macau",22.2,113.55,24],["canton","广州","guangzhou",23.13,113.26,45],["shenzhen","深圳","shenzhen",22.54,114.06,35],["anshun","成都","chengdu",30.57,104.07,55],["hongya","重庆","chongqing",29.56,106.55,55],["yellowcrane","武汉","wuhan",30.59,114.3,48],["nanjing","南京","nanjing",32.06,118.8,45],["bellxian","西安","xian",34.34,108.94,48],["harbin","哈尔滨","harbin",45.8,126.53,50],["qingdao","青岛","qingdao",36.07,120.38,45],["dali","大理","dali",25.69,100.18,48],["sanya","三亚","sanya",18.25,109.51,45],["guilin","桂林","guilin",25.27,110.29,45],["dunhuang","敦煌","dunhuang",40.14,94.66,45],["opera","悉尼","sydney",-33.87,151.21,48],["burj","迪拜","dubai",25.2,55.27,48],["marina","新加坡","singapore",1.35,103.82,35],["petronas","吉隆坡","kualalumpur",3.139,101.686,30],["colosseum","罗马","rome",41.9,12.49,30],["acropolis","雅典","athens",37.98,23.73,30],["hagia","伊斯坦布尔","istanbul",41.008,28.978,45],["brandenburg","柏林","berlin",52.52,13.405,42],["sagrada","巴塞罗那","barcelona",41.39,2.17,40]];
const canonical=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s.\-_]/g,'');
window.localExtraLandmark=function(city){
 if(!city||!Number.isFinite(+city.lat)||!Number.isFinite(+city.lon))return null;
 const name=canonical(city.name+' '+(city.source==='location'?city.region||'':''));
 for(const [id,cn,en,y,x,r] of matches){
  if(Math.hypot((+city.lon-x)*111.2*Math.cos(y*Math.PI/180),(+city.lat-y)*111.2)<=r&&(name.includes(canonical(cn))||name.includes(canonical(en)))){
   const item=WORLD_CATALOG.find(i=>i.id===id);
   if(item&&window.EXTRA_WORLD_ARTISTS&&window.EXTRA_WORLD_ARTISTS[id]||item&&['guilin','dunhuang','opera'].includes(id))return item
  }
 }return null
};
window.CHINA_CITY_PRESETS=[{"name":"天津","lat":39.084,"lon":117.2,"region":"天津市 · 中国"},{"name":"重庆","lat":29.56,"lon":106.55,"region":"重庆市 · 中国"},{"name":"石家庄","lat":38.04,"lon":114.51,"region":"河北省 · 中国"},{"name":"太原","lat":37.87,"lon":112.55,"region":"山西省 · 中国"},{"name":"呼和浩特","lat":40.84,"lon":111.75,"region":"内蒙古自治区 · 中国"},{"name":"沈阳","lat":41.8,"lon":123.43,"region":"辽宁省 · 中国"},{"name":"长春","lat":43.82,"lon":125.32,"region":"吉林省 · 中国"},{"name":"济南","lat":36.67,"lon":117.12,"region":"山东省 · 中国"},{"name":"郑州","lat":34.75,"lon":113.63,"region":"河南省 · 中国"},{"name":"长沙","lat":28.23,"lon":112.94,"region":"湖南省 · 中国"},{"name":"南昌","lat":28.68,"lon":115.86,"region":"江西省 · 中国"},{"name":"福州","lat":26.08,"lon":119.3,"region":"福建省 · 中国"},{"name":"厦门","lat":24.48,"lon":118.09,"region":"福建省 · 中国"},{"name":"南宁","lat":22.82,"lon":108.32,"region":"广西壮族自治区 · 中国"},{"name":"海口","lat":20.04,"lon":110.2,"region":"海南省 · 中国"},{"name":"贵阳","lat":26.65,"lon":106.63,"region":"贵州省 · 中国"},{"name":"昆明","lat":25.04,"lon":102.72,"region":"云南省 · 中国"},{"name":"拉萨","lat":29.65,"lon":91.13,"region":"西藏自治区 · 中国"},{"name":"兰州","lat":36.06,"lon":103.83,"region":"甘肃省 · 中国"},{"name":"西宁","lat":36.62,"lon":101.78,"region":"青海省 · 中国"},{"name":"银川","lat":38.49,"lon":106.23,"region":"宁夏回族自治区 · 中国"},{"name":"乌鲁木齐","lat":43.83,"lon":87.62,"region":"新疆维吾尔自治区 · 中国"},{"name":"香港","lat":22.31,"lon":114.17,"region":"香港特别行政区 · 中国"},{"name":"澳门","lat":22.2,"lon":113.55,"region":"澳门特别行政区 · 中国"},{"name":"台北","lat":25.03,"lon":121.56,"region":"台湾 · 中国"},{"name":"苏州","lat":31.3,"lon":120.62,"region":"江苏省 · 中国"},{"name":"黄山","lat":29.71,"lon":118.31,"region":"安徽省 · 中国"},{"name":"龙岩","lat":25.08,"lon":117.02,"region":"福建省 · 中国"},{"name":"乐山","lat":29.58,"lon":103.76,"region":"四川省 · 中国"},{"name":"九寨沟","lat":33.25,"lon":104.22,"region":"四川省 · 中国"},{"name":"张家界","lat":29.12,"lon":110.48,"region":"湖南省 · 中国"},{"name":"黟县","lat":29.92,"lon":117.94,"region":"安徽省 · 中国"},{"name":"平遥","lat":37.2,"lon":112.18,"region":"山西省 · 中国"},{"name":"大理","lat":25.69,"lon":100.18,"region":"云南省 · 中国"},{"name":"三亚","lat":18.25,"lon":109.51,"region":"海南省 · 中国"},{"name":"无锡","lat":31.49,"lon":120.31,"region":"江苏省 · 中国"},{"name":"徐州","lat":34.2,"lon":117.29,"region":"江苏省 · 中国"},{"name":"常州","lat":31.81,"lon":119.97,"region":"江苏省 · 中国"},{"name":"芜湖","lat":31.35,"lon":118.43,"region":"安徽省 · 中国"},{"name":"安庆","lat":30.54,"lon":117.06,"region":"安徽省 · 中国"},{"name":"蚌埠","lat":32.92,"lon":117.39,"region":"安徽省 · 中国"},{"name":"阜阳","lat":32.9,"lon":115.81,"region":"安徽省 · 中国"},{"name":"马鞍山","lat":31.67,"lon":118.5,"region":"安徽省 · 中国"},{"name":"泉州","lat":24.88,"lon":118.67,"region":"福建省 · 中国"},{"name":"漳州","lat":24.51,"lon":117.65,"region":"福建省 · 中国"},{"name":"珠海","lat":22.27,"lon":113.57,"region":"广东省 · 中国"},{"name":"东莞","lat":23.02,"lon":113.75,"region":"广东省 · 中国"},{"name":"佛山","lat":23.02,"lon":113.12,"region":"广东省 · 中国"},{"name":"烟台","lat":37.46,"lon":121.45,"region":"山东省 · 中国"},{"name":"大连","lat":38.91,"lon":121.61,"region":"辽宁省 · 中国"},{"name":"洛阳","lat":34.62,"lon":112.45,"region":"河南省 · 中国"},{"name":"宜昌","lat":30.69,"lon":111.29,"region":"湖北省 · 中国"},{"name":"赣州","lat":25.83,"lon":114.93,"region":"江西省 · 中国"},{"name":"温州","lat":28,"lon":120.7,"region":"浙江省 · 中国"},{"name":"宁波","lat":29.87,"lon":121.55,"region":"浙江省 · 中国"},{"name":"绍兴","lat":30,"lon":120.58,"region":"浙江省 · 中国"},{"name":"金华","lat":29.08,"lon":119.65,"region":"浙江省 · 中国"},{"name":"遵义","lat":27.73,"lon":106.93,"region":"贵州省 · 中国"},{"name":"丽江","lat":26.87,"lon":100.23,"region":"云南省 · 中国"},{"name":"喀什","lat":39.47,"lon":75.99,"region":"新疆维吾尔自治区 · 中国"},{"name":"吐鲁番","lat":42.95,"lon":89.19,"region":"新疆维吾尔自治区 · 中国"},{"name":"嘉峪关","lat":39.77,"lon":98.29,"region":"甘肃省 · 中国"},{"name":"阿勒泰","lat":47.85,"lon":88.13,"region":"新疆维吾尔自治区 · 中国"},{"name":"北海","lat":21.48,"lon":109.12,"region":"广西壮族自治区 · 中国"},{"name":"秦皇岛","lat":39.94,"lon":119.6,"region":"河北省 · 中国"}];
})();
