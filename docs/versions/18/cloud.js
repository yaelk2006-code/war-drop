/* war-drop scattered closet: a 3D cloud of items. Scroll or drag turns it (with glide), pinch / Ctrl+wheel flies into it.
   Items always face the viewer; a tap opens the item. */
(function(){
'use strict';
var V={yaw:.5,tilt:-.12,zoom:1,vy:0,vt:0,tz:1},el=null,P=[],pts={},moved=0,run=0,goal=null,pd=0;
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var MIN=.7,MAX=3.4;
function rnd(i){var x=Math.sin((i+1)*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function build(c){
  el=c;var b=[].slice.call(c.querySelectorAll('.cb')),n=b.length,g=Math.PI*(3-Math.sqrt(5));
  P=b.map(function(e,i){ /* an even spiral over a ball, at uneven depths, so it reads as scattered and never clumps */
    var y=n>1?1-2*(i+.5)/n:0,r=Math.sqrt(1-y*y),a=i*g,k=n>1?.62+.42*rnd(i):0;
    return {e:e,x:Math.cos(a)*r*k*1.12,y:y*k*1.05,z:Math.sin(a)*r*k*1.12,s:.78+.5*rnd(i+40)};
  });
  kick();
}
function draw(){
  var w=el.clientWidth,h=el.clientHeight,n=P.length;if(!w)return;
  var R=Math.min(w*.43,h*.42),f=3.1,cam=f/V.zoom,base=Math.max(54,Math.min(w,h)*.27*Math.min(1,Math.sqrt(12/Math.max(6,n))));
  var cy=Math.cos(V.yaw),sy=Math.sin(V.yaw),ct=Math.cos(V.tilt),st=Math.sin(V.tilt);
  P.forEach(function(p){
    var x=p.x*cy+p.z*sy,z=p.z*cy-p.x*sy,y=p.y*ct-z*st;z=z*ct+p.y*st;
    var d=cam-z,near=d<.42,k=f/Math.max(d,.42);
    var s=p.e.style;s.visibility=near?'hidden':'visible';if(near)return;
    s.width=(base*p.s).toFixed(1)+'px';
    s.transform='translate(-50%,-50%) translate3d('+(w/2+x*R*k).toFixed(1)+'px,'+(h/2+y*R*k).toFixed(1)+'px,0) scale('+k.toFixed(3)+')';
    s.zIndex=String(1000+Math.round(z*400));
  });
}
function step(){
  run=0;if(!el||!el.isConnected){el=null;return}
  var held=Object.keys(pts).length;
  if(goal&&!held){var dy=Math.atan2(Math.sin(goal[0]-V.yaw),Math.cos(goal[0]-V.yaw));V.yaw+=dy*.12;V.tilt+=(goal[1]-V.tilt)*.12;if(Math.abs(dy)<.004)goal=null}
  else if(!held){V.yaw+=V.vy;V.tilt+=V.vt;V.vy*=.945;V.vt*=.93}
  V.tilt=Math.max(-1.1,Math.min(1.1,V.tilt));V.zoom+=(V.tz-V.zoom)*.16;
  var drift=!calm&&!held&&!goal&&!document.body.classList.contains('edon');if(drift)V.yaw+=.0011;
  draw();
  if(drift||held||goal||Math.abs(V.vy)+Math.abs(V.vt)>.0002||Math.abs(V.tz-V.zoom)>.002)kick();
}
function kick(){if(!run)run=requestAnimationFrame(step)}
function scan(){var c=document.querySelector('.cloud');if(c&&(c!==el||!P.length||P[0].e.parentNode!==c))build(c);else if(!c)el=null}
new MutationObserver(scan).observe(document.getElementById('view'),{childList:true,subtree:true});
new MutationObserver(function(){if(el)kick()}).observe(document.body,{attributes:true,attributeFilter:['class']});
window.addEventListener('resize',function(){if(el)kick()});
document.addEventListener('visibilitychange',function(){if(!document.hidden&&el)kick()});
function inC(e){return el&&e.target.closest&&e.target.closest('.cloud')===el}
function span(){var k=Object.keys(pts);return Math.hypot(pts[k[0]].x-pts[k[1]].x,pts[k[0]].y-pts[k[1]].y)}
document.addEventListener('pointerdown',function(e){
  if(!inC(e)||(e.pointerType==='mouse'&&e.button))return;if(!Object.keys(pts).length)moved=0;
  pts[e.pointerId]={x:e.clientX,y:e.clientY};V.vy=V.vt=0;goal=null;if(Object.keys(pts).length===2)pd=span()/V.tz;kick();
});
document.addEventListener('pointermove',function(e){
  var p=pts[e.pointerId];if(!p||!el)return;var dx=e.clientX-p.x,dy=e.clientY-p.y,n=Object.keys(pts).length;moved+=Math.abs(dx)+Math.abs(dy);p.x=e.clientX;p.y=e.clientY;
  if(n===2){V.tz=Math.max(MIN,Math.min(MAX,span()/pd));kick();return}
  var q=2.6/el.clientWidth/Math.sqrt(V.zoom);V.vy=dx*q;V.vt=-dy*q*.7;V.yaw+=V.vy;V.tilt+=V.vt;p.t=e.timeStamp;kick();
});
function end(e){var p=pts[e.pointerId];if(!p)return;delete pts[e.pointerId];if(e.timeStamp-(p.t||0)>90||Object.keys(pts).length)V.vy=V.vt=0;kick()}
document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);
window.addEventListener('click',function(e){if(moved>8&&inC(e)){moved=0;e.preventDefault();e.stopPropagation()}},true);
document.addEventListener('wheel',function(e){
  if(!inC(e))return;e.preventDefault();goal=null;var u=e.deltaMode===1?18:1;
  if(e.ctrlKey||e.metaKey){V.tz=Math.max(MIN,Math.min(MAX,V.tz*Math.exp(-e.deltaY*u*.006)))}
  else{var c=function(v){return Math.max(-120,Math.min(120,v*u))};V.vy+=(c(e.deltaY)+c(e.deltaX))*.00022;V.vy=Math.max(-.12,Math.min(.12,V.vy))}
  kick();
},{passive:false});
document.addEventListener('dragstart',function(e){if(inC(e))e.preventDefault()});
/* keyboard: the focused item comes to the front */
document.addEventListener('focusin',function(e){if(!inC(e)||!e.target.matches(':focus-visible'))return;var p=P.filter(function(q){return q.e===e.target})[0];if(p){el.scrollLeft=el.scrollTop=0;goal=[Math.atan2(-p.x,p.z),0];kick()}});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-cz]');if(!b)return;V.tz=Math.max(MIN,Math.min(MAX,V.tz*(b.getAttribute('data-cz')==='in'?1.45:1/1.45)));kick()});
scan();
})();
