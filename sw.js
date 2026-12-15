const V="kansai-guide-v13";
const PH=["todaiji1","todaiji2","narapark2","senbei","kiyomizu","sannenzaka","mimizuka","doshisha","tsutenkaku","shinsekai","kitano","harborland","mosaic","nankin","dotonbori","shinsaibashi2","daimaru","osakajo"].map(n=>"./photos/"+n+".jpg");
const FILES=["./","./index.html","./manifest.webmanifest","./photos-data.js","./icon.png",...PH];
// 파일 하나가 실패해도 나머지는 저장한다
const fill=()=>caches.open(V).then(c=>Promise.all(FILES.map(f=>c.match(f).then(h=>h||c.add(new Request(f,{cache:"reload"})).catch(()=>{})))));
self.addEventListener("install",e=>{e.waitUntil(fill());self.skipWaiting()});
self.addEventListener("message",e=>{if(e.data==="fill")e.waitUntil(fill().then(()=>e.source&&e.source.postMessage("filled")))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
// 온라인이면 최신본을 받아 저장하고, 오프라인이면 저장된 본을 연다
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  e.respondWith(fetch(e.request).then(res=>{
    const copy=res.clone();caches.open(V).then(c=>c.put(e.request,copy));return res
  }).catch(()=>caches.match(e.request).then(r=>r||caches.match("./index.html"))));
});
