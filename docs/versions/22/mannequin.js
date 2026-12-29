/* war-drop stand-in: a plain black mannequin in the middle of the home screen while the avatar is off (WD_DOLL=false).
   24 frames rendered from docs/doll.glb; drag sideways to turn it. */
(function(){
'use strict';
if(window.WD_DOLL||window.WD_MANNEQUIN===false)return;
var N=24,src=function(i){return 'mannequin/'+('0'+i).slice(-2)+'.webp'},pos=0,cache=[],d=null;
function idx(){return ((Math.round(pos)%N)+N)%N}
function preload(){if(cache.length)return;for(var i=0;i<N;i++){var im=new Image();im.src=src(i);cache.push(im)}}
function put(){
  var s=document.querySelector('.hero .stagebox');if(!s||s.querySelector('.bmdoll'))return;
  var b=document.createElement('div');b.className='bmdoll';b.setAttribute('role','img');b.setAttribute('aria-label','בובת חלון שחורה. גרירה מסובבת אותה');b.style.backgroundImage='url('+src(idx())+')';s.appendChild(b);
  setTimeout(preload,1200);
}
function turn(v){pos=v;var b=document.querySelector('.bmdoll');if(b)b.style.backgroundImage='url('+src(idx())+')'}
document.addEventListener('pointerdown',function(e){if(!e.target.closest||!e.target.closest('.bmdoll')||e.button)return;preload();d={x:e.clientX,p:pos,id:e.pointerId};e.stopPropagation()},true);
document.addEventListener('pointermove',function(e){if(!d||d.id!==e.pointerId)return;e.stopPropagation();turn(d.p-(e.clientX-d.x)/14)},true);
['pointerup','pointercancel'].forEach(function(n){document.addEventListener(n,function(e){if(d&&d.id===e.pointerId){e.stopPropagation();d=null}},true)});
['touchstart','touchmove','touchend'].forEach(function(n){document.addEventListener(n,function(e){if(e.target.closest&&e.target.closest('.bmdoll'))e.stopPropagation()},{capture:true,passive:true})});
new MutationObserver(put).observe(document.getElementById('view'),{childList:true,subtree:true});put();
})();
