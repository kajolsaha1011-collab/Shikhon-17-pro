/* শিখন ভল্ট – শেয়ার: ভল্টের যেকোনো কিছু একটি সুন্দর, স্বয়ংসম্পূর্ণ ওয়েবপেজ (.html) বানিয়ে যে কাউকে পাঠানো যায়।
   যিনি পাবেন তাঁর অ্যাপ লাগবে না — ফোন/কম্পিউটারের যেকোনো ব্রাউজারে খুললেই সব দেখা যাবে (ছবি, টেবিল, চার্ট, ভিডিও সহ)। */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
function SK(){return window.__sk}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function bn(n){return SK().bn(n)}
function toast(m){try{SK().toast(m)}catch(e){}}
var LIMIT=24*1048576; /* পেজের ভেতরে ঢোকানো ছবি/ফাইলের মোট সীমা */
var CAP={audio:12*1048576,video:20*1048576,pdf:16*1048576,file:10*1048576}; /* এক-একটি ফাইলের সর্বোচ্চ আকার (পেজে ঢোকানোর জন্য) */
var PH='__SHIKHON_PLAYER_HOST__',PHB=/^https?:\/\//.test(PH)?PH.replace(/\/+$/,''):''; /* ইউটিউব ব্রিজ (GitHub Pages) — বিল্ডের সময় নিজে বসে */
var CTX=null,swallow=0;

/* ───────── ডেটা সংগ্রহ ───────── */
function blobToData(b){return new Promise(function(ok){var r=new FileReader();r.onload=function(){ok(r.result)};r.onerror=function(){ok(null)};r.readAsDataURL(b)})}
async function imgData(b,max){ /* ছবি ছোট করে data: URL */
  try{var sh=window.Rich&&Rich.shrink;var nb=sh?await sh(b,max||1400):b;return await blobToData(nb)}catch(e){return null}}
function excerptOf(h,n){var d=document.createElement('div');d.innerHTML=h;[].forEach.call(d.querySelectorAll('svg,figure.chart,style,script'),function(x){x.remove()});
  var t=(d.textContent||'').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n).replace(/\s+\S*$/,'')+'…':t}
function hostOf(u){try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return u}}

/* একটি আইটেম → {id,cat,kind,label,title,date,cover,excerpt,detail} */
var LOGO='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDI0IDEwMjQiIHdpZHRoPSIxMDI0IiBoZWlnaHQ9IjEwMjQiPjxkZWZzPgo8bGluZWFyR3JhZGllbnQgaWQ9ImdkIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjRjJENkEyIi8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI0Q5QTU2NiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI0E5NzQyRiIvPjwvbGluZWFyR3JhZGllbnQ+CjxsaW5lYXJHcmFkaWVudCBpZD0iYmdkIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjMjMyMzI0Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMEMwQzBEIi8+PC9saW5lYXJHcmFkaWVudD4KPHJhZGlhbEdyYWRpZW50IGlkPSJnbG93IiBjeD0iLjc4IiBjeT0iLjEyIiByPSIuNyI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjRDlBNTY2IiBzdG9wLW9wYWNpdHk9Ii4yOCIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI0Q5QTU2NiIgc3RvcC1vcGFjaXR5PSIwIi8+PC9yYWRpYWxHcmFkaWVudD4KPGxpbmVhckdyYWRpZW50IGlkPSJvayIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzJBMkEyQiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzE1MTUxNiIvPjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz48cmVjdCB3aWR0aD0iMTAyNCIgaGVpZ2h0PSIxMDI0IiBmaWxsPSJ1cmwoI2JnZCkiLz48cmVjdCB3aWR0aD0iMTAyNCIgaGVpZ2h0PSIxMDI0IiBmaWxsPSJ1cmwoI2dsb3cpIi8+PGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNTEyIDUxMikgc2NhbGUoMi4wNSkgdHJhbnNsYXRlKC0zMjAgLTI4NSkiPgo8cGF0aCBkPSJNMTk2IDE0MGMwLTE0IDE1LTIyIDI3LTE1bDE3MCAxMTZjMTEgOCAxMSAyNCAwIDMxTDIyMyAzODhjLTEyIDctMjctMS0yNy0xNXoiIGZpbGw9InVybCgjZ2QpIi8+CjxjaXJjbGUgY3g9IjM2OCIgY3k9IjM2OCIgcj0iNzYiIGZpbGw9InVybCgjb2spIiBzdHJva2U9InVybCgjZ2QpIiBzdHJva2Utd2lkdGg9IjE0Ii8+CjxwYXRoIGQ9Ik0zMzUgMzY5bDI0IDI0IDQyLTQ4IiBmaWxsPSJub25lIiBzdHJva2U9InVybCgjZ2QpIiBzdHJva2Utd2lkdGg9IjIwIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz48L2c+PC9zdmc+Cg==';
function mp(m){return '<div class="mp">'+m+'<div class="spd" role="group" aria-label="চালানোর গতি"><span>গতি</span>'+[['.75','০.৭৫×'],['1','১×'],['1.25','১.২৫×'],['1.5','১.৫×'],['2','২×']].map(function(a){return '<button type="button" data-s="'+a[0]+'"'+(a[0]==='1'?' class="on"':'')+'>'+a[1]+'</button>'}).join('')+'</div></div>'}
function fcard(k,nm,size,u){var ic=k==='pdf'?'📄':(k==='text'?'📝':'📎'),lb=k==='pdf'?'পিডিএফ':(k==='text'?'টেক্সট ফাইল':'ফাইল'),go=k==='file'?'↗ খুলুন':'📖 এখানেই দেখুন';
  return '<div class="fc" data-k="'+k+'" data-n="'+esc(nm)+'" data-u="'+u+'"><div class="fci">'+ic+'</div><div class="fcm"><b>'+esc(nm)+'</b><span>'+lb+(size?' · '+esc(SK().sz(size)):'')+'</span></div><div class="fca"><button type="button" class="btn pri" data-a="view">'+go+'</button><button type="button" class="btn" data-a="dl">⬇ ডাউনলোড</button></div></div>'}
async function pack(i,o,bud){
  var S=SK(),r=S.res(i),g=S.grp(i),title=S.ttl(i)||'শিরোনামহীন',d={id:i.id,cat:i.cat||'সাধারণ',kind:g,label:S.lbl(r),title:title,date:S.fmt(i.ts),done:!!i.done,cover:i.thumb||'',excerpt:'',media:'',body:''};
  var ex=[];
  if(i.art){
    var box=document.createElement('div');box.innerHTML=Rich.html(i.body||'');
    var imgs=[].slice.call(box.querySelectorAll('img[data-img]'));
    for(var k=0;k<imgs.length;k++){var im=imgs[k],id=im.getAttribute('data-img'),blob=null;
      try{blob=await SK().fget('img:'+id)}catch(e){}
      var du=null;if(blob&&bud.left>0){du=await imgData(blob,1400);if(du){bud.left-=du.length}}
      if(du){im.setAttribute('src',du);im.removeAttribute('data-img');im.removeAttribute('data-ok');im.removeAttribute('data-lk')}
      else{var ph=document.createElement('div');ph.className='miss';ph.textContent='🖼 ছবিটি এই পেজে যুক্ত করা যায়নি';im.replaceWith(ph)}}
    [].forEach.call(box.querySelectorAll('video[data-vid]'),function(v){var ph=document.createElement('div');ph.className='miss';ph.textContent='🎬 ভিডিও ফাইল (ফোনে সংরক্ষিত) — আলাদা করে পাঠাতে হবে';v.replaceWith(ph)});
    [].forEach.call(box.querySelectorAll('.sw,textarea'),function(x){x.remove()});
    [].forEach.call(box.querySelectorAll('figure.fig'),function(f){f.removeAttribute('data-ln');f.removeAttribute('data-mi')});
    d.body=box.innerHTML;d.excerpt=excerptOf(d.body,200);
    if(!d.cover){var fi=box.querySelector('img.rimg[src^="data:"]');if(fi)d.cover='@body'}
  }else if(i.file){
    var f=i.file,k2=f.k||'file',nm=f.name||'ফাইল',blob2=null;
    try{if(!S.miss(i))blob2=await S.fget(i.id)}catch(e){}
    d.media='<div class="fl2"><b>📎 '+esc(nm)+'</b><span>'+(f.size?esc(S.sz(f.size)):'')+'</span></div>';
    var sz=blob2?blob2.size:0,ext=(nm.split('.').pop()||'').toLowerCase();
    if(blob2&&!blob2.type){var MT={mp3:'audio/mpeg',m4a:'audio/mp4',aac:'audio/aac',wav:'audio/wav',ogg:'audio/ogg',opus:'audio/ogg',mp4:'video/mp4',webm:'video/webm',mov:'video/quicktime',pdf:'application/pdf',txt:'text/plain',csv:'text/csv',json:'application/json'};if(MT[ext])blob2=new Blob([blob2],{type:MT[ext]})}
    var tp=(blob2&&blob2.type)||'',isPdf=ext==='pdf'||tp==='application/pdf',isTxt=/^(txt|md|csv|tsv|json|log|xml|ini|ya?ml)$/.test(ext)||/^text\/(plain|csv|markdown|tab-separated-values)/.test(tp);
    var fits=function(cap){return !!blob2&&sz<cap&&bud.left>sz*1.4};
    if(blob2&&k2==='image'&&bud.left>0){var u2=await imgData(blob2,1600);if(u2){bud.left-=u2.length;d.media='<figure class="fig"><img class="rimg" src="'+u2+'" alt="'+esc(nm)+'"></figure>';if(!d.cover)d.cover=u2}}
    else if(k2==='audio'&&fits(CAP.audio)){var u3=await blobToData(blob2);if(u3){bud.left-=u3.length;d.media+=mp('<audio controls preload="none" src="'+u3+'"></audio>')}}
    else if(k2==='video'&&fits(CAP.video)){var u4=await blobToData(blob2);if(u4){bud.left-=u4.length;d.media+=mp('<video controls playsinline preload="metadata" src="'+u4+'"></video>')}}
    else if(fits(isPdf?CAP.pdf:CAP.file)){var u5=await blobToData(blob2);if(u5){bud.left-=u5.length;d.media=fcard(isPdf?'pdf':(isTxt?'text':'file'),nm,f.size,u5);if(isPdf)d.pdf=1}}
    else d.media+='<p class="nt2">'+(blob2?'ফাইলটি অনেক বড় হওয়ায় এই পেজে যুক্ত হয়নি — আলাদা করে পাঠাতে হবে।':'ফাইলটি এই ফোনে পাওয়া যায়নি।')+'</p>';
    d.excerpt=nm
  }else{
    var u=i.url||'';
    var ym=/embed\/([\w-]{11})/.exec(r.src||'');
    if(r.src&&r.p==='youtube'&&ym){var yid=ym[1],ys=/[?&]start=(\d+)/.exec(r.src),yth=r.t||('https://i.ytimg.com/vi/'+yid+'/hqdefault.jpg');
      d.media='<div class="yt'+(r.v?' vt':'')+'" data-yt="'+yid+'"'+(ys?' data-st="'+ys[1]+'"':'')+' role="button" tabindex="0" aria-label="ভিডিও চালান: '+esc(title)+'"><img src="'+esc(yth)+'" alt="" referrerpolicy="no-referrer" loading="lazy" onerror="this.remove()"><span class="ytp">▶</span></div><p class="yth" hidden></p>';
      if(!d.cover)d.cover=yth}
    else if(r.src&&/^(youtube|facebook|instagram|tiktok)$/.test(r.p)){
      d.media='<div class="vid'+(r.v?' vt':'')+'"><iframe src="'+esc(r.src)+'" loading="lazy" allowfullscreen title="'+esc(title)+'" allow="accelerometer;encrypted-media;gyroscope;picture-in-picture;fullscreen"></iframe></div>';
      if(!d.cover&&r.t)d.cover=r.t}
    else if(r.k==='video'&&u)d.media=mp('<video controls playsinline preload="metadata" src="'+esc(u)+'"></video>');
    else if(r.k==='audio'&&u)d.media=mp('<audio controls preload="none" src="'+esc(u)+'"></audio>');
    else if(r.k==='image'&&u){d.media='<figure class="fig"><img class="rimg" src="'+esc(u)+'" alt="" referrerpolicy="no-referrer"></figure>';if(!d.cover)d.cover=u}
    if(u)d.media+='<a class="btn pri" target="_blank" rel="noopener" href="'+esc(u)+'">মূল লিংক খুলুন ↗</a>';
    d.excerpt=hostOf(u)}
  if(i.note){d.note=i.note;if(!d.excerpt||!i.art)d.excerpt=i.note.length>160?i.note.slice(0,160)+'…':i.note}
  if(o.memo&&(i.memo||'').trim())d.memo=i.memo.trim();
  return d}

