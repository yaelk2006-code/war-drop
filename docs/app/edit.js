/* war-drop edit mode: select anything on any screen, drag, resize, rotate, retype, recolour, layer, delete, add text / boxes.
   Edits are kept in this browser (wardrop.edits2). To make them permanent for everyone, paste the "העתקה" text into BAKED. */
(function(){
'use strict';
var BAKED={};
var KEY='wardrop.edits2',OLD='wardrop.edits',$=function(i){return document.getElementById(i)};
function parse(s){try{return JSON.parse(s)||{}}catch(e){return {}}}
function read(k){try{return parse(localStorage.getItem(k)||'{}')}catch(e){return {}}}
var D=read(KEY),legacy=read(OLD);
if(!D.e)D={e:JSON.parse(JSON.stringify(BAKED.e||{})),b:JSON.parse(JSON.stringify(BAKED.b||[]))};
if(!D.b)D.b=[];
var on=false,live=false,cur=null,curK=null,drag=null,hist=[],hi=-1,hk='',ht=0,typing=false;
var UI='#edbtn,#edbar2,#edpan,#edline,#edhan',FREE='.gh,.photoav,.av3d';

/* ---------- which element is it: a key that survives re-rendering ---------- */
function screen(){var n=document.querySelector('#nav [aria-current="page"]'),nav=$('nav');if(!n||!nav||nav.hidden)return 'onb';return n.getAttribute('data-v')||'home'}
function seg(el){
  if(el.id&&el.id!=='photoav')return '#'+el.id;
  var c=(typeof el.className==='string'&&el.className.trim().split(/\s+/)[0])||'',a=el.getAttribute('data-a')||'',v=el.getAttribute('data-v')||'';
  return el.tagName.toLowerCase()+(/^(ed|on$)/.test(c)?'':'.'+c)+(a?'@'+a+(v?'='+v:''):'');
}
function segI(el){var s=seg(el);if(s.charAt(0)==='#')return s;var i=0,p=el;while((p=p.previousElementSibling))if(!p.classList.contains('edbox')&&seg(p)===s)i++;return s+(i?'~'+i:'')}
function keyOf(el){
  if(el._b)return 'box';
  var p=[],n=el;
  while(n&&n!==document.body){var s=segI(n);p.unshift(s);if(s.charAt(0)==='#')break;n=n.parentElement}
  var glob=el.closest('#nav');
  return (glob?'*':screen())+'|'+p.join('>');
}
function find(k){
  var i=k.indexOf('|'),sc=k.slice(0,i);if(sc!=='*'&&sc!==screen())return null;
  var ps=k.slice(i+1).split('>'),n=document.body;
  for(var j=0;j<ps.length;j++){
    if(ps[j].charAt(0)==='#'){n=$(ps[j].slice(1));if(!n)return null;continue}
    var hit=null;for(var c=n.firstElementChild;c;c=c.nextElementSibling)if(!c.classList.contains('edbox')&&segI(c)===ps[j]){hit=c;break}
    if(!hit)return null;n=hit;
  }
  return n;
}
function leaf(el){if(!el||el.children.length||el._b)return false;return !!(el.textContent||'').trim()&&!/^(CANVAS|SCRIPT|STYLE|INPUT|SVG)$/i.test(el.tagName)}
/* a button that holds an icon and words: its words are still editable */
function textNode(el){var t=null;for(var n=el.firstChild;n;n=n.nextSibling)if(n.nodeType===3&&n.nodeValue.trim()){if(t)return null;t=n}return t}

/* ---------- painting ---------- */
function setp(el,p,v){
  el.__w=el.__w||{};if(!(p in el.__w))el.__w[p]=[el.style.getPropertyValue(p),el.style.getPropertyPriority(p)];
  if(el.style.getPropertyValue(p)!==String(v)||el.style.getPropertyPriority(p)!=='important')el.style.setProperty(p,v,'important');
}
function wipe(el){var w=el.__w;if(w)Object.keys(w).forEach(function(p){if(w[p][0])el.style.setProperty(p,w[p][0],w[p][1]);else el.style.removeProperty(p)});el.__w=null}
function props(d){
  var o={};
  if(d.x||d.y)o.translate=(d.x||0)+'px '+(d.y||0)+'px';
  if(d.s&&d.s!==100)o.scale=String(d.s/100);
  if(d.rot)o.rotate=d.rot+'deg';
  if(d.w){o.width=d.w+'%';o['max-width']='none'}
  if(d.fs)o['font-size']=d.fs+'px';
  if(d.fw)o['font-weight']=String(d.fw);
  if(d.ls!=null)o['letter-spacing']=d.ls+'px';
  if(d.col){o.color=d.col;o.stroke=d.col}
  if(d.bg)o.background=d.bg==='none'?'none':d.bg;
  if(d.o!=null&&d.o<100)o.opacity=String(d.o/100);
  if(d.zi!=null)o['z-index']=String(d.zi);
  if(d.nof){o.border='0';o['box-shadow']='none'}
  if(d.del){if(on)o.opacity='.22';else o.display='none'}
  return o;
}
function paint(el,k){
  if(el._b)return paintBox(el);
  var d=D.e[k]||{},o=props(d),had=el.__p||{};
  if(el.matches(FREE)){ /* the avatar is moved by the app itself: use rules, not inline styles */
    el.setAttribute('data-edk',k);rules();return}
  if(Object.keys(had).some(function(p){return !(p in o)}))wipe(el);
  var cs=getComputedStyle(el);
  if((o.translate||o.scale||o.rotate||o.width)&&cs.display==='inline')o.display='inline-block';
  if(o['z-index']&&cs.position==='static')o.position='relative';
  Object.keys(o).forEach(function(p){setp(el,p,o[p])});el.__p=o;
  var ts=d.t!=null?d.t:null,tn=leaf(el)?el.firstChild:textNode(el);
  if(document.activeElement===$('edtx')&&el===cur)return;
  if(ts!==null&&tn&&tn.nodeType===3&&!el.isContentEditable){
    var now=tn.nodeValue.trim();if(now!==ts&&(d.t0==null||now===d.t0))tn.nodeValue=ts;   /* text the app has changed itself (weather, date) is left alone */
  }
}
var sheet=document.createElement('style');
function rules(){
  var css='';document.querySelectorAll('[data-edk]').forEach(function(el,i){
    var d=D.e[el.getAttribute('data-edk')];if(!d)return;var o=props(d),b='';el.setAttribute('data-edn',i);
    Object.keys(o).forEach(function(p){b+=p+':'+o[p]+(/^(translate|scale|rotate)$/.test(p)?'':'!important')+';'});
    css+='html body [data-edn="'+i+'"]{'+b+'}';
    if(el.matches('.photoav'))css+='html body .stagebox>:is(#wdnew,#wd3d,.av3d){'+b.replace(/(!important)?;/g,'!important;')+'}';
  });if(sheet.textContent!==css)sheet.textContent=css;
}
function host(){return document.querySelector('.phone')}
function paintBox(el){
  var b=el._b,s=el.style;s.cssText='position:absolute;left:'+b.x+'px;top:'+b.y+'px;width:'+b.w+'px;z-index:'+(b.zi!=null?b.zi:9)+';opacity:'+(b.o/100)+';rotate:'+(b.rot||0)+'deg;box-sizing:border-box;margin:0;';
  if(b.t==='text'){s.cssText+='font-size:'+b.fs+'px;color:'+b.col+';line-height:1.25;white-space:pre-wrap;'+(b.fw?'font-weight:'+b.fw+';':'')+(b.ls!=null?'letter-spacing:'+b.ls+'px;':'')+(b.bg?'background:'+b.bg+';':'');if(!el.isContentEditable&&el.textContent!==b.txt)el.textContent=b.txt}
  else s.cssText+='height:'+b.h+'px;border-radius:'+(b.r?'999px':'0')+';'+(b.bd?'border:1px solid '+b.col+';background:none;':'background:'+b.col+';');
  s.pointerEvents=on?'auto':'none';
}
function boxes(){
  var h=host();if(!h)return;var sc=screen(),els=[].slice.call(h.querySelectorAll('.edbox'));
  els.forEach(function(e){if(D.b.indexOf(e._b)<0||e._b.sc!==sc)e.remove()});
  D.b.forEach(function(b){if(b.sc!==sc)return;var e=els.filter(function(x){return x._b===b&&x.isConnected})[0];if(!e){e=document.createElement('div');e.className='edbox';e._b=b;h.appendChild(e)}paintBox(e)});
}
/* edits made with the previous version of the edit button are carried over */
function carry(){
  var ks=Object.keys(legacy);if(!ks.length)return;var done=false;
  ks.forEach(function(k){
    var el=null,v=legacy[k];
    if(k.charAt(0)==='p'){try{el=document.querySelector(k.slice(2).replace(/^body>/,'body>'))}catch(x){}}
    else [].some.call(document.querySelectorAll('.phone *'),function(e){if(k.charAt(0)==='t'?(leaf(e)&&e.textContent.trim()===k.slice(2)):(e.tagName==='IMG'&&(e.getAttribute('src')||'').slice(-40)===k.slice(2))){el=e;return true}});
    if(!el||el.closest(UI))return;
    var nk=keyOf(el);if(!D.e[nk]){var d={};if(v.dx)d.x=v.dx;if(v.dy)d.y=v.dy;if(v.sc)d.s=Math.round(v.sc*100);if(v.fs)d.fs=v.fs;if(v.col)d.col=v.col;if(v.bg)d.bg=v.bg;if(v.hide)d.del=1;if(v.t!=null){d.t=v.t;d.t0=el.textContent.trim()}D.e[nk]=d}
    delete legacy[k];done=true;
  });
  if(done){store();try{localStorage.setItem(OLD,JSON.stringify(legacy))}catch(e){}}
}
function apply(){
  carry();
  Object.keys(D.e).forEach(function(k){var el=find(k);if(el)paint(el,k)});
  boxes();
  if(on&&curK&&cur&&!cur.isConnected&&curK!=='box'){var n=find(curK);if(n){cur=n;n.classList.add('edsel')}else pick(null)}
}
var wait=0;function run(){if(!wait)return;wait=0;apply()}
function later(){if(wait)return;wait=1;requestAnimationFrame(run);setTimeout(run,60)}
new MutationObserver(function(ms){
  if(typing||ms.every(function(m){return m.target.closest&&m.target.closest(UI+',.edbox')}))return;later();
}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','aria-current']});

/* ---------- saving and history ---------- */
function store(){try{localStorage.setItem(KEY,JSON.stringify(D));return true}catch(e){return false}}
function snap(kind){
  var s=JSON.stringify(D);if(hist[hi]===s)return;var t=Date.now(),same=kind&&kind===hk&&t-ht<700&&hi===hist.length-1&&hi>0;hk=kind||'';ht=t;
  hist=hist.slice(0,hi+1);if(same)hist[hi]=s;else{hist.push(s);hi=hist.length-1}if(hist.length>100){hist.shift();hi--}
}
function save(kind){if(!store())say('אין מקום לשמור בדפדפן');snap(kind);sync()}
function go(n){
  if(n<0||n>=hist.length)return;stopText();var k=curK;pick(null);
  var old=Object.keys(D.e).map(function(q){return [q,find(q)]});hi=n;D=JSON.parse(hist[n]);
  old.forEach(function(a){if(a[1])revert(a[1],a[0])});store();apply();if(k&&k!=='box'){var e=find(k);if(e)pick(e)}sync();
}
function revert(el,k){var d=D.e[k]||{};wipe(el);el.__p=null;var tn=leaf(el)?el.firstChild:textNode(el);if(tn&&el.__t0!=null&&d.t==null){tn.nodeValue=el.__t0}else if(tn&&d.t!=null)tn.nodeValue=d.t;if(el.matches(FREE))rules()}

/* ---------- panel ---------- */
var css=document.createElement('style');css.textContent=
'#edbtn{position:fixed;bottom:3px;left:8px;z-index:99990;min-height:30px;padding:0 10px;border:1px solid #111;background:#fff;color:#111;font:500 13px "Narkiss Text",sans-serif;border-radius:0;cursor:pointer}'+
'body.edon #edbtn{display:none}body.edon .phone *{cursor:pointer}body.edon:not(.edlive) .phone :is(p,span,div,img,button){pointer-events:auto!important}body.edon:not(.edlive) .phone{touch-action:none;user-select:none;-webkit-user-select:none}'+
'body.edon .edsel{outline:2px dashed #e0245e!important;outline-offset:2px}body.edon [contenteditable]{user-select:text!important;-webkit-user-select:text!important;cursor:text!important;outline:2px solid #e0245e!important}'+
'#edbar2,#edpan{position:fixed;left:0;right:0;z-index:999990;direction:rtl;font:400 14px/1.3 "Narkiss Text",sans-serif;letter-spacing:0;color:#111;display:none;box-sizing:border-box}'+
'#edbar2{top:0;background:#111;color:#fff;padding:5px 10px 7px;gap:5px;flex-direction:column}#edbar2 .ebs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}#edbar2 .ebs button{flex:none}#edbar2.low{top:auto;bottom:0}body.edon #edbar2{display:flex}#edname{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'#edpan{bottom:0;background:#fff;border-top:1px solid #111;padding:10px 12px;max-height:34vh;overflow:auto}body.edon.edhas #edpan{display:block}'+
'#edbar2 button,#edpan button{font:inherit;letter-spacing:0;min-height:34px;padding:0 10px;border:1px solid currentColor;background:transparent;color:inherit;border-radius:0;cursor:pointer}#edbar2 button:disabled{opacity:.35}#edbar2 button.on{background:#fff;color:#111}#edbar2 [data-e=done]{font-weight:700;background:#fff;color:#111}'+
'#edpan .er{display:flex;align-items:center;gap:8px;margin-bottom:8px}#edpan .er[hidden],#edpan button[hidden]{display:none}#edpan .er>span{flex:0 0 74px}#edpan .er output{flex:0 0 48px;direction:ltr;text-align:left}#edpan input[type=range]{flex:1;min-width:0;height:28px;accent-color:#111}#edpan textarea{flex:1;font:inherit;color:#111;background:#fff;border:1px solid #999;padding:6px 8px;border-radius:0;resize:vertical;min-height:36px}#edpan input[type=color]{width:46px;height:34px;padding:2px;border:1px solid #111;background:#fff}#edpan .eb{display:flex;flex-wrap:wrap;gap:6px}'+
'@media(max-width:899px){#edbtn{left:6px;bottom:6px;width:34px;height:34px;padding:0;font-size:16px}#edbtn span{display:none}}'+
'#edhan{position:fixed;z-index:999970;width:44px;height:44px;margin:-22px 0 0 -22px;display:none;cursor:nesw-resize;touch-action:none}#edhan::after{content:"";position:absolute;inset:13px;border-radius:50%;background:#fff;border:2px solid #e0245e;box-sizing:border-box}'+
'#edline{position:fixed;z-index:999980;background:#e0245e;display:none}'+
'@media(min-width:900px){#edbtn{left:12px;top:12px;bottom:auto;font-size:15px;min-height:38px;padding:0 14px}#edbar2,#edbar2.low{left:12px;right:auto;top:12px;bottom:auto;width:330px}#edbar2 .ebs{flex-wrap:wrap}#edbar2 [data-e=dock]{display:none}#edpan{left:12px;right:auto;bottom:auto;width:330px;border:1px solid #111}}';
document.head.appendChild(css);document.head.appendChild(sheet);
function mk(t,id,h){var e=document.createElement(t);e.id=id;if(h)e.innerHTML=h;document.body.appendChild(e);return e}
var btn=mk('button','edbtn','✎<span> עריכה</span>');btn.type='button';btn.setAttribute('aria-label','עריכה');
var R=[['s','גודל',20,400,'%'],['fs','גודל טקסט',6,160,'px'],['w','רוחב',10,100,'%'],['bw','רוחב',10,1200,'px'],['bh','גובה',2,1200,'px'],['o','אטימות',3,100,'%'],['rot','סיבוב',-180,180,'°'],['fw','עובי טקסט',300,700,''],['ls','ריווח אותיות',-3,20,'px']];
var bar=mk('div','edbar2','<div id="edname"></div><div class="ebs"><button data-e="done">סיום</button><button data-e="undo">בטל</button><button data-e="redo">בצע שוב</button><button data-e="addt">+ טקסט</button><button data-e="addb">+ ריבוע</button><button data-e="live" title="לעבור בין מסכים בלי לצאת מהעריכה">מעבר מסך</button><button data-e="rest"></button><button data-e="copy">העתקה</button><button data-e="all">איפוס הכול</button><button data-e="dock">הזזת הסרגל</button></div>');
var pan=mk('div','edpan','<div class="er" data-r="t"><span>טקסט</span><textarea id="edtx" rows="1"></textarea></div>'+R.map(function(r){return '<div class="er" data-r="'+r[0]+'"><span>'+r[1]+'</span><input type="range" aria-label="'+r[1]+'" min="'+r[2]+'" max="'+r[3]+'" step="'+(r[0]==='fw'?100:r[0]==='ls'?.5:1)+'"><output></output></div>'}).join('')+
'<div class="er" data-r="c"><span>צבע</span><input type="color" id="edc" aria-label="צבע"><span style="flex:0 0 auto">רקע</span><input type="color" id="edg" aria-label="צבע רקע"><button data-e="nobg">בלי רקע</button></div>'+
'<div class="eb"><button data-e="up">בחירת המסגרת סביב</button><button data-e="under">מה שמתחת</button><button data-e="fwd">קדימה</button><button data-e="back">אחורה</button><button data-e="nof"></button><button data-e="round"></button><button data-e="del"></button><button data-e="reset">איפוס פריט</button></div>');
var line=mk('div','edline');
/* corner handle: drag it to make the selected thing larger or smaller; two fingers do the same */
var han=mk('div','edhan'),hs=null,pin={};
function follow(){
  if(!on){han.style.display='none';return}requestAnimationFrame(follow);
  if(!cur||!cur.isConnected||live||typing){han.style.display='none';return}
  var r=cur.getBoundingClientRect();if(!r.width){han.style.display='none';return}
  han.style.display='block';han.style.left=Math.max(14,Math.min(innerWidth-14,r.left))+'px';
  var lo=0,hi2=innerHeight; /* stay in the part of the screen the bars leave free */
  if(innerWidth<900)[bar,pan].forEach(function(n){var q=n.getBoundingClientRect();if(!q.height)return;if(q.top+q.height/2<innerHeight/2)lo=Math.max(lo,q.bottom);else hi2=Math.min(hi2,q.top)});
  han.style.top=Math.max(lo+16,Math.min(hi2-16,r.bottom))+'px';
}
function grab(){var d=peek(),r=cur.getBoundingClientRect();return {s:d.s||100,w:d.w,h:d.h,fs:d.fs,cx:r.left+r.width/2,cy:r.top+r.height/2}}
function size(g,k){
  var d=data();if(cur._b){k=Math.max(.05,k);d.w=Math.max(10,Math.round(g.w*k));if(d.t==='text')d.fs=Math.max(6,Math.round(g.fs*k));else d.h=Math.max(2,Math.round(g.h*k))}
  else d.s=Math.max(20,Math.min(400,Math.round(g.s*k)));paint(cur,curK);
}
han.addEventListener('pointerdown',function(e){if(!cur)return;e.preventDefault();hs=grab();hs.d=Math.max(40,Math.hypot(e.clientX-hs.cx,e.clientY-hs.cy));han.setPointerCapture(e.pointerId)});
han.addEventListener('pointermove',function(e){if(!hs||!cur)return;size(hs,Math.hypot(e.clientX-hs.cx,e.clientY-hs.cy)/hs.d)});
['pointerup','pointercancel'].forEach(function(n){han.addEventListener(n,function(){if(hs){hs=null;if(cur)save()}})});
function pinD(){var a=Object.keys(pin);return Math.max(12,Math.hypot(pin[a[0]][0]-pin[a[1]][0],pin[a[0]][1]-pin[a[1]][1]))}
function say(t){$('edname').textContent=t}
function peek(){return !cur?{}:cur._b||D.e[curK]||{}}
function data(){return cur._b||D.e[curK]||(D.e[curK]={})}
function hex(c){var m=/rgba?\((\d+), (\d+), (\d+)/.exec(c);return m?'#'+[1,2,3].map(function(i){return('0'+(+m[i]).toString(16)).slice(-2)}).join(''):'#111111'}
function words(){return !cur?null:cur._b?(cur._b.t==='text'?cur._b.txt:null):leaf(cur)?cur.textContent.trim():(textNode(cur)?textNode(cur).nodeValue.trim():null)}
function sync(){
  document.body.classList.toggle('edhas',on&&!!cur);
  bar.querySelector('[data-e=undo]').disabled=hi<=0;bar.querySelector('[data-e=redo]').disabled=hi>=hist.length-1;bar.querySelector('[data-e=live]').classList.toggle('on',live);
  var sc=screen(),n=Object.keys(D.e).filter(function(k){return D.e[k].del&&(k.indexOf(sc+'|')===0||k.charAt(0)==='*')}).length,rs=bar.querySelector('[data-e=rest]');rs.textContent='שחזור מחוקים ('+n+')';rs.style.display=n?'':'none';
  if(!cur){say(live?'לחיצות מפעילות עכשיו את האפליקציה. לחזרה לעריכה: "מעבר מסך"':'לחצי על כל דבר כדי לבחור · גררי כדי להזיז · העיגול בפינה מגדיל ומקטין · לחיצה כפולה לשינוי טקסט');return}
  var d=peek(),b=cur._b,cs=getComputedStyle(cur),w=words(),isT=w!=null;
  say('נבחר: '+(b?(b.t==='text'?'טקסט שהוספת':'ריבוע שהוספת'):isT?w.slice(0,40):cur.matches('.photoav')?'האווטאר':cur.matches('.bmdoll')?'הבובה':cur.getAttribute('aria-label')||{IMG:'תמונה',CANVAS:'האווטאר',svg:'אייקון',BUTTON:'כפתור',NAV:'תפריט'}[cur.tagName]||'אזור'));
  var show={t:isT,s:!b,fs:b?b.t==='text':cur.tagName!=='IMG'&&!cur.matches('.photoav,.bmdoll'),w:!b&&!cur.matches('.bmdoll'),bw:!!b,bh:b&&b.t!=='text',o:1,rot:1,fw:isT,ls:isT,c:b||!cur.matches('.photoav,.bmdoll,img')};
  var val={s:d.s||100,fs:d.fs||Math.round(parseFloat(cs.fontSize)),w:d.w||100,bw:b&&b.w,bh:b&&b.h,o:d.o!=null?d.o:100,rot:d.rot||0,fw:d.fw||+cs.fontWeight||400,ls:d.ls!=null?d.ls:parseFloat(cs.letterSpacing)||0};
  pan.querySelectorAll('.er').forEach(function(r){var k=r.getAttribute('data-r');r.hidden=!show[k];var i=r.querySelector('input[type=range]');if(i&&show[k]){i.value=val[k];r.querySelector('output').textContent=Math.round(val[k]*10)/10+R.filter(function(x){return x[0]===k})[0][4]}});
  if(isT&&document.activeElement!==$('edtx'))$('edtx').value=w;
  $('edc').value=hex(b?b.col.charAt(0)==='#'?'rgb('+[1,3,5].map(function(i){return parseInt(b.col.substr(i,2),16)}).join(', ')+')':b.col:cs.color);$('edg').value=/, 0\)$/.test(cs.backgroundColor)?'#ffffff':hex(cs.backgroundColor);
  function q(e){return pan.querySelector('[data-e='+e+']')}
  q('up').hidden=!!b;q('reset').hidden=!!b;q('round').hidden=!b||b.t==='text';q('round').textContent=b&&b.r?'פינות ישרות':'פינות עגולות';
  q('nof').hidden=!!(b&&b.t==='text');q('nof').textContent=b?(b.bd?'מילוי מלא':'רק קו מתאר'):(d.nof?'החזרת מסגרת':'בלי מסגרת');q('del').textContent=!b&&d.del?'שחזור':'מחיקה';
}
function pick(el){
  stopText();document.querySelectorAll('.edsel').forEach(function(e){e.classList.remove('edsel')});
  cur=el||null;curK=el?keyOf(el):null;
  if(el){el.classList.add('edsel');}
  sync();if(el)place(el);
}
function place(el){
  var bh=bar.offsetHeight,lowBar=bar.classList.contains('low');
  if(innerWidth>=900){pan.style.top=bh+20+'px';pan.style.bottom='auto';pan.style.maxHeight='calc(100vh - '+(bh+32)+'px)';return}
  pan.style.maxHeight='';var r=el.getBoundingClientRect(),up=r.top+r.height/2>innerHeight*.55;
  pan.style.top=up?(lowBar?0:bh)+'px':'auto';pan.style.bottom=up?'auto':(lowBar?bh:0)+'px';
}
function under(x,y){
  var out=[];document.elementsFromPoint(x,y).forEach(function(e){if(e.closest(UI)||!e.closest('.phone')||e.classList.contains('phone'))return;if(e.ownerSVGElement)e=e.ownerSVGElement;if(e.closest('.photoav,#wdnew,#wd3d,.stagebox>.av3d'))e=document.querySelector('.photoav')||e; /* the avatar is one piece */if(out.indexOf(e)<0)out.push(e)});return out;
}
function best(x,y){
  var a=under(x,y),i;
  for(i=0;i<a.length;i++){if(a[i].tagName==='svg'&&a[i].closest('button'))return a[i].closest('button');if(a[i]._b||a[i].matches('.photoav,.bmdoll')||leaf(a[i])||textNode(a[i])||/^(IMG|CANVAS|INPUT|svg|BUTTON)$/.test(a[i].tagName))return a[i]}
  return a[0]||null;
}
function put(k,v){
  if(!cur)return;var d=data();
  if(k==='bw')d.w=v;else if(k==='bh')d.h=v;else d[k]=v;
  paint(cur,curK);save(k);
}
function setText(v){var d=data();if(cur._b){d.txt=v;paint(cur);return}var tn=leaf(cur)?cur.firstChild:textNode(cur);if(!tn)return;if(d.t0==null){d.t0=tn.nodeValue.trim();cur.__t0=tn.nodeValue}d.t=v;tn.nodeValue=v||'\u200b'}
function startText(el){if(!el||words()==null||(!el._b&&!leaf(el)))return;typing=true;el.setAttribute('contenteditable','plaintext-only');if(!el.isContentEditable)el.setAttribute('contenteditable','true');el.focus();try{getSelection().selectAllChildren(el)}catch(e){}if(!el._b&&data().t0==null){data().t0=el.textContent.trim();el.__t0=el.textContent}}
function stopText(){if(!typing||!cur){typing=false;return}typing=false;var v=cur.innerText.replace(/\n$/,'');cur.removeAttribute('contenteditable');cur.textContent=v;if(cur._b)cur._b.txt=v;else if(v!==data().t0)data().t=v;store();snap();sync();later()}
function toggle(v){on=v;live=false;document.body.classList.toggle('edon',v);document.body.classList.remove('edlive');if(!v)pick(null);else{hist=[];hi=-1;pin={};hs=null;snap();requestAnimationFrame(follow)}apply();sync()}

/* ---------- pointer and keyboard ---------- */
function mine(e){return e.target.closest&&e.target.closest(UI)}
function stop(e){e.preventDefault();e.stopImmediatePropagation()}
var last={t:0,x:0,y:0};
function snapTo(v,c){return Math.abs(v-c)<6}
function guide(v){line.style.display=v?'block':'none';if(v){var r=host().getBoundingClientRect();line.style.cssText+='left:'+(r.left+r.width/2)+'px;top:0;width:1px;height:100vh;'}}
window.addEventListener('pointerdown',function(e){
  if(!on||live||mine(e))return;if(typing&&cur&&cur.contains(e.target)){e.stopImmediatePropagation();return}
  if(e.pointerType==='touch'){pin[e.pointerId]=[e.clientX,e.clientY];if(Object.keys(pin).length===2&&cur){stop(e);drag=null;guide(false);hs=grab();hs.d=pinD();return}}
  stop(e);var now=Date.now(),dbl=now-last.t<380&&Math.abs(e.clientX-last.x)<12&&Math.abs(e.clientY-last.y)<12;last={t:now,x:e.clientX,y:e.clientY};
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  var el=cur&&cur.isConnected&&under(e.clientX,e.clientY).indexOf(cur)>=0?cur:best(e.clientX,e.clientY);
  if(dbl){var b=best(e.clientX,e.clientY);if(b!==cur)pick(b);startText(cur);return}
  if(el!==cur)pick(el);if(!el)return;
  var d=peek(),r=el.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX,y:e.clientY,ox:d.x||0,oy:d.y||0,cx:r.left+r.width/2,moved:false};
},true);
window.addEventListener('pointermove',function(e){
  if(!on||live)return;if(pin[e.pointerId]){pin[e.pointerId]=[e.clientX,e.clientY];if(hs&&cur&&Object.keys(pin).length===2){stop(e);size(hs,pinD()/hs.d);return}}
  if(!drag){if(!mine(e)&&!typing)e.stopImmediatePropagation();return}
  stop(e);var dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.abs(dx)+Math.abs(dy)<5)return;drag.moved=true;
  var h=host().getBoundingClientRect(),c=h.left+h.width/2,s=snapTo(drag.cx+dx,c);if(s)dx=c-drag.cx;guide(s);
  var d=data();d.x=Math.round(drag.ox+dx);d.y=Math.round(drag.oy+dy);paint(cur,curK);
},true);
function up(e){
  if(pin[e.pointerId]){var two=Object.keys(pin).length===2&&hs;delete pin[e.pointerId];if(two){stop(e);hs=null;if(cur)save();return}}
  if(!on||live)return;if(mine(e)&&!drag)return;if(typing)return;stop(e);var g=drag;drag=null;guide(false);if(!g)return;
  if(g.moved)save();else if(e.type==='pointerup'){var b=best(e.clientX,e.clientY);if(b&&b!==cur&&Date.now()-last.t<350)pick(b)}
}
window.addEventListener('pointerup',up,true);window.addEventListener('pointercancel',up,true);
['click','dblclick','mousedown','mouseup','touchstart','touchmove','touchend','contextmenu'].forEach(function(n){window.addEventListener(n,function(e){
  if(!on||live||mine(e))return;if(typing&&cur&&cur.contains(e.target)){e.stopImmediatePropagation();return}
  if(n==='touchstart'||n==='touchmove'||n==='touchend'){e.stopImmediatePropagation();if(e.cancelable)e.preventDefault();return}stop(e)},{capture:true,passive:false})});
window.addEventListener('keyup',function(e){if(on&&typing)stop(e)},true);
window.addEventListener('wheel',function(e){
  if(!(on&&!live&&!mine(e)))return;
  e.stopImmediatePropagation();
  /* mouse wheel over the selected thing makes it larger / smaller */
  if(cur&&cur.isConnected&&!cur._b){var r=cur.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){
    e.preventDefault();var d=data();d.s=Math.max(20,Math.min(400,Math.round((d.s||100)*(e.deltaY<0?1.05:1/1.05))));paint(cur,curK);save('wheel')}}
},{capture:true,passive:false});
window.addEventListener('keydown',function(e){
  if(!on)return;var f=/^(INPUT|TEXTAREA)$/.test(e.target.tagName);
  if(e.key==='Escape'){stop(e);if(typing)stopText();else if(cur)pick(null);else toggle(false);return}
  if(typing&&e.key===' '){stop(e);document.execCommand('insertText',false,' ');return}  /* inside a button, space would press it */
  if(typing||f||live){if(typing)e.stopImmediatePropagation();return}
  var z=(e.ctrlKey||e.metaKey)&&e.code;
  if(z==='KeyZ'){stop(e);go(hi+(e.shiftKey?1:-1));return}if(z==='KeyY'){stop(e);go(hi+1);return}
  if(!cur)return;var st=e.shiftKey?10:1,a={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(a){stop(e);var d=data();d.x=(d.x||0)+a[0]*st;d.y=(d.y||0)+a[1]*st;paint(cur,curK);save('key')}
  else if(e.key==='+'||e.key==='='||e.key==='-'||e.key==='_'){stop(e);var d2=data();d2.s=Math.max(20,Math.min(400,(d2.s||100)+((e.key==='-'||e.key==='_')?-5:5)));paint(cur,curK);save('key')}
  else if(e.key==='Delete'||e.key==='Backspace'){stop(e);act('del')}
},true);
pan.addEventListener('input',function(e){
  var r=e.target.closest('.er'),k=r&&r.getAttribute('data-r');if(!k||!cur)return;
  if(k==='t'){setText(e.target.value);save('t');return}
  if(k==='c'){put(e.target.id==='edc'?'col':'bg',e.target.value);return}
  put(k,+e.target.value);
});
function act(a){
  if(a==='done')return toggle(false);if(a==='undo')return go(hi-1);if(a==='redo')return go(hi+1);
  if(a==='live'){pick(null);live=!live;document.body.classList.toggle('edlive',live);return sync()}
  if(a==='dock'){bar.classList.toggle('low');if(cur)place(cur);return}
  if(a==='addt'||a==='addb'){
    var h=host(),r=h.getBoundingClientRect(),x=Math.round(h.clientWidth/2-90),y=Math.round(innerHeight*.35-r.top),b=a==='addt'?{t:'text',txt:'טקסט חדש',x:x,y:y,w:180,fs:24,col:'#111111',o:100,rot:0}:{t:'box',x:x,y:y,w:180,h:120,col:'#cfcfca',o:100,rot:0,r:0,bd:0};
    b.sc=screen();D.b.push(b);boxes();pick([].filter.call(document.querySelectorAll('.edbox'),function(n){return n._b===b})[0]);return save()}
  if(a==='rest'){var sc=screen();Object.keys(D.e).forEach(function(k){if(D.e[k].del&&(k.indexOf(sc+'|')===0||k.charAt(0)==='*')){delete D.e[k].del;var el=find(k);if(el)paint(el,k)}});return save()}
  if(a==='all'){if(!confirm('לאפס את כל העריכות בכל המסכים?'))return;var els=Object.keys(D.e).map(function(k){return[k,find(k)]});pick(null);D={e:{},b:[]};els.forEach(function(x){if(x[1])revert(x[1],x[0])});apply();return save()}
  if(a==='copy'){var t=JSON.stringify(D);var ok=function(){say('ההגדרות הועתקו. הדביקי אותן ל-Claude כדי שיהיו קבועות לכולם')},no=function(){prompt('העתיקי את הטקסט:',t)};if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,no);else no();return}
  if(!cur)return;var d;
  if(a==='up'){var p=cur.parentElement;if(p&&!p.classList.contains('phone')&&p!==document.body)pick(p);return}
  if(a==='under'){var q=cur.getBoundingClientRect(),l=under(Math.max(1,Math.min(innerWidth-1,last.x||q.left+q.width/2)),Math.max(1,Math.min(innerHeight-1,last.y||q.top+q.height/2))),i=l.indexOf(cur);if(l.length)pick(l[(i+1)%l.length]);return}
  if(a==='del'){if(cur._b){D.b.splice(D.b.indexOf(cur._b),1);pick(null);boxes();return save()}d=data();if(d.del)delete d.del;else d.del=1;paint(cur,curK);return save()}
  if(a==='reset'){var el=cur,k=curK;delete D.e[k];revert(el,k);return save()}
  if(a==='nobg')return put('bg',cur._b?'':'none');
  if(a==='nof')return cur._b?put('bd',cur._b.bd?0:1):put('nof',peek().nof?0:1);
  if(a==='round')return put('r',cur._b.r?0:1);
  if(a==='fwd'||a==='back'){d=peek();var z=d.zi!=null?d.zi:cur._b?9:parseInt(getComputedStyle(cur).zIndex)||0;return put('zi',z+(a==='fwd'?1:-1))}
}
[bar,pan].forEach(function(n){n.addEventListener('click',function(e){var b=e.target.closest('[data-e]');if(b)act(b.getAttribute('data-e'))})});
btn.addEventListener('click',function(){toggle(true)});
later();
})();
