/* war-drop stand-in: a plain black mannequin in the middle of the home screen while the avatar is off (WD_DOLL=false).
   24 frames rendered from docs/doll.glb; drag sideways to turn it. */
(function(){
'use strict';
if(window.WD_DOLL||window.WD_MANNEQUIN===false)return;
var N=24,PRE=['d20_','','u30_','u60_'],lv=1,src=function(i,r){return 'mannequin/'+PRE[r==null?Math.round(lv):r]+('0'+i).slice(-2)+'.webp?v=3'},pos=0,cache=[],d=null,cache2=0;
var lsrc=function(n,i,r){return 'mannequin/layers/'+n+'_'+PRE[r==null?Math.round(lv):r]+('0'+i).slice(-2)+'.webp?v=1'};
function idx(){return ((Math.round(pos)%N)+N)%N}
function preload(){if(cache.length)return;for(var i=0;i<N;i++){var im=new Image();im.src=src(i,1);cache.push(im)}}
function preload2(){if(cache2)return;cache2=1;[0,2,3].forEach(function(r){for(var i=0;i<N;i++){var im=new Image();im.src=src(i,r);cache.push(im);(window.WD_LAYERS||[]).forEach(function(n){var j=new Image();j.src=lsrc(n,i,r);cache.push(j)})}});for(var i=0;i<N;i++)(window.WD_LAYERS||[]).forEach(function(n){var j=new Image();j.src=lsrc(n,i,1);cache.push(j)})}
var put=function(){
  var s=document.querySelector('.hero .stagebox');if(!s||s.querySelector('.bmdoll'))return;
  var b=document.createElement('div');b.className='bmdoll';b.setAttribute('role','img');b.setAttribute('aria-label','הבובה. גרירה מסובבת אותה');b.style.backgroundImage='url('+src(idx())+')';(window.WD_LAYERS||[]).forEach(function(n){var l=document.createElement('div');l.className='bmlay';l.setAttribute('data-l',n);l.style.backgroundImage='url('+lsrc(n,idx())+')';b.appendChild(l)});s.appendChild(b);var rb=document.createElement('button');rb.className='bmrot';rb.type='button';rb.setAttribute('aria-label','סיבוב הבובה: גררי הצידה');rb.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v4.5h-4.5"/></svg>';s.appendChild(rb);
  setTimeout(preload,1200);
}
function turn(v){pos=v;var b=document.querySelector('.bmdoll');if(b){b.style.backgroundImage='url('+src(idx())+')';[].forEach.call(b.querySelectorAll('.bmlay'),function(l){l.style.backgroundImage='url('+lsrc(l.getAttribute('data-l'),idx())+')'})}}
document.addEventListener('pointerdown',function(e){if(!e.target.closest||!e.target.closest('.bmdoll,.bmrot')||e.button)return;preload();preload2();d={x:e.clientX,y:e.clientY,p:pos,l:lv,id:e.pointerId,px:PX,py:PY,rot:!e.shiftKey||!!e.target.closest('.bmrot')};e.stopPropagation()},true);
document.addEventListener('pointermove',function(e){if(!d||d.id!==e.pointerId)return;e.stopPropagation();if(d.rot){lv=Math.max(0,Math.min(3,d.l+(e.clientY-d.y)/80));turn(d.p-(e.clientX-d.x)/14)}else{PX=d.px+e.clientX-d.x;PY=d.py+e.clientY-d.y;paint()}},true);
['pointerup','pointercancel'].forEach(function(n){document.addEventListener(n,function(e){if(d&&d.id===e.pointerId){e.stopPropagation();if(n==='pointerup'&&e.target.closest&&e.target.closest('.bmrot')&&Math.abs(e.clientX-d.x)<6&&Math.abs(e.clientY-d.y)<6){Z=1;PX=0;PY=0;lv=1;paint();turn(0);try{localStorage.setItem('wardrop.dollzoom',1)}catch(x){}}d=null}},true)});
['touchstart','touchmove','touchend'].forEach(function(n){document.addEventListener(n,function(e){if(e.target.closest&&e.target.closest('.bmdoll'))e.stopPropagation()},{capture:true,passive:true})});

/* zoom: mouse wheel or two-finger pinch over the doll makes it bigger / smaller (not while editing) */
var Z=1,PX=0,PY=0,pn=null,pts={},pd=0,pz=1;try{Z=parseFloat(localStorage.getItem('wardrop.dollzoom'))||1}catch(e){}
function paint(){var b=document.querySelector('.bmdoll');if(b){b.style.scale=Z;b.style.translate=PX+'px '+PY+'px'}}
function zoom(v){Z=Math.max(.6,Math.min(2.6,v));paint();try{localStorage.setItem('wardrop.dollzoom',Z)}catch(e){}}
var _put=put;put=function(){_put();var b=document.querySelector('.bmdoll');if(b&&b.style.scale!==String(Z))paint()};
document.addEventListener('wheel',function(e){if(document.body.classList.contains('edon'))return;if(!e.target.closest||!e.target.closest('.bmdoll'))return;e.preventDefault();zoom(Z*(e.deltaY<0?1.08:1/1.08))},{passive:false,capture:true});
var m0={x:0,y:0},PX0=0,PY0=0;function mid(){var k=Object.keys(pts);return{x:(pts[k[0]].x+pts[k[1]].x)/2,y:(pts[k[0]].y+pts[k[1]].y)/2}}
function dist(){var k=Object.keys(pts);return Math.hypot(pts[k[0]].x-pts[k[1]].x,pts[k[0]].y-pts[k[1]].y)}
document.addEventListener('pointerdown',function(e){if(document.body.classList.contains('edon'))return;if(!e.target.closest||!e.target.closest('.bmdoll'))return;pts[e.pointerId]={x:e.clientX,y:e.clientY};if(Object.keys(pts).length===2){pd=dist();pz=Z;d=null;var m=mid();m0=m;PX0=PX;PY0=PY}},true);
document.addEventListener('pointermove',function(e){if(!pts[e.pointerId])return;pts[e.pointerId]={x:e.clientX,y:e.clientY};if(Object.keys(pts).length===2&&pd){e.stopPropagation();zoom(pz*dist()/pd);var m=mid();PX=PX0+m.x-m0.x;PY=PY0+m.y-m0.y;paint()}},true);
['pointerup','pointercancel'].forEach(function(n){document.addEventListener(n,function(e){delete pts[e.pointerId];if(Object.keys(pts).length<2)pd=0},true)});
document.addEventListener('dblclick',function(e){if(e.target.closest&&e.target.closest('.bmdoll')){Z=1;PX=0;PY=0;paint();try{localStorage.setItem('wardrop.dollzoom',1)}catch(x){}}},true);
new MutationObserver(function(){put()}).observe(document.getElementById('view'),{childList:true,subtree:true});put();
})();