/* ───────── পেজ বানানো ───────── */
var CSS="@import url('about:blank');:root{--bg:#FCF9F4;--card:#fff;--ink:#25211A;--mut:#C59143;--line:#F5ECDF;--pri:#D7AA67;--tint:#FBF7F2;--ok:#16a34a;--sh:0 8px 28px rgba(92,75,49,.09)}"+
":root[data-t=dark]{--bg:#191612;--card:#29251E;--ink:#FBF7F2;--mut:#E1BF8D;--line:#4C3E29;--pri:#E6CAA0;--tint:#352F27;--sh:0 8px 28px rgba(0,0,0,.4)}"+
"@media(prefers-color-scheme:dark){:root:not([data-t=light]){--bg:#191612;--card:#29251E;--ink:#FBF7F2;--mut:#E1BF8D;--line:#4C3E29;--pri:#E6CAA0;--tint:#352F27;--sh:0 8px 28px rgba(0,0,0,.4)}}"+
"*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{margin:0;background:var(--bg);color:var(--ink);font-family:'Hind Siliguri','Noto Sans Bengali','Kalpurush','Nirmala UI','SolaimanLipi',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;line-height:1.7;font-size:16px}"+
".wrap{max-width:1120px;margin:0 auto;padding:0 max(16px,env(safe-area-inset-left)) 60px}"+
".hero{background:linear-gradient(135deg,#57472F 0%,#D7AA67 55%,#E2C292 100%);color:#fff;padding:calc(34px + env(safe-area-inset-top)) 0 34px}"+
".hero .wrap{padding-bottom:0}.brand{display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:700;letter-spacing:.3px;background:rgba(255,255,255,.16);padding:6px 12px;border-radius:999px}"+
".hero h1{font-size:clamp(26px,5vw,40px);line-height:1.25;margin:14px 0 8px;font-weight:800;text-wrap:balance}.hero p{margin:0;opacity:.88;max-width:60ch}"+
".stats{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}.stats span{background:rgba(255,255,255,.14);border-radius:12px;padding:6px 12px;font-size:13.5px;font-weight:600}"+
".bar{position:sticky;top:0;z-index:20;background:var(--bg);padding:12px 0 8px;display:grid;gap:10px}"+
".bar input[type=search]{width:100%;height:48px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;padding:0 16px;box-shadow:var(--sh)}"+
".chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.chips::-webkit-scrollbar{display:none}"+
".chip{flex:none;height:36px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:14px;font-weight:600;cursor:pointer}.chip.on{background:var(--pri);border-color:var(--pri);color:#fff}.chip em{font-style:normal;opacity:.7;margin-left:6px;font-size:12.5px}"+
".grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:16px;margin-top:14px}"+
".card{background:var(--card);border:1px solid var(--line);border-radius:20px;box-shadow:var(--sh);overflow:hidden;display:flex;flex-direction:column;cursor:pointer;transition:transform .15s,box-shadow .15s}.card:hover{transform:translateY(-2px)}.card:focus-visible{outline:3px solid var(--pri)}"+
".cv{aspect-ratio:16/9;background:linear-gradient(135deg,var(--tint),var(--line));display:flex;align-items:center;justify-content:center;font-size:34px;overflow:hidden;position:relative}.cv img{width:100%;height:100%;object-fit:cover;display:block}"+
".cv .pl{position:absolute;width:52px;height:52px;border-radius:50%;background:rgba(37,33,26,.7);color:#fff;display:flex;align-items:center;justify-content:center;font-size:20px}"+
".cb2{padding:14px 16px 16px;display:grid;gap:8px;flex:1}.mt2{display:flex;gap:6px;flex-wrap:wrap;font-size:12px;font-weight:700}.mt2 span{padding:3px 9px;border-radius:999px;background:var(--tint);color:var(--pri)}.mt2 .d{background:none;color:var(--mut);font-weight:500;margin-left:auto}.mt2 .ok{background:rgba(22,163,74,.12);color:var(--ok)}"+
".card h3{margin:0;font-size:17px;line-height:1.4}.card p.ex{margin:0;color:var(--mut);font-size:14px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}"+
".empty{text-align:center;color:var(--mut);padding:60px 0;grid-column:1/-1}"+
".ov{position:fixed;inset:0;z-index:50;background:rgba(21,19,15,.6);backdrop-filter:blur(3px);display:flex;justify-content:center;align-items:flex-end}.ov[hidden]{display:none}"+
".pn{background:var(--card);width:min(860px,100%);max-height:94vh;overflow:auto;border-radius:24px 24px 0 0;padding:20px max(18px,env(safe-area-inset-left)) calc(30px + env(safe-area-inset-bottom));position:relative;animation:up .22s ease-out}@keyframes up{from{transform:translateY(30px);opacity:0}}"+
"@media(min-width:760px){.ov{align-items:center;padding:24px}.pn{border-radius:24px}}"+
".x2{position:sticky;top:0;float:right;width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:16px;cursor:pointer;z-index:2}"+
".dh h2{font-size:clamp(22px,4vw,30px);line-height:1.35;margin:10px 0 6px}.dh .mt2{margin-top:4px}"+
".btn{display:inline-flex;align-items:center;gap:6px;height:42px;padding:0 16px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-weight:700;font-size:14.5px;text-decoration:none;cursor:pointer;margin:10px 8px 0 0}.btn.pri{background:var(--pri);border-color:var(--pri);color:#fff}"+
".blk{margin-top:18px}.lab{font-size:12.5px;font-weight:800;letter-spacing:.4px;color:var(--mut);margin-bottom:6px}.nt2{white-space:pre-wrap;background:var(--tint);border-radius:14px;padding:12px 14px;margin:0}.memo{white-space:pre-wrap;background:#fffbea;color:#3b3200;border-radius:14px;padding:12px 14px;border:1px solid #f2e3a0}"+
".fl2{display:flex;justify-content:space-between;gap:10px;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:var(--tint);margin-top:12px}.fl2 span{color:var(--mut)}"+
"video,audio{width:100%;border-radius:12px;margin-top:12px}video{background:#000;max-height:70vh}"+
".art{margin-top:14px;font-size:17px;line-height:1.9;overflow-wrap:anywhere}.art p{margin:0 0 1em}.art h2,.art h3,.art h4{line-height:1.4;margin:1.3em 0 .5em;clear:both}.art ul,.art ol{padding-left:1.4em;margin:0 0 1em}.art li{margin:.2em 0}.art blockquote{margin:0 0 1em;padding:.6em 1em;border-left:4px solid var(--pri);background:var(--tint);border-radius:0 12px 12px 0}.art hr{border:0;border-top:1px solid var(--line);margin:1.4em 0;clear:both}.art a{color:var(--pri)}"+
".art mark{padding:0 .15em;border-radius:3px;color:inherit}.art code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.9em;background:var(--tint);border-radius:5px;padding:.1em .4em}.art pre.cb{margin:0 0 1em;padding:12px 14px;background:#25211A;color:#F9F4EC;border-radius:12px;overflow-x:auto;white-space:pre;font-size:14px;line-height:1.6;clear:both}.art pre.cb code{background:none;padding:0;color:inherit}"+
".art .tbw{overflow-x:auto;margin:0 0 1em;border:1px solid var(--line);border-radius:12px;clear:both}.art table{border-collapse:collapse;width:100%;font-size:.95em;line-height:1.55}.art th{background:var(--tint);font-weight:700;text-align:left}.art th,.art td{padding:9px 13px;border-bottom:1px solid var(--line);vertical-align:top;min-width:70px}.art tbody tr:nth-child(even) td{background:rgba(212,165,95,.07)}.art tbody tr:last-child td{border-bottom:0}"+
".art figure.fig,.fig{margin:0 auto 1em;padding:8px;border:1px solid var(--line);border-radius:16px;background:var(--tint);max-width:100%}.art figure.fig.fl{float:left;margin:4px 16px 10px 0}.art figure.fig.fr{float:right;margin:4px 0 10px 16px}.fig img,.art img.rimg{max-width:100%;height:auto;border-radius:11px;display:block;margin:0 auto}.art figcaption,.fig figcaption{font-size:.85em;color:var(--mut);margin-top:6px;text-align:center}.art::after{content:'';display:block;clear:both}"+
".vid{position:relative;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:#000;margin-top:12px}.vid.vt{aspect-ratio:9/16;max-width:380px;margin-left:auto;margin-right:auto}.vid iframe{position:absolute;inset:0;width:100%;height:100%;border:0}"+
".miss{padding:14px;border:1px dashed var(--line);border-radius:12px;color:var(--mut);text-align:center;margin:0 0 1em;font-size:14px}"+
".art li.td{list-style:none;margin-left:-1.2em}.art .ck.on{color:var(--ok)}"+
".art figure.chart{margin:0 0 1.1em;padding:14px 14px 10px;border:1px solid var(--line);border-radius:14px;background:#fff;color:#25211A;clear:both}.art .cht{font-weight:700;margin:0 0 8px;text-align:center}.art .chsvg{display:block;width:100%;height:auto}.art .chsvg.dn{max-width:260px;margin:0 auto}.art .chd{display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:center}.art ul.chl{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:center;font-size:.9em}.art ul.chl.big{flex-direction:column;flex-wrap:nowrap;gap:5px;flex:1 1 200px;margin:0;min-width:0}.art ul.chl li{margin:0;display:flex;align-items:center;gap:8px}.art ul.chl i{flex:none;width:12px;height:12px;border-radius:4px}.art ul.chl .ln{flex:1;min-width:0}.art ul.chl em{font-style:normal;color:#C3944C;min-width:3.2em;text-align:right}.chempty{color:#D1AB72;text-align:center;padding:24px 0}"+
".foot{margin-top:40px;text-align:center;color:var(--mut);font-size:13.5px}.foot a{color:var(--pri);text-decoration:none;font-weight:700}"+
".tools{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:calc(14px + env(safe-area-inset-bottom));display:flex;gap:8px;z-index:30}.tools button{width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);box-shadow:var(--sh);font-size:18px;cursor:pointer}"+
".one .grid{display:none}.single{margin-top:34px;background:var(--card);border:1px solid var(--line);border-radius:24px;box-shadow:var(--sh);padding:22px max(18px,2vw) 30px}"+
"@media print{.bar,.tools,.x2,.btn{display:none!important}.hero{background:#fff!important;color:#000;padding-top:0}.card{break-inside:avoid;box-shadow:none}.ov{position:static;background:none}.pn{max-height:none;box-shadow:none}}";

