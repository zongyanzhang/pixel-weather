/* WKWebView async transport; never sends location unless the shared picker requests it. */
(function(){
'use strict';
let seq=0,receiver=null,audioReceiver=null,lastAudio=null;
const awaiting=new Map();
function post(message){const bridge=window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.station;if(bridge)bridge.postMessage(message);}
window.iOSStation={
 received:{connect:fn=>{receiver=fn}},
 init:cb=>{const id='init-'+(++seq);awaiting.set(id,cb);post({action:'init',id})},
 save:(raw,cb)=>{const id='save-'+(++seq);awaiting.set(id,cb);post({action:'save',id,payload:raw})},
 query:(kind,id,payload)=>post({action:'query',kind,id,payload}),
 audio:(command,value)=>post({action:'audio',command,value:value===undefined?null:value}),
 onAudio:fn=>{audioReceiver=fn;if(lastAudio)fn(lastAudio)}
};
window.iosStationDeliver=raw=>{
 let x;try{x=JSON.parse(raw)}catch(_){return}
 if(x.action==='init'||x.action==='save'){const cb=awaiting.get(x.id);if(cb){awaiting.delete(x.id);cb(x.action==='init'?JSON.stringify(x.value):!!x.value)}return}
 if(x.action==='audioState'){lastAudio=x.value;if(audioReceiver)audioReceiver(x.value);return}
 if(receiver)receiver(JSON.stringify(x));
};
})();