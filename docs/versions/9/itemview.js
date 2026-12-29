/* war-drop item viewer: swipe or tap front / back / close-up; tap a photo to zoom in where you tapped, drag to look around. */
(function(){
'use strict';
function slide(v){var t=v.querySelector('.ivt');return Math.round(Math.abs(t.scrollLeft)/Math.max(1,t.clientWidth))}
function mark(v){var i=slide(v);v.querySelectorAll('[data-iv]').forEach(function(b,j){b.setAttribute('aria-pressed',String(i===j))})}
function out(s){if(!s)return;s.classList.remove('z');s.firstElementChild.style.transform='';s._p=null}
function clamp(s){var p=s._p,w=s.clientWidth,h=s.clientHeight,k=p.k;p.x=Math.min(0,Math.max(w-w*k,p.x));p.y=Math.min(0,Math.max(h-h*k,p.y));s.firstElementChild.style.transform='translate('+p.x+'px,'+p.y+'px) scale('+k+')'}
function into(s,cx,cy){var r=s.getBoundingClientRect(),k=2.8;s.classList.add('z');s._p={k:k,x:(cx-r.left)*(1-k),y:(cy-r.top)*(1-k)};clamp(s)}
document.addEventListener('scroll',function(e){var t=e.target;if(t.classList&&t.classList.contains('ivt'))mark(t.parentElement)},true);
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-iv]');if(!b)return;var v=b.closest('.iv'),t=v.querySelector('.ivt');v.querySelectorAll('.ivs.z').forEach(out);
  t.scrollTo({left:-b.getAttribute('data-iv')*t.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
});
var d=null;
document.addEventListener('pointerdown',function(e){var s=e.target.closest&&e.target.closest('.ivs');if(!s||(e.pointerType==='mouse'&&e.button))return;d={s:s,x:e.clientX,y:e.clientY,m:0,id:e.pointerId}});
document.addEventListener('pointermove',function(e){if(!d||d.id!==e.pointerId)return;var dx=e.clientX-d.x,dy=e.clientY-d.y;d.m+=Math.abs(dx)+Math.abs(dy);d.x=e.clientX;d.y=e.clientY;if(d.s._p){d.s._p.x+=dx;d.s._p.y+=dy;clamp(d.s)}});
document.addEventListener('pointerup',function(e){if(!d||d.id!==e.pointerId)return;var g=d;d=null;if(g.m>8||document.body.classList.contains('edon'))return;if(g.s._p)out(g.s);else into(g.s,e.clientX,e.clientY)});
document.addEventListener('pointercancel',function(){d=null});
document.addEventListener('keydown',function(e){var s=e.target.classList&&e.target.classList.contains('ivs')?e.target:null;if(!s||(e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();var r=s.getBoundingClientRect();if(s._p)out(s);else into(s,r.left+r.width/2,r.top+r.height/2)});
document.addEventListener('dragstart',function(e){if(e.target.closest&&e.target.closest('.ivs'))e.preventDefault()});
})();