var CSS2='/* ── ইউটিউব প্লেয়ার, ফাইল কার্ড, গতি-বাটন ── */\n.yt{position:relative;aspect-ratio:16/9;border-radius:16px;overflow:hidden;background:radial-gradient(circle at 30% 20%,#3a2f1f,#0d0c0a);margin-top:12px;cursor:pointer;box-shadow:0 1px 2px rgba(0,0,0,.2),0 10px 18px -6px rgba(0,0,0,.38),0 28px 34px -16px rgba(0,0,0,.5);isolation:isolate;margin-bottom:18px}\n.yt.vt{aspect-ratio:9/16;max-width:380px;margin-left:auto;margin-right:auto}\n.yt img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.92;transition:transform .4s}\n.yt:hover img{transform:scale(1.03)}\n.yt::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.5))}\n.ytp{position:absolute;z-index:2;left:50%;top:50%;width:68px;height:68px;margin:-34px 0 0 -34px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,#E6CAA0,#C59143);color:#2a2112;font-size:26px;padding-left:5px;box-shadow:0 10px 30px rgba(0,0,0,.5)}\n.ytb{position:absolute;z-index:2;left:12px;bottom:10px;font-size:12px;font-weight:700;color:#fff;background:rgba(0,0,0,.55);padding:3px 10px;border-radius:999px}\n.yt.on{cursor:default}.yt.on::after{display:none}.yt iframe{position:absolute;inset:0;width:100%;height:100%;border:0;z-index:3}\n.yth{margin:8px 2px 0;font-size:13px;color:var(--mut)}.yth a{color:var(--pri);font-weight:700}\n.spd{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:8px;font-size:12.5px;color:var(--mut)}\n.spd button{height:28px;padding:0 10px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:12px;font-weight:700;cursor:pointer}.spd button.on{background:var(--pri);border-color:var(--pri);color:#fff}\n.fc{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;align-items:center;margin-top:12px;padding:14px;border:1px solid var(--line);border-radius:16px;background:var(--tint)}\n.fci{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;font-size:22px;background:var(--card);border:1px solid var(--line)}\n.fcm{min-width:0}.fcm b{display:block;overflow-wrap:anywhere;line-height:1.4}.fcm span{color:var(--mut);font-size:13px}\n.fca{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:0 8px}.fca .btn{margin-top:6px}\n.pn img.rimg,#one img.rimg,.pn .fig img,#one .fig img{cursor:zoom-in}\n/* ── পূর্ণ-পর্দার ভিউয়ার (পিডিএফ, ছবি, টেক্সট) ── */\nbody.vwo{overflow:hidden}\n.vw{position:fixed;inset:0;z-index:100;display:flex;flex-direction:column;background:#14110d;color:#f4ecdf}\n.vwt{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) 8px max(12px,env(safe-area-inset-left));background:#1d1812;border-bottom:1px solid rgba(230,202,160,.18);flex:none}\n.vwn{flex:1;min-width:0;font-weight:700;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.vwa{display:flex;align-items:center;gap:5px;flex:none}.vwa span{font-size:12.5px;color:#e1bf8d;min-width:2.8em;text-align:center}\n.vwb{min-width:34px;height:34px;padding:0 9px;border-radius:10px;border:1px solid rgba(230,202,160,.35);background:rgba(230,202,160,.08);color:#f4ecdf;font:inherit;font-size:15px;font-weight:700;cursor:pointer;display:inline-grid;place-items:center}\n.vwb:active{transform:scale(.94)}.vwb.x{border-radius:50%;width:34px;padding:0;margin-left:2px}\n.vwc{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y;position:relative}\n.vwpg{margin:0 12px;padding:12px 0 calc(24px + env(safe-area-inset-bottom));display:grid;gap:12px;transform-origin:top center}\n.pgx{background:#fff;border-radius:4px;box-shadow:0 6px 24px rgba(0,0,0,.45);overflow:hidden;width:100%}.pgx canvas{display:block}\n.vwl{padding:40px 20px;text-align:center;color:#e1bf8d;line-height:1.8}.vwl .btn{background:#2a241b;color:#f4ecdf;border-color:rgba(230,202,160,.35)}.vwl .btn.pri{background:#D7AA67;color:#2a2112;border-color:#D7AA67}\n.vws{position:absolute;inset:0;overflow:hidden;touch-action:none;display:grid;place-items:center;background:#0d0b08}\n.vwi{max-width:100%;max-height:100%;object-fit:contain;transform-origin:center;user-select:none;-webkit-user-drag:none;will-change:transform}\n.vwtx{margin:0;padding:16px max(16px,env(safe-area-inset-left)) 40px;white-space:pre-wrap;overflow-wrap:anywhere;font:15px/1.7 ui-monospace,Menlo,Consolas,\'Noto Sans Bengali\',monospace;color:#f4ecdf}\n.vid,.mp video{box-shadow:0 1px 2px rgba(0,0,0,.2),0 10px 18px -6px rgba(0,0,0,.38),0 28px 34px -16px rgba(0,0,0,.5)}.vid{margin-bottom:18px}\n/* ── পেজের নকশা: হিরো, কার্ড, নোট, বাটন ── */\n.hero{position:relative;overflow:hidden;background:radial-gradient(120% 140% at 88% -25%,rgba(255,255,255,.3),rgba(255,255,255,0) 55%),linear-gradient(135deg,#46381f 0%,#B98743 54%,#E2C292 100%);padding-bottom:40px}\n.one .hero{padding-bottom:66px}\n.hero:after{content:"";position:absolute;right:-70px;bottom:-100px;width:280px;height:280px;border-radius:50%;background:rgba(255,255,255,.08)}\n.hero .wrap{position:relative;z-index:1}\n.brand{gap:7px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.3)}\n.brand svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}\n.hero h1{letter-spacing:-.2px;text-shadow:0 2px 16px rgba(0,0,0,.2)}\n.stats span{background:rgba(255,255,255,.17);border:1px solid rgba(255,255,255,.24)}.stats .ok{background:rgba(22,163,74,.4)}\n.hero .by{margin:12px 0 0;font-size:14px;opacity:.92}\n.one .single{margin-top:-36px;position:relative;z-index:2;border-radius:26px;padding:24px max(18px,3vw) 32px;box-shadow:0 24px 54px -28px rgba(60,44,20,.5),0 2px 6px rgba(60,44,20,.06)}\n.single>:first-child{margin-top:0!important}\n.nt2{border-left:4px solid var(--pri);border-radius:4px 14px 14px 4px}\n.lab{display:flex;align-items:center;gap:10px}.lab:after{content:"";flex:1;height:1px;background:var(--line)}\n.card{border-radius:22px;transition:transform .2s,box-shadow .2s}.card:hover{transform:translateY(-3px);box-shadow:0 18px 38px -22px rgba(60,44,20,.55)}\n.cv:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,0) 55%,rgba(0,0,0,.16))}\n.btn.pri{background:linear-gradient(145deg,#E3C28A,#C59143);border-color:#C59143;color:#2a2112;box-shadow:0 8px 18px -10px rgba(197,145,67,.9)}\n.foot{margin-top:44px;padding-top:20px;border-top:1px solid var(--line);line-height:1.8}.foot .fb{display:block;font-weight:800;color:var(--ink);font-size:15px}\n.brand{padding:5px 14px 5px 6px}.brand .lg{width:24px;height:24px;border-radius:7px;display:block;box-shadow:0 2px 8px rgba(0,0,0,.35)}\n.foot{margin-top:48px;padding:26px 0 8px;border-top:0;position:relative}\n.foot:before{content:"";display:block;width:44px;height:4px;border-radius:4px;margin:0 auto 20px;background:linear-gradient(90deg,#E6CAA0,#C59143)}\n.foot .lg2{width:46px;height:46px;border-radius:14px;display:block;margin:0 auto 12px;box-shadow:0 12px 24px -10px rgba(0,0,0,.55)}\n.foot .cr{display:block;font-size:14.5px;color:var(--ink);letter-spacing:.2px}.foot .cr b{color:var(--pri)}\n.foot .ver{display:block;margin-top:2px;font-size:13px;color:var(--mut)}\n.foot .fn{display:block;margin-top:12px;font-size:12px;opacity:.8}\n/* ── পিডিএফ: লেখা সিলেক্ট ও কপি ── */\n.pgx{position:relative}\n.textLayer{--min-font-size:1;--text-scale-factor:calc(var(--total-scale-factor)*var(--min-font-size));position:absolute;left:0;top:0;overflow:hidden;line-height:1;text-align:initial;-webkit-text-size-adjust:none;forced-color-adjust:none;opacity:1;z-index:2}\n.textLayer span,.textLayer br{color:transparent;position:absolute;white-space:pre;cursor:text;transform-origin:0 0}\n.textLayer span{font-size:calc(var(--text-scale-factor)*var(--font-height));transform:scaleX(var(--scale-x))}\n.textLayer ::selection{background:rgba(197,145,67,.42)}\n.textLayer .endOfContent{display:block;position:absolute;inset:100% 0 0;z-index:-1;cursor:default;-webkit-user-select:none;user-select:none}\n.vwb.tx{padding:0 12px;font-size:13px}\n.vwtp{position:absolute;left:0;right:0;bottom:0;display:flex;flex-direction:column;background:#14110d;z-index:6}\n.vwth{display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid rgba(230,202,160,.18);flex:none}.vwth .btn{margin:0}\n.vwts{font-size:12.5px;color:#e1bf8d}\n.vwtb{flex:1;min-height:0;overflow:auto;padding:12px 14px calc(24px + env(safe-area-inset-bottom));-webkit-user-select:text;user-select:text}\n.vwtsec{margin-bottom:14px;padding:12px 14px;border:1px solid rgba(230,202,160,.2);border-radius:14px;background:#1d1812}\n.vwtsh{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;color:#e1bf8d;font-size:13px}.vwtsh .vwb{height:30px;min-width:0;font-size:12.5px}\n.vwtt{white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px;line-height:1.75;color:#f4ecdf;-webkit-user-select:text;user-select:text}\n@media(max-width:520px){.vwt{flex-wrap:wrap}.vwn{order:1;flex:1 1 calc(100% - 50px)}.vwb.x{order:2}.vwa{order:3;flex:1 1 100%;justify-content:flex-start}}\n/* ── একক আইটেমের পেজ: ভিডিও ফ্রেম আরও বড় ── */\n.one main.wrap{padding-left:10px;padding-right:10px}\n.one .single{padding:12px 12px 30px;border-radius:24px}\n.one .single>.yt,.one .single>.vid{border-radius:18px}\n.one .single>.yt.vt{max-width:440px}\n@media(min-width:700px){.one main.wrap{max-width:860px}.one .single{padding:26px 26px 36px}}\n@media print{.vw{display:none!important}}\n/* ── কম্প্যাক্ট হিরো: কম জায়গা, কার্ডের নিচে পর্যন্ত রং ── */\n.hero{padding:calc(14px + env(safe-area-inset-top)) 0 30px}.one .hero{padding-bottom:84px}.brand{font-size:11.5px;padding:3px 10px 3px 4px;gap:6px;letter-spacing:.2px}.brand .lg{width:20px;height:20px;border-radius:6px}.hero h1{font-size:clamp(19px,4.8vw,27px);line-height:1.28;margin:10px 0 8px;font-weight:700;letter-spacing:0}.stats{gap:6px;margin-top:0}.stats span{font-size:12px;padding:4px 10px;line-height:1.4}.hero .by{font-size:12.5px;margin:8px 0 0}.one .single{margin-top:-52px}';CSS+=CSS2;
var JS="(function(){var D=document,$=function(s,r){return(r||D).querySelector(s)},A=function(s,r){return[].slice.call((r||D).querySelectorAll(s))};"+
"var cat='সব',kind='all',q='';function f(){var n=0;A('.card').forEach(function(c){var ok=(cat==='সব'||c.dataset.cat===cat)&&(kind==='all'||c.dataset.kind===kind)&&(!q||c.dataset.s.indexOf(q)>-1);c.hidden=!ok;if(ok)n++});var e=$('#emp');if(e)e.hidden=n>0}"+
"A('[data-cat-chip]').forEach(function(b){b.onclick=function(){cat=b.dataset.catChip;A('[data-cat-chip]').forEach(function(x){x.classList.toggle('on',x===b)});f()}});"+
"A('[data-kind-chip]').forEach(function(b){b.onclick=function(){kind=b.dataset.kindChip;A('[data-kind-chip]').forEach(function(x){x.classList.toggle('on',x===b)});f()}});"+
"var s=$('#q');if(s)s.oninput=function(){q=s.value.trim().toLowerCase();f()};"+
"A('.cv[data-from]').forEach(function(c){var t=$('#'+c.dataset.from);if(!t)return;var im=t.content.querySelector('img.rimg');if(im){var i=D.createElement('img');i.src=im.src;i.alt='';c.insertBefore(i,c.firstChild)}});"+
"A('.cv img[data-src]').forEach(function(i){i.src=i.dataset.src;i.onerror=function(){i.remove()}});"+
"var ov=$('#ov'),pn=$('#pn');function open(id){var t=$('#'+id);if(!t)return;pn.innerHTML='<button class=x2 aria-label=বন্ধ>✕</button>'+'';pn.appendChild(t.content.cloneNode(true));ov.hidden=false;D.body.style.overflow='hidden';pn.scrollTop=0;pn.querySelector('.x2').onclick=close}"+
"function close(){ov.hidden=true;pn.innerHTML='';D.body.style.overflow=''}"+
"A('.card').forEach(function(c){c.onclick=function(){open(c.dataset.d)};c.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(c.dataset.d)}}});"+
"if(ov){ov.onclick=function(e){if(e.target===ov)close()};D.addEventListener('keydown',function(e){if(e.key==='Escape')close()})}"+
"var one=$('#one');if(one){var t=$('#'+one.dataset.d);if(t)one.appendChild(t.content.cloneNode(true));var x=$('.x2',one);if(x)x.remove()}"+
"var th=$('#th');if(th)th.onclick=function(){var r=D.documentElement,d=r.dataset.t==='dark'||(!r.dataset.t&&matchMedia('(prefers-color-scheme:dark)').matches);r.dataset.t=d?'light':'dark'};"+
"var pr=$('#pr');if(pr)pr.onclick=function(){window.print()};})();";

/* ───────── শেয়ার-পেজের ভেতরের ভিউয়ার (পেজে বসানো হয়; এই ফাংশনের বাইরের কিছু ব্যবহার করা যাবে না) ───────── */
function VIEWER(){
  var D=document,B=D.body,CDN='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  function $(s,r){return(r||D).querySelector(s)}
  function el(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function bn(n){return String(n).replace(/\d/g,function(d){return'০১২৩৪৫৬৭৮৯'.charAt(+d)})}
  var vw=null,pushed=false,cleanup=null;

  /* ── সব ভিউয়ারের কাঠামো: উপরে টুলবার, নিচে কনটেন্ট ── */
  function shell(title){
    var keep=false;if(vw){keep=pushed;close(true)}
    var root=el('div','vw');root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
    var bar=el('div','vwt'),tt=el('div','vwn',title||''),tl=el('div','vwa'),x=btn('✕','বন্ধ করুন',function(){close()},'x');
    bar.appendChild(tt);bar.appendChild(tl);bar.appendChild(x);
    var body=el('div','vwc');root.appendChild(bar);root.appendChild(body);B.appendChild(root);B.classList.add('vwo');
    vw={root:root,body:body,tools:tl,title:tt};
    if(keep)pushed=true;else{try{history.pushState({vw:1},'');pushed=true}catch(e){pushed=false}}
    return vw}
  function btn(label,aria,fn,cls){var b=el('button','vwb'+(cls?' '+cls:''),label);b.type='button';b.setAttribute('aria-label',aria);b.title=aria;b.onclick=fn;return b}
  function close(quiet){
    if(!vw)return;var v=vw;vw=null;if(cleanup){try{cleanup()}catch(e){}cleanup=null}
    v.root.remove();B.classList.remove('vwo');
    if(!quiet&&pushed&&history.state&&history.state.vw){pushed=false;try{history.back()}catch(e){}}else pushed=false}
  window.addEventListener('popstate',function(){if(vw){pushed=false;close(true)}});
  D.addEventListener('keydown',function(e){if(e.key==='Escape'&&vw){e.preventDefault();close()}});

  /* ── ফাইল ধরার সাহায্যকারী ── */
  function blobOf(u){return fetch(u).then(function(r){return r.blob()})}
  function download(u,name){blobOf(u).then(function(b){var a=D.createElement('a');a.href=URL.createObjectURL(b);a.download=name||'file';D.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},6000)})}
  function openExt(u,name){blobOf(u).then(function(b){var w=window.open(URL.createObjectURL(b),'_blank');if(!w)download(u,name)})}
  function copyText(t){
    if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(t).catch(function(){return legacy()});
    return legacy();
    function legacy(){return new Promise(function(ok,no){var ta=D.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;top:0;left:0;opacity:0';D.body.appendChild(ta);ta.focus();ta.select();ta.setSelectionRange(0,t.length);var r=false;try{r=D.execCommand('copy')}catch(e){}ta.remove();r?ok():no()})}}
  function failBox(host,msg,u,name){
    host.textContent='';var b=el('div','vwl',msg);b.appendChild(D.createElement('br'));
    var a=el('button','btn pri','⬇ ডাউনলোড করুন');a.type='button';a.onclick=function(){download(u,name)};
    var c=el('button','btn','↗ অন্য অ্যাপে খুলুন');c.type='button';c.onclick=function(){openExt(u,name)};
    b.appendChild(a);b.appendChild(c);host.appendChild(b)}

  /* ── ছবি: জুম (পিঞ্চ / ডাবল-ট্যাপ / স্ক্রল / বাটন) ও সরানো ── */
  function openImage(src,alt){
    var v=shell(alt||'ছবি'),st=el('div','vws'),im=el('img','vwi');v.body.appendChild(st);
    im.src=src;im.alt=alt||'';im.draggable=false;st.appendChild(im);
    var s=1,x=0,y=0,P={},d0=0,last=0;
    function ap(){im.style.transform='translate('+x+'px,'+y+'px) scale('+s+')'}
    function cl(){var cw=st.clientWidth,ch=st.clientHeight,w=im.clientWidth*s,h=im.clientHeight*s,mx=Math.max(0,(w-cw)/2),my=Math.max(0,(h-ch)/2);x=Math.min(mx,Math.max(-mx,x));y=Math.min(my,Math.max(-my,y))}
    function zt(ns,cx,cy){ns=Math.max(1,Math.min(8,ns));var r=ns/s;x=cx-(cx-x)*r;y=cy-(cy-y)*r;s=ns;if(s===1){x=0;y=0}cl();ap();lab.textContent=bn(Math.round(s*100))+'%'}
    function ctr(e){var r=st.getBoundingClientRect();return[e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2]}
    function dist(){var k=Object.keys(P);if(k.length<2)return 0;var a=P[k[0]],b=P[k[1]];return Math.hypot(a.x-b.x,a.y-b.y)}
    var lab=el('span','','১০০%');
    v.tools.appendChild(btn('−','ছোট করুন',function(){zt(s/1.3,0,0)}));v.tools.appendChild(lab);
    v.tools.appendChild(btn('＋','বড় করুন',function(){zt(s*1.3,0,0)}));
    v.tools.appendChild(btn('↺','আসল মাপ',function(){zt(1,0,0)}));
    st.addEventListener('pointerdown',function(e){try{st.setPointerCapture(e.pointerId)}catch(_){}P[e.pointerId]={x:e.clientX,y:e.clientY};var n=Object.keys(P).length;if(n===2)d0=dist();
      if(n===1){var t=Date.now();if(t-last<300){var c=ctr(e);zt(s>1?1:2.5,c[0],c[1])}last=t}});
    st.addEventListener('pointermove',function(e){var p=P[e.pointerId];if(!p)return;var n=Object.keys(P).length;
      if(n===2){P[e.pointerId]={x:e.clientX,y:e.clientY};var nd=dist();if(d0&&nd){var k=Object.keys(P),a=P[k[0]],b=P[k[1]],r=st.getBoundingClientRect();zt(s*nd/d0,(a.x+b.x)/2-r.left-r.width/2,(a.y+b.y)/2-r.top-r.height/2);d0=nd}}
      else if(s>1){x+=e.clientX-p.x;y+=e.clientY-p.y;P[e.pointerId]={x:e.clientX,y:e.clientY};cl();ap()}});
    function up(e){delete P[e.pointerId];d0=0}
    st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
    st.addEventListener('wheel',function(e){e.preventDefault();var c=ctr(e);zt(s*(e.deltaY<0?1.15:1/1.15),c[0],c[1])},{passive:false})}

  /* ── পিডিএফ: পেজ-বাই-পেজ ভিউয়ার (জুম, পিঞ্চ, ডাবল-ট্যাপ, পেজ সংখ্যা) ── */
  var pdfP=null;
  function loadScript(src){return new Promise(function(ok,no){var s=D.createElement('script');s.src=src;s.onload=ok;s.onerror=function(){no(new Error('load'))};D.head.appendChild(s)})}
  function getPdfJs(){
    if(pdfP)return pdfP;
    pdfP=(async function(){
      var lib=window.pdfjsLib||window['pdfjs-dist/build/pdf'];
      if(!lib){
        var L=$('#pj-lib');
        if(L&&L.textContent.length>1000){var s=D.createElement('script');s.textContent=L.textContent;D.head.appendChild(s)}
        else await loadScript(CDN+'pdf.min.js');
        lib=window.pdfjsLib||window['pdfjs-dist/build/pdf']}
      if(!lib)throw new Error('nolib');
      try{var W=$('#pj-wk'),src=(W&&W.textContent.length>1000)?W.textContent:"importScripts('"+CDN+"pdf.worker.min.js')";
        lib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([src],{type:'text/javascript'}))}catch(e){}
      return lib})();
    pdfP.catch(function(){pdfP=null});return pdfP}

  async function openPdf(u,name){
    var v=shell(name||'পিডিএফ'),host=el('div','vwhost');v.body.appendChild(host);
    host.appendChild(el('div','vwl','পিডিএফ খোলা হচ্ছে…'));
    try{
      var lib=await getPdfJs(),buf=await(await fetch(u)).arrayBuffer(),doc=await lib.getDocument({data:new Uint8Array(buf)}).promise;
      if(vw!==v)return;
      var first=await doc.getPage(1),v1=first.getViewport({scale:1}),zoom=1,pages=el('div','vwpg'),obs=null,body=v.body;
      host.textContent='';host.appendChild(pages);
      function fitW(){return Math.max(240,body.clientWidth-24)}
      function cssW(){return fitW()*zoom}
      var divs=[];
      for(var i=1;i<=doc.numPages;i++){var dv=el('div','pgx'),cv=D.createElement('canvas');dv.dataset.n=i;dv.appendChild(cv);divs.push(dv);pages.appendChild(dv)}
      function layout(){var w=cssW();pages.style.width=w+'px';divs.forEach(function(dv){var r=+dv.dataset.r||(v1.height/v1.width);dv.style.height=(w*r)+'px';dv.firstChild.style.width=w+'px'})}
      async function textLayer(dv,p,sc,w,h,t){
        if(dv._t!==t)return;
        var vp=p.getViewport({scale:sc}),tl=el('div','textLayer');
        tl.style.width=w+'px';tl.style.height=h+'px';tl.style.setProperty('--scale-factor',sc);tl.style.setProperty('--total-scale-factor',sc);tl.style.setProperty('--user-unit','1');tl.style.setProperty('--scale-round-x','1px');tl.style.setProperty('--scale-round-y','1px');
        try{
          if(lib.TextLayer){var T=new lib.TextLayer({textContentSource:p.streamTextContent(),container:tl,viewport:vp});await T.render()}
          else if(lib.renderTextLayer){var R=lib.renderTextLayer({textContentSource:p.streamTextContent({includeMarkedContent:true}),container:tl,viewport:vp,textDivs:[]});await R.promise}
          else return;
        }catch(e){return}
        if(dv._t!==t)return;
        var end=el('div','endOfContent');tl.appendChild(end);dv.appendChild(tl)}
      async function render(dv){
        var n=+dv.dataset.n,t=(dv._t=(dv._t||0)+1);var ol=dv.querySelector('.textLayer');if(ol)ol.remove();
        try{if(dv._k)dv._k.cancel()}catch(e){}
        var p=await doc.getPage(n);if(dv._t!==t||vw!==v)return;
        var vp=p.getViewport({scale:1}),w=cssW(),sc=w/vp.width,h=vp.height*sc,dpr=Math.min(window.devicePixelRatio||1,2.5);
        if(w*h*dpr*dpr>16e6)dpr=Math.sqrt(16e6/(w*h));
        var cv=dv.firstChild;cv.width=Math.floor(w*dpr);cv.height=Math.floor(h*dpr);cv.style.width=w+'px';cv.style.height=h+'px';
        dv.style.height=h+'px';dv.dataset.r=vp.height/vp.width;
        var k=p.render({canvasContext:cv.getContext('2d'),viewport:p.getViewport({scale:sc*dpr})});dv._k=k;
        try{await k.promise;if(dv._t===t){dv.dataset.d=String(Math.round(w));await textLayer(dv,p,sc,w,h,t)}}catch(e){}}
      function free(dv){dv._t=(dv._t||0)+1;var ol=dv.querySelector('.textLayer');if(ol)ol.remove();try{if(dv._k)dv._k.cancel()}catch(e){}var c=dv.firstChild;c.width=1;c.height=1;dv.dataset.d=''}
      function watch(){
        if(obs)obs.disconnect();
        obs=new IntersectionObserver(function(es){es.forEach(function(en){var dv=en.target;if(en.isIntersecting){if(dv.dataset.d!==String(Math.round(cssW())))render(dv)}else if(dv.dataset.d)free(dv)})},{root:body,rootMargin:'900px 0px'});
        divs.forEach(function(dv){obs.observe(dv)})}
      cleanup=function(){if(obs)obs.disconnect();divs.forEach(function(dv){try{if(dv._k)dv._k.cancel()}catch(e){}});try{doc.destroy()}catch(e){}};
      var zl=el('span','','১০০%'),pg=el('span','','');
      function setZoom(z){z=Math.max(.5,Math.min(4,z));var rt=body.scrollHeight?body.scrollTop/body.scrollHeight:0,rl=body.scrollWidth?(body.scrollLeft+body.clientWidth/2)/body.scrollWidth:0;
        zoom=z;layout();watch();zl.textContent=bn(Math.round(zoom*100))+'%';
        body.scrollTop=rt*body.scrollHeight;body.scrollLeft=Math.max(0,rl*body.scrollWidth-body.clientWidth/2)}
      v.tools.appendChild(pg);
      v.tools.appendChild(btn('−','ছোট করুন',function(){setZoom(zoom/1.25)}));v.tools.appendChild(zl);
      v.tools.appendChild(btn('＋','বড় করুন',function(){setZoom(zoom*1.25)}));
      v.tools.appendChild(btn('↔','পর্দার প্রস্থে বসান',function(){setZoom(1)}));
      v.tools.appendChild(btn('⬇','ডাউনলোড',function(){download(u,name)}));
      var panel=null,ptx=null;
      async function showText(){
        if(panel){panel.remove();panel=null;return}
        panel=el('div','vwtp');panel.style.top=v.root.querySelector('.vwt').offsetHeight+'px';
        var hd=el('div','vwth'),all=el('button','btn pri','📋 সব লেখা কপি করুন'),st=el('span','vwts',''),bd=el('div','vwtb');
        all.type='button';hd.appendChild(all);hd.appendChild(st);panel.appendChild(hd);panel.appendChild(bd);v.root.appendChild(panel);
        function flash(m){st.textContent=m;setTimeout(function(){if(st.textContent===m)st.textContent=''},2400)}
        function cp(t){copyText(t).then(function(){flash('কপি হয়েছে ✓')},function(){flash('কপি করা যায়নি — লেখা চেপে ধরে সিলেক্ট করুন')})}
        if(!ptx){bd.appendChild(el('div','vwl','লেখা বের করা হচ্ছে…'));ptx=[];
          for(var i=1;i<=doc.numPages;i++){
            if(!panel||vw!==v){ptx=null;return}
            try{var pgx=await doc.getPage(i),tc=await pgx.getTextContent();ptx.push(tc.items.map(function(x){return x.str+(x.hasEOL?'\n':'')}).join('').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim())}catch(e){ptx.push('')}
            st.textContent=bn(i)+'/'+bn(doc.numPages)}
          st.textContent=''}
        if(!panel)return;bd.textContent='';
        if(!ptx.some(function(t){return t})){bd.appendChild(el('div','vwl','এই পিডিএফে কপি করার মতো লেখা পাওয়া যায়নি। এটি সম্ভবত স্ক্যান করা ছবি।'));all.hidden=true;return}
        ptx.forEach(function(t,i){var sec=el('section','vwtsec'),h=el('div','vwtsh'),c=el('button','vwb','কপি');c.type='button';c.onclick=function(){cp(t)};h.appendChild(el('b','','পৃষ্ঠা '+bn(i+1)));h.appendChild(c);sec.appendChild(h);sec.appendChild(el('div','vwtt',t||'(এই পৃষ্ঠায় লেখা নেই)'));bd.appendChild(sec)});
        all.onclick=function(){cp(ptx.filter(Boolean).join('\n\n'))}}
      v.tools.insertBefore(btn('লেখা','লেখা দেখুন ও কপি করুন',showText,'tx'),v.tools.lastChild);
      function upd(){var mid=body.scrollTop+body.clientHeight*.35,cur=1;for(var i=0;i<divs.length;i++){if(divs[i].offsetTop+divs[i].offsetHeight>mid){cur=i+1;break}cur=i+1}pg.textContent=bn(cur)+'/'+bn(doc.numPages)}
      var raf=0;body.addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(function(){raf=0;upd()})},{passive:true});
      layout();watch();upd();
      /* পিঞ্চ-জুম ও ডাবল-ট্যাপ */
      var t0=0,z0=1,lr=1,pin=false;
      function td(e){var a=e.touches[0],b=e.touches[1];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
      body.addEventListener('touchstart',function(e){if(e.touches.length===2){pin=true;t0=td(e);z0=zoom;lr=1}},{passive:true});
      body.addEventListener('touchmove',function(e){if(pin&&e.touches.length===2){e.preventDefault();lr=Math.max(.4,Math.min(5,td(e)/t0));pages.style.transform='scale('+(Math.max(.5,Math.min(4,z0*lr))/z0)+')'}},{passive:false});
      body.addEventListener('touchend',function(e){if(pin&&e.touches.length<2){pin=false;pages.style.transform='';setZoom(z0*lr)}},{passive:true});
      body.addEventListener('dblclick',function(e){if(e.target&&e.target.closest&&e.target.closest('.textLayer span'))return;setZoom(zoom>1.05?1:2)});
    }catch(e){if(vw===v)failBox(host,'পিডিএফটি এখানে দেখানো যায়নি (প্রথমবার ইন্টারনেট লাগতে পারে)। নিচের বাটন থেকে ডাউনলোড করে বা অন্য অ্যাপে খুলে দেখুন।',u,name)}}

  /* ── টেক্সট ফাইল: লেখা বড়/ছোট করে পড়া ── */
  async function openText(u,name){
    var v=shell(name||'ফাইল'),host=el('div','vwhost');v.body.appendChild(host);
    try{var t=await(await fetch(u)).text();if(vw!==v)return;
      var more=t.length>400000;if(more)t=t.slice(0,400000);
      var pre=el('pre','vwtx',t+(more?'\n\n… (বাকি অংশ ডাউনলোড করে দেখুন)':'')),fs=15;host.appendChild(pre);
      function f(n){fs=Math.max(10,Math.min(34,fs+n));pre.style.fontSize=fs+'px'}
      v.tools.appendChild(btn('A−','লেখা ছোট করুন',function(){f(-2)}));v.tools.appendChild(btn('A＋','লেখা বড় করুন',function(){f(2)}));
      v.tools.appendChild(btn('⬇','ডাউনলোড',function(){download(u,name)}))
    }catch(e){if(vw===v)failBox(host,'ফাইলটি এখানে দেখানো যায়নি।',u,name)}}

  /* ── ইউটিউব: ট্যাপ করলে চলে ── */
  function yt(box){
    if(box.classList.contains('on'))return;
    var id=box.dataset.yt,st=box.dataset.st||'',hint=box.nextElementSibling,orig=box.innerHTML,
        q='autoplay=1&playsinline=1&rel=0&modestbranding=1'+(st?'&start='+st:'');
    function frame(src){var f=D.createElement('iframe');f.src=src;f.allow='autoplay;accelerometer;encrypted-media;gyroscope;picture-in-picture;fullscreen';f.allowFullscreen=true;f.setAttribute('referrerpolicy','strict-origin-when-cross-origin');f.title='ভিডিও প্লেয়ার';box.textContent='';box.appendChild(f);box.classList.add('on');return f}
    function back(){box.classList.remove('on');box.innerHTML=orig}
    function fallback(){
      var url='https://www.youtube.com/watch?v='+id+(st?'&t='+st+'s':'');
      if(hint&&hint.classList.contains('yth')){hint.hidden=false;hint.textContent='';hint.appendChild(D.createTextNode('ইউটিউবের নিয়মে ফাইল থেকে সরাসরি চালানো যায় না, তাই ইউটিউবে খোলা হলো। '));var a=el('a','',' আবার খুলুন ↗');a.href=url;a.target='_blank';a.rel='noopener';hint.appendChild(a)}
      var w=null;try{w=window.open(url,'_blank')}catch(e){}}
    if(/^https?:/.test(location.origin||'')){frame('https://www.youtube.com/embed/'+id+'?'+q+'&origin='+encodeURIComponent(location.origin));return}
    var host=B.getAttribute('data-pb');
    if(host){
      var ok=false,f=frame(host+'/player.html?v='+id+(st?'&s='+st:''));
      var on=function(e){if(e.data&&e.data.skPlayer==='ready'&&e.source===f.contentWindow){ok=true;window.removeEventListener('message',on)}};
      window.addEventListener('message',on);
      setTimeout(function(){if(!ok){window.removeEventListener('message',on);back();fallback()}},7000);return}
    fallback()}

  /* ── সব ক্লিক এক জায়গায় ── */
  D.addEventListener('click',function(e){
    var t=e.target;if(!t||!t.closest)return;
    var y=t.closest('.yt');if(y){e.preventDefault();yt(y);return}
    var sp=t.closest('.spd button');
    if(sp){var m=sp.closest('.mp').querySelector('audio,video');if(m)m.playbackRate=+sp.dataset.s;[].forEach.call(sp.parentNode.querySelectorAll('button'),function(b){b.classList.toggle('on',b===sp)});return}
    var a=t.closest('.fc [data-a]');
    if(a){var c=a.closest('.fc'),k=c.dataset.k,u=c.dataset.u,n=c.dataset.n;
      if(a.dataset.a==='dl'){download(u,n)}
      else if(k==='pdf')openPdf(u,n);else if(k==='text')openText(u,n);else openExt(u,n);return}
    var im=t.closest('.pn img,#one img');
    if(im&&im.src&&!t.closest('a')){e.preventDefault();openImage(im.currentSrc||im.src,im.alt||'')}});
  D.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.classList&&e.target.classList.contains('yt')){e.preventDefault();yt(e.target)}});
}

var KN={all:'সব',video:'ভিডিও',audio:'অডিও',pdf:'পিডিএফ',image:'ছবি',note:'লেখা',other:'অন্যান্য'},KI={video:'▶',audio:'♪',pdf:'📄',image:'🖼',note:'📝',other:'📎'};
function detail(d,sg){return (sg?'':'<div class="dh"><div class="mt2"><span>'+esc(d.cat)+'</span><span>'+esc(d.label)+'</span>'+(d.done?'<span class="ok">✓ সম্পন্ন</span>':'')+'<span class="d">'+esc(d.date)+'</span></div><h2>'+esc(d.title)+'</h2></div>')+
  (d.media||'')+(d.body?'<div class="art">'+d.body+'</div>':'')+
  (d.note?'<div class="blk"><div class="lab">নোট</div><p class="nt2">'+esc(d.note)+'</p></div>':'')+
  (d.memo?'<div class="blk"><div class="lab">নোটবুক</div><div class="memo">'+esc(d.memo)+'</div></div>':'')}
function pageHtml(ds,o){
  var single=ds.length===1,title=o.title||(single?ds[0].title:'আমার শিখন ভল্ট'),cats=[],kinds={},n=ds.length;
  ds.forEach(function(d){if(cats.indexOf(d.cat)<0)cats.push(d.cat);kinds[d.kind]=(kinds[d.kind]||0)+1});
  if(!o.title&&!single)title=(cats.length===1&&cats[0]!=='সাধারণ')?cats[0]+' সংগ্রহ':'শেখার সংগ্রহ';
  var by=o.by?'<p>শেয়ার করেছেন <b>'+esc(o.by)+'</b></p>':'',date=new Date().toLocaleDateString('bn-BD',{year:'numeric',month:'long',day:'numeric'});
  var h='<!doctype html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>'+esc(title)+'</title><link rel="icon" href="'+LOGO+'"><meta name="description" content="শিখন ভল্ট থেকে শেয়ার করা — '+esc(title)+'"><style>'+CSS+'</style></head><body'+(PHB?' data-pb="'+esc(PHB)+'"':'')+(single?' class="one"':'')+'>';
  var BK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5C10.2 5 7.6 4.5 4 4.5v13c3.6 0 6.2.5 8 2 1.8-1.5 4.4-2 8-2v-13c-3.6 0-6.2.5-8 2z"/><path d="M12 6.5v13"/></svg>',
      by2=o.by?'<p class="by">শেয়ার করেছেন <b>'+esc(o.by)+'</b></p>':'';
  h+='<header class="hero"><div class="wrap"><span class="brand"><img class="lg" src="'+LOGO+'" alt="">শিখন ভল্ট</span><h1>'+esc(title)+'</h1>';
  if(single){var s0=ds[0];h+='<div class="stats"><span>'+esc(s0.cat)+'</span><span>'+esc(s0.label)+'</span>'+(s0.done?'<span class="ok">✓ সম্পন্ন</span>':'')+'<span>'+esc(s0.date)+'</span></div>'+by2}
  else h+='<div class="stats"><span>'+bn(n)+' টি আইটেম</span><span>'+bn(cats.length)+' টি বিভাগ</span><span>'+esc(date)+'</span></div>'+by2;
  h+='</div></header><main class="wrap">';
  if(single){h+='<div class="single" id="one" data-d="d-'+esc(ds[0].id)+'"></div>'}
  else{
    h+='<div class="bar"><input id="q" type="search" placeholder="খুঁজুন — শিরোনাম, নোট, বিভাগ…" aria-label="খুঁজুন">';
    if(cats.length>1)h+='<div class="chips" role="group" aria-label="বিভাগ"><button class="chip on" data-cat-chip="সব">সব<em>'+bn(n)+'</em></button>'+cats.map(function(c){return '<button class="chip" data-cat-chip="'+esc(c)+'">'+esc(c)+'<em>'+bn(ds.filter(function(d){return d.cat===c}).length)+'</em></button>'}).join('')+'</div>';
    var ks=Object.keys(kinds);if(ks.length>1)h+='<div class="chips" role="group" aria-label="ধরন"><button class="chip on" data-kind-chip="all">সব ধরন</button>'+ks.map(function(k){return '<button class="chip" data-kind-chip="'+k+'">'+(KI[k]||'')+' '+(KN[k]||k)+'<em>'+bn(kinds[k])+'</em></button>'}).join('')+'</div>';
    h+='</div><div class="grid">';
    ds.forEach(function(d){var cv=d.cover==='@body'?'':(d.cover?(/^data:/.test(d.cover)?'<img src="'+d.cover+'" alt="">':'<img data-src="'+esc(d.cover)+'" alt="" loading="lazy" referrerpolicy="no-referrer">'):'');
      var play=(d.kind==='video'||d.kind==='audio')?'<span class="pl">▶</span>':'';
      h+='<article class="card" tabindex="0" role="button" data-d="d-'+esc(d.id)+'" data-cat="'+esc(d.cat)+'" data-kind="'+d.kind+'" data-s="'+esc((d.title+' '+d.cat+' '+(d.note||'')+' '+(d.excerpt||'')+' '+(d.memo||'')).toLowerCase())+'">'+
        '<div class="cv"'+(d.cover==='@body'?' data-from="d-'+esc(d.id)+'"':'')+'>'+cv+(cv||d.cover==='@body'?'':(KI[d.kind]||'📎'))+play+'</div>'+
        '<div class="cb2"><div class="mt2"><span>'+esc(d.cat)+'</span><span>'+esc(d.label)+'</span>'+(d.done?'<span class="ok">✓</span>':'')+'<span class="d">'+esc(d.date)+'</span></div><h3>'+esc(d.title)+'</h3>'+(d.excerpt?'<p class="ex">'+esc(d.excerpt)+'</p>':'')+'</div></article>'});
    h+='<div class="empty" id="emp" hidden>কিছু পাওয়া যায়নি — অন্য শব্দে খুঁজুন।</div></div>'}
  h+='<footer class="foot"><img class="lg2" src="'+LOGO+'" alt=""><span class="cr">Designed &amp; Developed by <b>Abhi</b></span><span class="ver">শিখন ভল্ট · আপনার শেখার ব্যক্তিগত লাইব্রেরি</span><span class="fn">কোনো অ্যাপ বা লগইন ছাড়াই দেখা যায়</span></footer></main>';
  h+='<div class="tools"><button id="th" aria-label="থিম বদলান" title="থিম">◐</button><button id="pr" aria-label="ছাপুন বা PDF করুন" title="ছাপুন / PDF">⎙</button></div><div class="ov" id="ov" hidden><div class="pn" id="pn" role="dialog" aria-modal="true"></div></div>';
  ds.forEach(function(d){h+='<template id="d-'+esc(d.id)+'">'+detail(d,single&&title===d.title)+'</template>'});
  var X='',sf=function(t){return String(t).replace(/<\/script/gi,'<\\/script')};
  if(o&&o.pjL&&o.pjW)X='<script type="text/plain" id="pj-lib">'+sf(o.pjL)+'<\/script><script type="text/plain" id="pj-wk">'+sf(o.pjW)+'<\/script>';
  return h+X+'<script>'+JS+'<\/script><script>('+VIEWER.toString()+')()<\/script></body></html>'}

async function build(list,o,onp){var bud={left:o.inline===false?0:LIMIT},out=[];
  for(var k=0;k<list.length;k++){if(onp)onp(k,list.length);out.push(await pack(list[k],o,bud))}
  if(out.some(function(d){return d.pdf})){o=Object.assign({},o);
    try{var ra=await fetch('assets/pdfjs/pdf.min.js'),rb=await fetch('assets/pdfjs/pdf.worker.min.js');if(ra.ok&&rb.ok){o.pjL=await ra.text();o.pjW=await rb.text()}}catch(e){}}
  return pageHtml(out,o)}

/* ───────── পাঠানো ───────── */
function safeName(s){return String(s||'shikhon').replace(/[\\\/:*?"<>|\s]+/g,'_').slice(0,40)||'shikhon'}

/* ── শেয়ার/সেভ: সব পরিবেশে (অ্যান্ড্রয়েড অ্যাপ, ব্রাউজার, স্যান্ডবক্স) কাজ করার ধাপে ধাপে বিকল্প ── */
async function saveFile(data,name,type){
  try{var C=window.claude&&window.claude.use?await window.claude.use('downloads'):null;
    if(C&&C.save){await C.save({filename:name,data:new Blob([data],{type:type})});return}}catch(e){if(e&&e.code==='declined')return}
  var u=URL.createObjectURL(new Blob([data],{type:type})),a=document.createElement('a');a.href=u;a.download=name;a.rel='noopener';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},5000)}
function copyText(t){
  if(navigator.clipboard&&navigator.clipboard.writeText){return navigator.clipboard.writeText(t).then(function(){return true},function(){return legacyCopy(t)})}
  return Promise.resolve(legacyCopy(t))}
function legacyCopy(t){try{var x=document.createElement('textarea');x.value=t;x.setAttribute('readonly','');x.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(x);x.select();x.setSelectionRange(0,t.length);var ok=document.execCommand('copy');x.remove();return !!ok}catch(e){return false}}
function manualCopy(t,url){
  var old=document.getElementById('shkSheet');if(old)old.remove();
  var enc=encodeURIComponent,u=url||'',tt=enc(t),
  L=[['WhatsApp','https://wa.me/?text='+tt,'#25D366'],['Telegram','https://t.me/share/url?url='+enc(u||' ')+'&text='+tt,'#2AABEE'],['ইমেইল','mailto:?subject='+enc(t.split('\n')[0].slice(0,80))+'&body='+tt,'#8a6a2f']];
  var b=document.createElement('div');b.id='shkSheet';b.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center';
  var h='<div role="dialog" aria-label="শেয়ার করুন" style="background:var(--card,#fff);color:var(--ink,#222);border-radius:24px 24px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom,0px));width:100%;max-width:520px;box-shadow:0 -20px 60px rgba(0,0,0,.35)"><div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px"><b style="font-size:18px;font-family:var(--fd,inherit)">শেয়ার করুন</b><button type="button" data-a="cl" aria-label="বন্ধ" style="width:34px;height:34px;border-radius:50%;border:1px solid var(--line,#ddd);background:transparent;color:inherit;font-size:14px">✕</button></div>'
   +'<textarea readonly style="width:100%;height:96px;border-radius:14px;padding:10px 12px;font:inherit;font-size:14px;box-sizing:border-box;background:var(--field,#f6f6f6);color:inherit;border:1px solid var(--line,#ddd);resize:none"></textarea>'
   +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin-top:12px"><button type="button" data-a="cp" style="padding:12px;border-radius:14px;border:0;background:var(--pri,#d7aa67);color:var(--pri-ink,#1a1206);font:inherit;font-weight:700">📋 কপি করুন</button>';
  L.forEach(function(x,i){h+='<button type="button" data-a="go" data-i="'+i+'" style="padding:12px;border-radius:14px;border:1px solid var(--line,#ddd);background:transparent;color:inherit;font:inherit;font-weight:600"><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:'+x[2]+';margin-right:7px"></span>'+x[0]+'</button>'});
  b.innerHTML=h+'</div></div>';
  var ta=b.querySelector('textarea');ta.value=t;document.body.appendChild(b);
  b.onclick=function(e){var el=e.target.closest?e.target.closest('[data-a]'):null,a=el&&el.getAttribute('data-a');
    if(e.target===b||a==='cl'){b.remove();return}
    if(a==='cp'){copyText(t).then(function(ok){if(ok){toast('✓ কপি হয়েছে');b.remove()}else{ta.focus();ta.select();toast('লেখাটি চেপে ধরে কপি করুন')}});return}
    if(a==='go'){var w=window.open(L[+el.getAttribute('data-i')][1],'_blank','noopener');if(!w){copyText(t);toast('✓ কপি হয়েছে — অ্যাপে গিয়ে পেস্ট করুন')}}}}
function shareText(title,t,url){
  var P=window.Capacitor&&window.Capacitor.Plugins;
  var fallback=function(){manualCopy(t,url)};
  if(P&&P.Share){P.Share.share({title:title,text:t,dialogTitle:'শেয়ার করুন'}).catch(function(e){if(!/cancel|abort/i.test(String(e&&(e.name||e.message||e))))fallback()});return}
  if(navigator.share){var sd={title:title,text:t};if(url)sd.url=url;navigator.share(sd).catch(function(e){if(e&&e.name==='AbortError')return;fallback()});return}
  fallback()}
function deliver(html,name,title){var P=window.Capacitor&&window.Capacitor.Plugins;
  if(P&&P.Filesystem&&P.Share)return P.Filesystem.writeFile({path:'share/'+name,data:html,directory:'CACHE',encoding:'utf8',recursive:true}).then(function(w){return P.Share.share({title:title,url:w.uri,dialogTitle:'ওয়েবপেজটি শেয়ার করুন'})});
  return saveFile(html,name,'text/html')}
function plainText(list,o){var S=SK();return list.map(function(i){var r=S.res(i),t=S.ttl(i),s=[t];
  if(i.url)s.push(i.url);if(i.note)s.push(i.note);if(i.art&&i.body)s.push(String(i.body).replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/```chart[\s\S]*?```/g,'[চার্ট]').replace(/\{\{=?#[0-9a-fA-F]{3,8}\|([^{}]*)\}\}/g,'$1'));
  if(o.memo&&i.memo)s.push('নোটবুক:\n'+i.memo);return s.join('\n')}).join('\n\n— — —\n\n')}

/* ───────── শিট (UI) ───────── */
function sheet(){var s=$('shs');if(s)return s;s=document.createElement('div');s.id='shs';s.className='rcs';s.hidden=true;
  s.innerHTML='<div class="rcbk" data-sh="x"></div><div class="rcp" role="dialog" aria-modal="true" aria-labelledby="shT"><div class="rcg"></div><div class="rch"><b id="shT">শেয়ার করুন</b><button type="button" class="rcx" data-sh="x" aria-label="বন্ধ করুন">✕</button></div><div class="rcb" id="shB"></div><div class="rcf" id="shF"></div></div>';
  document.body.appendChild(s);s.addEventListener('click',onClick);s.addEventListener('input',onInput);return s}
function close(pop){var s=$('shs');if(!s||s.hidden)return;s.hidden=true;$('shB').innerHTML='';
  if(!pop&&history.state&&history.state.sh){swallow=1;try{history.back()}catch(e){swallow=0}}CTX=null}
function back(){var s=$('shs');if(swallow){swallow=0;return true}if(s&&!s.hidden){close(true);return true}return false}
function esc2(){var pv=$('shPv');if(pv&&!pv.hidden){pv.querySelector('button').click();return true}var s=$('shs');if(s&&!s.hidden){close();return true}return false}
function pool(){return SK().items()}
function open(opt){opt=opt||{};var S=SK(),all=pool();if(!all.length){toast('শেয়ার করার মতো কিছু নেই');return}
  var sel={};if(opt.ids)opt.ids.forEach(function(id){sel[id]=1});else all.forEach(function(i){sel[i.id]=1});
  var nm='';try{nm=localStorage.getItem('shikhon-share-name')||''}catch(e){}
  CTX={sel:sel,q:'',memo:false,inline:true,by:nm,title:'',single:!!opt.ids&&opt.ids.length===1,busy:false};
  var s=sheet();s.hidden=false;try{history.pushState({sh:1},'')}catch(e){}paint()}
function chosen(){return pool().filter(function(i){return CTX.sel[i.id]})}
function paint(){var all=pool(),c=CTX,S=SK(),n=chosen().length,B=$('shB');
  var cats=[];all.forEach(function(i){var k=i.cat||'সাধারণ';if(cats.indexOf(k)<0)cats.push(k)});
  var h='<div class="shs-why"><b>🌐 যে কাউকে পাঠান — অ্যাপ লাগবে না</b><span>একটি সুন্দর ওয়েবপেজ ফাইল তৈরি হবে। WhatsApp, Messenger, ইমেইল বা যেকোনো মাধ্যমে পাঠান; যিনি পাবেন তিনি ব্রাউজারে খুললেই ছবি, ভিডিও, টেবিল, চার্ট সহ সব দেখতে পাবেন।</span></div>';
  h+='<label class="rcl">পেজের শিরোনাম<input id="shTi" placeholder="'+esc(c.single?S.ttl(chosen()[0]||all[0]):'ফাঁকা রাখলে নিজে থেকে নাম বসবে')+'" value="'+esc(c.title)+'"></label>';
  h+='<label class="rcl">আপনার নাম (ঐচ্ছিক)<input id="shBy" placeholder="পেজে \'শেয়ার করেছেন…\' হিসেবে দেখাবে" value="'+esc(c.by)+'"></label>';
  if(!c.single||!c.fixed){
    h+='<div class="shs-hd"><b>কী কী পাঠাবেন <em id="shN">'+bn(n)+'/'+bn(all.length)+'</em></b><span><button type="button" class="shs-lk" data-sh="all">সব</button><button type="button" class="shs-lk" data-sh="none">কিছুই না</button></span></div>';
    if(cats.length>1)h+='<div class="rcty">'+cats.map(function(k){return '<button type="button" class="rcc" data-sh="cat" data-v="'+esc(k)+'">'+esc(k)+'</button>'}).join('')+'</div>';
    h+='<input id="shQ" class="shs-q" type="search" placeholder="তালিকায় খুঁজুন…" value="'+esc(c.q)+'"><div class="shs-ls" id="shL">'+list()+'</div>'}
  h+='<div class="shs-op"><label class="shs-tg"><input type="checkbox" id="shMe"'+(c.memo?' checked':'')+'><span><b>আমার নোটবুকও দিন</b><small>প্রতিটি আইটেমের ভেতরের ব্যক্তিগত নোটবুক</small></span></label>'+
    '<label class="shs-tg"><input type="checkbox" id="shIn"'+(c.inline?' checked':'')+'><span><b>ছবি ও ছোট ফাইল পেজের ভেতরেই দিন</b><small>নেট ছাড়াও দেখা যাবে; ফাইল বড় হবে</small></span></label></div>';
  B.innerHTML=h;
  $('shF').innerHTML='<button type="button" class="rcpri" data-sh="go"'+(n?'':' disabled')+'>🌐 ওয়েবপেজ বানিয়ে শেয়ার করুন'+(n?' ('+bn(n)+' টি)':'')+'</button><div class="shs-two"><button type="button" class="rcsec shs-sec" data-sh="pv"'+(n?'':' disabled')+'>👁 আগে দেখে নিন</button><button type="button" class="rcsec shs-sec" data-sh="txt"'+(n?'':' disabled')+'>শুধু লেখা পাঠান</button></div>'}
function list(){var q=(CTX.q||'').toLowerCase(),S=SK(),h='';
  pool().forEach(function(i){var t=S.ttl(i),s=(t+' '+(i.cat||'')+' '+(i.note||'')).toLowerCase();if(q&&s.indexOf(q)<0)return;
    h+='<label class="shs-it"><input type="checkbox" data-id="'+esc(i.id)+'"'+(CTX.sel[i.id]?' checked':'')+'><span class="k">'+esc(S.lbl(S.res(i)))+'</span><span class="t">'+esc(t)+'</span></label>'});
  return h||'<div class="shs-em">কিছু পাওয়া যায়নি</div>'}
function counts(){var n=chosen().length,e=$('shN');if(e)e.textContent=bn(n)+'/'+bn(pool().length);var g=document.querySelector('[data-sh="go"]'),t=document.querySelector('[data-sh="txt"]'),pv=document.querySelector('[data-sh="pv"]');if(pv)pv.disabled=!n;
  if(g){g.disabled=!n;g.textContent='🌐 ওয়েবপেজ বানিয়ে শেয়ার করুন'+(n?' ('+bn(n)+' টি)':'')}if(t)t.disabled=!n}
function onInput(e){var t=e.target,c=CTX;if(!c)return;
  if(t.id==='shTi')c.title=t.value;else if(t.id==='shBy')c.by=t.value;
  else if(t.id==='shQ'){c.q=t.value;$('shL').innerHTML=list()}
  else if(t.id==='shMe')c.memo=t.checked;else if(t.id==='shIn')c.inline=t.checked;
  else if(t.dataset&&t.dataset.id){if(t.checked)c.sel[t.dataset.id]=1;else delete c.sel[t.dataset.id];counts()}}
function opts(){var c=CTX;try{localStorage.setItem('shikhon-share-name',c.by||'')}catch(e){}return{title:(c.title||'').trim(),by:(c.by||'').trim(),memo:c.memo,inline:c.inline}}
async function go(){var c=CTX;if(c.busy)return;var L=chosen();if(!L.length)return;c.busy=true;var b=document.querySelector('[data-sh="go"]'),o=opts();
  try{var html=await build(L,o,function(k,n){if(b)b.textContent='তৈরি হচ্ছে… '+bn(k+1)+'/'+bn(n)});
    var nm=safeName(o.title||(L.length===1?SK().ttl(L[0]):'shikhon-vault'))+'.html';
    await deliver(html,nm,o.title||'শিখন ভল্ট');toast('✓ ওয়েবপেজ তৈরি হয়েছে ('+bn((html.length/1048576).toFixed(1))+' MB)');close()}
  catch(e){if(!/cancel/i.test(String(e&&e.message||e)))toast('ওয়েবপেজ বানানো যায়নি — আইটেম কমিয়ে বা "ছবি ভেতরে দিন" বন্ধ করে দেখুন')}
  if(CTX){CTX.busy=false;if(b)counts()}}
async function preview(){var c=CTX;if(c.busy)return;var L=chosen();if(!L.length)return;c.busy=true;var b=document.querySelector('[data-sh="pv"]'),o=opts();
  try{if(b)b.textContent='তৈরি হচ্ছে…';var html=await build(L,o);var v=$('shPv');
    if(!v){v=document.createElement('div');v.id='shPv';v.className='shs-pv';v.innerHTML='<div class="shs-pb"><b>যিনি পাবেন তিনি এভাবে দেখবেন</b><button type="button" aria-label="বন্ধ করুন">✕</button></div><iframe title="প্রিভিউ" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"></iframe>';document.body.appendChild(v);
      v.querySelector('button').onclick=function(){v.hidden=true;v.querySelector('iframe').srcdoc=''}}
    v.querySelector('iframe').srcdoc=html;v.hidden=false}
  catch(e){toast('প্রিভিউ বানানো যায়নি')}
  if(CTX){CTX.busy=false;if(b)b.textContent='👁 আগে দেখে নিন'}}
function sendText(){var L=chosen();if(!L.length)return;var o=opts(),t=plainText(L,o),P=window.Capacitor&&window.Capacitor.Plugins;
  if(P&&P.Share){P.Share.share({title:o.title||'শিখন ভল্ট',text:t,dialogTitle:'শেয়ার করুন'}).catch(function(){});return}
  shareText(o.title||'শিখন ভল্ট',t)}
function onClick(e){var t=e.target.closest('[data-sh]');if(!t||!CTX)return;var a=t.dataset.sh,c=CTX;
  if(a==='x'){close();return}if(a==='go'){go();return}if(a==='pv'){preview();return}if(a==='txt'){sendText();return}
  if(a==='all'){pool().forEach(function(i){c.sel[i.id]=1});paint();return}
  if(a==='none'){c.sel={};paint();return}
  if(a==='cat'){var k=t.dataset.v,ids=pool().filter(function(i){return(i.cat||'সাধারণ')===k});c.sel={};ids.forEach(function(i){c.sel[i.id]=1});paint()}}

document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-sp]');if(b){e.preventDefault();e.stopPropagation();open({ids:[b.getAttribute('data-sp')]});return}
  if(e.target.closest&&e.target.closest('#shAll')){e.preventDefault();open({})}},true);

window.ShikhonShare={open:open,back:back,esc:esc2,build:build,kit:{text:shareText,save:saveFile,copy:copyText}};
})();
