/* amelia bobbin — v2 interactions. Lives only in /v2. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s);};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var REDUCED=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* one shared pointer: mouse, touch or hand all write here */
var P=window.V2P={x:-999,y:-999,vx:0,vy:0,on:false,hand:false};
function setP(x,y){var f=P.x<-900;P.vx=f?0:Math.max(-60,Math.min(60,x-P.x));P.vy=f?0:y-P.y;P.x=x;P.y=y;P.on=true;}
addEventListener('pointermove',function(e){if(!P.hand)setP(e.clientX,e.clientY);},{passive:true});

/* menu */
var mb=$('.menu-btn');
if(mb)mb.addEventListener('click',function(){document.body.classList.toggle('menu-open');});
addEventListener('keydown',function(e){if(e.key==='Escape'){document.body.classList.remove('menu-open');closeLB();}});

/* scroll progress */
var prog=$('.progress');
function onScroll(){if(!prog)return;var h=document.documentElement.scrollHeight-innerHeight;prog.style.transform='scaleX('+(h>0?scrollY/h:0)+')';}
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* reveal */
/* reveal on the way in; reset once the element is back below the screen, so it replays when scrolled down to again */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)e.target.classList.add('in');else if(e.boundingClientRect.top>=(window.innerHeight||0)&&!e.target.closest('.hero,.home-hero'))e.target.classList.remove('in');});},{threshold:0.08,rootMargin:'0px 0px -6% 0px'});
$$('.rv,.lines').forEach(function(el){io.observe(el);});
var cio=new IntersectionObserver(function(es){es.forEach(function(e){var on=e.isIntersecting,off=!on&&e.boundingClientRect.top>=(window.innerHeight||0);if(!on&&!off)return;$$('.clip',e.target).forEach(function(c){if(c.parentNode===e.target&&!c.closest('.hero,.home-hero'))c.classList.toggle('in',on);else if(on&&c.parentNode===e.target)c.classList.add('in');});});},{threshold:0,rootMargin:'0px 0px -8% 0px'});
$$('.clip').forEach(function(el){cio.observe(el.parentNode);});
setTimeout(function(){$$('.hero .rv,.hero .clip,.hero .lines,.home-hero .rv,.home-hero .lines').forEach(function(el){el.classList.add('in');});},60);

/* lightbox: picture only */
var lb=document.createElement('div');lb.className='lb';
lb.innerHTML='<button class="x">close ×</button><button class="p">←</button><button class="n">→</button><img alt=""><p class="lbcap"></p>';
document.body.appendChild(lb);
var lbImg=$('img',lb),lbSet=[],lbI=0;
/* the enlarged view keeps the piece's title and its original description */
function showLB(){var it=lbSet[lbI];lbImg.src=it.full||it.src;lbImg.alt=it.alt||'';var c=$('.lbcap',lb);c.textContent='';if(it.d){var b=document.createElement('b');b.textContent=it.alt||'';c.appendChild(b);c.appendChild(document.createTextNode(it.d));}c.style.display=it.d?'':'none';}
function openLB(set,i){lbSet=set;lbI=i;showLB();lb.classList.add('on');}
function closeLB(){lb.classList.remove('on');}
function stepLB(d){if(!lbSet.length)return;lbI=(lbI+d+lbSet.length)%lbSet.length;showLB();}
$('.x',lb).onclick=closeLB;$('.p',lb).onclick=function(e){e.stopPropagation();stepLB(-1);};$('.n',lb).onclick=function(e){e.stopPropagation();stepLB(1);};
lb.addEventListener('click',function(e){if(e.target===lb||e.target===lbImg)closeLB();});
addEventListener('keydown',function(e){if(!lb.classList.contains('on'))return;if(e.key==='ArrowRight')stepLB(1);if(e.key==='ArrowLeft')stepLB(-1);});
var tx=null;lb.addEventListener('touchstart',function(e){tx=e.touches[0].clientX;},{passive:true});
lb.addEventListener('touchend',function(e){if(tx===null)return;var d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>40)stepLB(d<0?1:-1);tx=null;});
function imgItem(im){return {src:im.getAttribute('src'),full:im.getAttribute('data-full'),alt:im.alt,d:im.getAttribute('data-d')||''};}
/* any [data-lb] group: figures inside open the viewer */
$$('[data-lb]').forEach(function(g){
  var figs=$$('figure',g);var set=figs.map(function(f){return imgItem($('img',f));});
  figs.forEach(function(f,i){var moved=false;
    f.addEventListener('pointerdown',function(){moved=false;});
    f.addEventListener('pointermove',function(e){if(Math.abs(e.movementX)>3)moved=true;});
    f.addEventListener('click',function(){if(!moved&&!g.classList.contains('drag'))openLB(set,i);});
  });
});
$$('[data-zoom]').forEach(function(el){el.addEventListener('click',function(){openLB([imgItem($('img',el))],0);});});

/* stack view: one large picture, thumbnails underneath. It only changes on a
   thumbnail click, the arrows, the arrow keys or a two-finger sideways swipe. */
var STRIPS=[];
$$('.strip').forEach(function(s){
  var stage=$('.stage img',s),t=$('.info .t',s),d=$('.info .d',s),c=$('.info .c',s),btns=$$('.thumbs button',s),cur=0;
  var set=btns.map(function(b){return {src:b.dataset.src,full:b.dataset.full,alt:b.dataset.t};});
  var PH=matchMedia('(max-width:820px)');
  /* phone: the picture area is as tall as the current picture, so landscape ones leave no empty space above */
  var box=stage.parentNode;
  function size(){
    if(!PH.matches||!stage.naturalWidth){box.style.height='';return;}
    var cs=getComputedStyle(box),w=box.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);if(!w)return;
    box.style.height=Math.round(Math.min(w*stage.naturalHeight/stage.naturalWidth,innerHeight*0.72))+'px';
  }
  stage.addEventListener('load',size);addEventListener('resize',size);size();
  document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.views'))setTimeout(size,30);});
  /* sections spanning two years: the year shown follows the piece on display; gallery view shows the full range */
  var yEl=s.closest('.sec')?s.closest('.sec').querySelector('.secyear'):null;
  function year(){if(!yEl)return;var b=btns[cur],vis=!!s.offsetParent;yEl.textContent=(vis&&b&&b.dataset.y)?b.dataset.y:yEl.dataset.default;}
  year();document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.views'))setTimeout(year,40);});
  function fill(b,i){stage.src=b.dataset.src;stage.alt=b.dataset.t||'';if(t)t.textContent=b.dataset.t||'';if(d)d.innerHTML=b.dataset.d||'';if(c)c.textContent=('0'+(i+1)).slice(-2)+' / '+('0'+btns.length).slice(-2);}
  /* phone: the picture slides off and the next slides in from the side, like a social-media carousel */
  function slide(b,i,dir){
    stage.style.transition='transform .2s ease-in';stage.style.transform='translateX('+(-dir*115)+'%)';
    setTimeout(function(){
      fill(b,i);stage.style.transition='none';stage.style.transform='translateX('+(dir*115)+'%)';
      var inn=function(){if(inn.d)return;inn.d=1;void stage.offsetWidth;stage.style.transition='transform .34s cubic-bezier(0.22,1,0.36,1)';stage.style.transform='';};
      if(stage.complete)requestAnimationFrame(inn);else{stage.onload=inn;stage.onerror=inn;}setTimeout(inn,700);
    },200);
  }
  function go(i,dir){
    var raw=i;i=(i+btns.length)%btns.length;if(i===cur)return;if(!dir)dir=raw>cur?1:-1;cur=i;var b=btns[i];year();
    btns.forEach(function(x){x.classList.toggle('on',x===b);});
    var th0=b.parentNode;th0.scrollTo({left:b.offsetLeft-th0.clientWidth/2+b.offsetWidth/2,behavior:'smooth'});
    if(PH.matches){slide(b,i,dir);return;}
    stage.classList.add('swap');
    setTimeout(function(){stage.src=b.dataset.src;stage.alt=b.dataset.t||'';if(t)t.textContent=b.dataset.t||'';if(d)d.innerHTML=b.dataset.d||'';if(c)c.textContent=('0'+(i+1)).slice(-2)+' / '+('0'+btns.length).slice(-2);
      var done=function(){stage.classList.remove('swap');};if(stage.complete)requestAnimationFrame(done);else{stage.onload=done;stage.onerror=done;}setTimeout(done,900);},220);
    var th=b.parentNode;th.scrollTo({left:b.offsetLeft-th.clientWidth/2+b.offsetWidth/2,behavior:'smooth'});
  }
  function step(n){go(cur+n,n>0?1:-1);}
  btns.forEach(function(b,i){b.addEventListener('click',function(){go(i);});});
  var pv=$('.nav .prev',s),nx=$('.nav .next',s);if(pv)pv.addEventListener('click',function(){step(-1);});if(nx)nx.addEventListener('click',function(){step(1);});
  $('.stage',s).addEventListener('click',function(){openLB(set,cur);});
  var acc=0,lock=0;
  s.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();var now=Date.now();if(now<lock)return;acc+=e.deltaX;
    if(Math.abs(acc)>50){step(acc>0?1:-1);acc=0;lock=now+420;}},{passive:false});
  var tx0=null,ty0=0;s.addEventListener('touchstart',function(e){if(e.target.closest('.thumbs,a,button'))return;tx0=e.touches[0].clientX;ty0=e.touches[0].clientY;},{passive:true});
  s.addEventListener('touchend',function(e){if(tx0===null)return;var dx=e.changedTouches[0].clientX-tx0,dy=e.changedTouches[0].clientY-ty0;tx0=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.2){e.preventDefault();step(dx<0?1:-1);}});
  /* the picture follows the finger while it drags sideways */
  s.addEventListener('touchmove',function(e){if(tx0===null||!PH.matches)return;var dx=e.touches[0].clientX-tx0,dy=e.touches[0].clientY-ty0;if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)){stage.style.transition='none';stage.style.transform='translateX('+dx+'px)';}},{passive:true});
  s.addEventListener('touchend',function(){if(!PH.matches)return;setTimeout(function(){if(stage.style.transform.indexOf('px')>-1){stage.style.transition='transform .25s ease';stage.style.transform='';}},0);});
  s.addEventListener('touchcancel',function(){tx0=null;stage.style.transition='transform .25s ease';stage.style.transform='';});
  STRIPS.push({el:s,step:step});
});
addEventListener('keydown',function(e){
  if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;if(lb.classList.contains('on'))return;
  if(/INPUT|TEXTAREA/.test(document.activeElement.tagName)||document.activeElement.isContentEditable)return;
  var best=null,bd=1e9;STRIPS.forEach(function(o){if(!o.el.offsetParent)return;var r=o.el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;var dd=Math.abs((r.top+r.bottom)/2-innerHeight/2);if(dd<bd){bd=dd;best=o;}});
  if(best){e.preventDefault();best.step(e.key==='ArrowRight'?1:-1);}
});

/* stack / gallery switch on each section */
$$('.views').forEach(function(v){var sec=v.closest('.sec');
  $$('button',v).forEach(function(b){b.addEventListener('click',function(){
    $$('button',v).forEach(function(x){x.classList.toggle('on',x===b);});
    $$('.view',sec).forEach(function(w){var on=w.dataset.view===b.dataset.v;w.hidden=!on;if(on)$$('.rv,.clip,.lines',w).forEach(function(el){el.classList.add('in');});});
  });});
});

/* see more / see less on long text */
$$('.more').forEach(function(m){var b=$('.more-btn',m);b.addEventListener('click',function(){var o=m.classList.toggle('open');b.textContent=o?'see less −':'see more +';});});

/* rail: drag sideways */
$$('.rail .track').forEach(function(tr){
  var down=false,sx=0,sl=0,mv=0;
  tr.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;down=true;sx=e.clientX;sl=tr.scrollLeft;mv=0;});
  addEventListener('pointermove',function(e){if(!down)return;mv=Math.abs(e.clientX-sx);if(mv>4)tr.classList.add('drag');tr.scrollLeft=sl-(e.clientX-sx);});
  addEventListener('pointerup',function(){if(!down)return;down=false;setTimeout(function(){tr.classList.remove('drag');},30);});
  tr.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)>Math.abs(e.deltaY))return;var max=tr.scrollWidth-tr.clientWidth;if((e.deltaY>0&&tr.scrollLeft<max-1)||(e.deltaY<0&&tr.scrollLeft>1)){/* let page scroll; rail scrolls only with drag or trackpad sideways */}}, {passive:true});
});

/* coding demos */
$$('.demo .slot').forEach(function(sl){
  var b=$('button',sl);
  if(b)b.addEventListener('click',function(){var f=document.createElement('iframe');f.src=b.dataset.src;f.allow='camera; microphone; autoplay';sl.appendChild(f);b.remove();});
  sl.addEventListener('pointermove',function(e){var r=sl.getBoundingClientRect();sl.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');sl.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%');});
});

/* home index: picture follows the cursor */
var peek=$('#peek');
if(peek){var pim=$('img',peek),px=0,py=0,tx2=0,ty2=0,show=false;
  $$('.index a').forEach(function(a){
    a.addEventListener('mouseenter',function(){pim.src=a.dataset.img;show=true;peek.classList.add('on');});
    a.addEventListener('mouseleave',function(){show=false;peek.classList.remove('on');});
  });
  (function loop(){tx2=P.x+innerWidth*0.16;ty2=P.y;px+=(tx2-px)*0.12;py+=(ty2-py)*0.12;peek.style.left=px+'px';peek.style.top=py+'px';requestAnimationFrame(loop);})();
}


/* dark mode: the lightbulb, same key as the current site */
var bulb=$('#themeToggle');
if(bulb)bulb.addEventListener('click',function(){var h=document.documentElement;h.classList.toggle('dark');
  try{sessionStorage.setItem('rd-theme',h.classList.contains('dark')?'dark':'light');}catch(e){}
  if(window.__vines)window.__vines.forEach(function(f){f();});
  dispatchEvent(new Event('v2theme'));});

/* typing animation on kickers */
$$('[data-type]').forEach(function(el){var full=el.getAttribute('data-type'),i=0;
  if(REDUCED){el.innerHTML=full.replace(/^(\d\d)/,'<b>$1</b>');return;}
  setTimeout(function step(){i++;el.innerHTML=full.slice(0,i).replace(/^(\d\d)/,'<b>$1</b>');if(i<full.length)setTimeout(step,55);},350);});

/* scroll blur + fade on the page title, as on the current site */
(function(){var els=$$('.hero h1,.home-hero .name,.hero .kicker,.home-hero .kicker,.hero .herostar');if(!els.length||REDUCED)return;
  function f(){var t=Math.min(1,Math.max(0,scrollY/(innerHeight*0.95))),b=t*7;els.forEach(function(el){el.style.filter=b>0.8?'blur('+b+'px)':'';el.style.opacity=1-t;});}
  addEventListener('scroll',f,{passive:true});f();})();

/* orchid vines (the current site's engine) */
$$('[data-vine]').forEach(function(cv){if(window.growVine&&!REDUCED)window.growVine(cv,{onView:cv.closest('section,header,footer')||cv,alpha:parseFloat(cv.dataset.alpha||'0.85'),sway:0.7,maxDpr:1.5,len:parseFloat(cv.dataset.len||'1.1')});});

/* ── strands: hanging threads the pointer (or a hand) can brush ── */
var sc=$('#strands');
if(sc&&!REDUCED){(function(){
  var ctx=sc.getContext('2d'),W=0,H=0,dpr=1,S=[],K=12,ink='34,28,21',vis=true;
  function size(){var r=sc.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,1.5);W=r.width;H=r.height;sc.width=W*dpr;sc.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    var gap=W<700?16:13,n=Math.floor(W/gap);S=[];
    for(var i=0;i<n;i++){var o=[],v=[];for(var j=0;j<K;j++){o.push(0);v.push(0);}
      var u=i/n;S.push({x:(i+0.5)*gap,len:H*(0.42+0.5*Math.pow(Math.sin(u*Math.PI),1.5))*(0.86+0.14*Math.sin(i*1.7)),o:o,v:v,ph:i*0.31});}
    var c=getComputedStyle(document.body).getPropertyValue('--ink').trim();ink=(document.documentElement.classList.contains('dark')||document.body.classList.contains('t-dark'))?'240,207,194':'34,28,21';}
  size();addEventListener('resize',size);addEventListener('v2theme',size);
  new IntersectionObserver(function(e){vis=e[0].isIntersecting;}).observe(sc);
  var t=0;
  (function loop(){requestAnimationFrame(loop);if(!vis)return;t+=0.012;
    var r=sc.getBoundingClientRect(),mx=P.x-r.left,my=P.y-r.top,R=96,cvx=Math.max(-34,Math.min(34,P.vx));
    ctx.clearRect(0,0,W,H);ctx.lineWidth=1;
    for(var i=0;i<S.length;i++){var s=S[i],seg=s.len/(K-1);
      /* hair: the cursor drags strands the way it is moving, tips more than roots, then they settle */
      for(var j=1;j<K;j++){var w=j/(K-1),y=j*seg,x=s.x+s.o[j],dx=x-mx,dy=y-my,d2=dx*dx+dy*dy,f=0;
        if(d2<R*R){var q=1-Math.sqrt(d2)/R;f=cvx*1.5*q*(0.25+0.75*w)+(dx<0?-1:1)*q*q*0.9*(0.25+0.75*w);}
        var rest=0,lim=3+w*48;
        s.v[j]+=f+(rest-s.o[j])*(0.03+0.04*(1-w))+(s.o[j-1]-s.o[j])*0.08;s.v[j]*=0.8;s.o[j]+=s.v[j];if(Math.abs(s.o[j])<0.02&&Math.abs(s.v[j])<0.02){s.o[j]=0;s.v[j]=0;}
        if(s.o[j]>lim){s.o[j]=lim;s.v[j]=0;}if(s.o[j]<-lim){s.o[j]=-lim;s.v[j]=0;}}
      ctx.beginPath();ctx.moveTo(s.x,0);
      for(var k=1;k<K-1;k++){var x0=s.x+s.o[k],y0=k*seg,x1=s.x+s.o[k+1],y1=(k+1)*seg;ctx.quadraticCurveTo(x0,y0,(x0+x1)/2,(y0+y1)/2);}
      ctx.lineTo(s.x+s.o[K-1],s.len);
      ctx.strokeStyle='rgba('+ink+','+(0.10+0.10*((i%5)===0))+')';ctx.stroke();
      ctx.fillStyle='rgba('+ink+',0.5)';ctx.fillRect(s.x+s.o[K-1]-1,s.len-1,2,2);
    }
    P.vx=0;P.vy=0;
  })();
})();}

})();

/* title fonts: click / tap the homepage name, press space, or two-finger swipe
   sideways over it to cycle through four styles. */
(function(){
  var h=document.querySelector('.home-hero .name h1');if(!h)return;
  var span=h.querySelector('.line > span');if(!span)return;
  var l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Space+Mono:wght@700&display=swap';document.head.appendChild(l);
  var F=['','f-outline','f-serif','f-mono'],cur=0;
  var dots=document.createElement('div');dots.className='font-dots';
  F.forEach(function(_,i){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Title style '+(i+1));b.addEventListener('click',function(e){e.stopPropagation();if(i!==cur)go(i-cur);});dots.appendChild(b);});
  h.appendChild(dots);
  function fit(){
    h.style.fontSize='';if(!cur)return;
    var r=document.createRange();r.selectNodeContents(span);var w=r.getBoundingClientRect().width,box=h.clientWidth;if(!w||!box)return;
    var fs=parseFloat(getComputedStyle(h).fontSize)*(box*0.955/w),cap=innerHeight*(innerWidth<=820?0.2:0.36);
    h.style.fontSize=Math.min(fs,cap)+'px';
  }
  /* same swap as the original site: the new style fades in while rising 30px */
  function go(n){
    set(cur+n);
    if(matchMedia('(prefers-reduced-motion:reduce)').matches||!span.animate)return;
    span.animate([{opacity:0,transform:'translateY(30px)'},{opacity:1,transform:'translateY(0)'}],{duration:900,easing:'cubic-bezier(0.22,1,0.36,1)'});
  }
  function set(i){
    cur=(i+F.length)%F.length;F.forEach(function(c){if(c)h.classList.remove(c);});if(F[cur])h.classList.add(F[cur]);
    [].forEach.call(dots.children,function(b,k){b.classList.toggle('on',k===cur);});
    fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);setTimeout(function(){fit();dispatchEvent(new Event('resize'));},350);
    dispatchEvent(new Event('resize'));
  }
  var rz;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(fit,120);});
  h.addEventListener('click',function(){go(1);});
  addEventListener('keydown',function(e){
    var dir=e.code==='Space'||e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!dir||e.repeat)return;var a=document.activeElement;if(a&&(/INPUT|TEXTAREA|BUTTON|A/.test(a.tagName)||a.isContentEditable))return;
    var r=h.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;e.preventDefault();go(dir);
  });
  var acc=0,lock=0;
  h.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();var now=Date.now();if(now<lock)return;acc+=e.deltaX;
    if(Math.abs(acc)>50){go(acc>0?1:-1);acc=0;lock=now+450;}},{passive:false});
  var tx=null,ty=0;h.addEventListener('touchstart',function(e){tx=e.touches[0].clientX;ty=e.touches[0].clientY;},{passive:true});
  h.addEventListener('touchend',function(e){if(tx===null)return;var dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;tx=null;
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3){e.preventDefault();go(dx<0?1:-1);}});
  set(0);
})();

/* homepage cards: the title and description type themselves in over the picture.
   Laptop: on hover. Phone: the card nearest the middle of the screen reveals as
   you scroll — ported from the original site, thresholds and timings unchanged. */
(function(){
  var grid=document.querySelector('.works-grid');if(!grid)return;
  var items=[].slice.call(grid.querySelectorAll('.card'));if(!items.length)return;
  var TOUCH=matchMedia('(hover:none)').matches;
  items.forEach(function(card){
    var h3=card.querySelector('.cardov h3'),pp=card.querySelector('.cardov p');if(!h3||!pp)return;
    var tFull=h3.textContent,dFull=pp.textContent,gen=0;
    function put(el,full,n,cursor){
      el.textContent='';el.appendChild(document.createTextNode(full.slice(0,n)));
      if(cursor){var c=document.createElement('span');c.className='tc';c.textContent='▍';el.appendChild(c);}
      var sp=document.createElement('span');sp.style.opacity='0';sp.textContent=full.slice(n);el.appendChild(sp);
    }
    function start(){
      var g=++gen,i=0,j=0;put(h3,tFull,0,true);put(pp,dFull,0,false);
      (function typeTitle(){
        if(g!==gen)return;i+=1;put(h3,tFull,i,i<tFull.length);
        if(i<tFull.length)setTimeout(typeTitle,26);
        else(function typeDesc(){if(g!==gen)return;j+=1+Math.round(Math.random());put(pp,dFull,Math.min(j,dFull.length),j<dFull.length);if(j<dFull.length)setTimeout(typeDesc,11);})();
      })();
    }
    function stop(){gen++;h3.textContent=tFull;pp.textContent=dFull;}
    if(!TOUCH){card.addEventListener('mouseenter',start);card.addEventListener('mouseleave',stop);}
    card.addEventListener('rd-reveal',start);
    card.addEventListener('rd-unreveal',function(){setTimeout(function(){if(!card.classList.contains('scroll-active'))stop();},650);});
  });
  var mq=matchMedia('(max-width:820px)'),ticking=false,lastY=scrollY,settleTimer=null,hideTimer=null;
  function setActive(it,on){if(it.classList.contains('scroll-active')===on)return;it.classList.toggle('scroll-active',on);it.dispatchEvent(new Event(on?'rd-reveal':'rd-unreveal'));}
  function clearActive(){items.forEach(function(it){setActive(it,false);});}
  function update(){
    if(!mq.matches){clearActive();return;}
    var vh=innerHeight,focal=vh*0.45,best=null,bestDist=Infinity;
    items.forEach(function(it){var r=it.getBoundingClientRect(),dist=Math.abs((r.top+r.height/2)-focal);if(r.top<vh*0.85&&r.bottom>vh*0.15&&dist<bestDist){bestDist=dist;best=it;}});
    items.forEach(function(it){setActive(it,it===best);});
    if(best){if(hideTimer)clearTimeout(hideTimer);hideTimer=setTimeout(clearActive,700);}
  }
  function onScroll(){
    var y=scrollY,v=Math.abs(y-lastY);lastY=y;
    if(hideTimer)clearTimeout(hideTimer);if(settleTimer)clearTimeout(settleTimer);
    settleTimer=setTimeout(update,120);
    if(v>50){if(mq.matches)clearActive();return;}
    if(!ticking){requestAnimationFrame(function(){update();ticking=false;});ticking=true;}
  }
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll,{passive:true});
  if(mq.addEventListener)mq.addEventListener('change',update);
  setTimeout(update,300);
})();

/* page titles always fit the screen: shrink the title until its longest line fits */
(function(){
  var hs=[].slice.call(document.querySelectorAll('.hero h1'));if(!hs.length)return;
  function fit(){hs.forEach(function(h){
    h.style.fontSize='';
    if(h.closest('.h-side')){   /* sideways title: fit its length to the height of the opening section */
      var hb=h.getBoundingClientRect(),len=0;[].slice.call(h.querySelectorAll('.line > span')).forEach(function(sp){len=Math.max(len,sp.getBoundingClientRect().height);});
      var bar=(document.querySelector('header.bar,.bar,nav')||{offsetHeight:0}).offsetHeight||0;
      var room=Math.min(hb.height,innerHeight-bar-24);
      if(len>room&&room>0){var f0=parseFloat(getComputedStyle(h).fontSize);h.style.fontSize=Math.floor(f0*room/len*0.97)+'px';}
      return;
    }
    var box=h.parentNode.getBoundingClientRect(),pcs=getComputedStyle(h.parentNode);
    var avail=Math.min(box.width-parseFloat(pcs.paddingLeft)-parseFloat(pcs.paddingRight),h.getBoundingClientRect().width||1e9,document.documentElement.clientWidth-h.getBoundingClientRect().left-12);
    var w=0;[].slice.call(h.querySelectorAll('.line > span')).forEach(function(s){w=Math.max(w,s.scrollWidth,s.getBoundingClientRect().width);});
    if(!w)w=h.scrollWidth;
    if(w>avail&&avail>0){var fs=parseFloat(getComputedStyle(h).fontSize);h.style.fontSize=Math.floor(fs*avail/w*0.97)+'px';}
  });}
  fit();addEventListener('resize',fit);addEventListener('load',fit);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
})();

/* phone galleries: pack the pictures into two columns with no holes — each picture
   goes under whichever column is shorter, so any empty space is only at the bottom */
(function(){
  var PH=matchMedia('(max-width:820px)'),U=4,GAP=8;
  var grids=[].slice.call(document.querySelectorAll('.mosaic .cols:not(.rowgrid):not(.small):not(.otherpair)'));if(!grids.length)return;
  function pack(g){
    var figs=[].slice.call(g.children).filter(function(f){return f.tagName==='FIGURE';});
    if(!PH.matches){g.classList.remove('packed');figs.forEach(function(f){f.style.gridColumn=f.style.gridRow=f.style.justifySelf=f.style.width='';});return;}
    var W=g.clientWidth;if(!W)return;                 /* hidden view: packed when it is shown */
    g.classList.add('packed');
    var cw=(W-GAP)/2,h=[0,0];
    figs.forEach(function(f){
      var im=f.querySelector('img'),r=+f.dataset.r||1.4;
      if(im){var nw=im.naturalWidth||+im.getAttribute('width'),nh=im.naturalHeight||+im.getAttribute('height');if(nw&&nh&&!f.dataset.r)r=nh/nw;}
      var wide=im&&/tram\/wrap/.test(im.getAttribute('src')||'');
      if(wide){var top=Math.max(h[0],h[1]),sp=Math.ceil((W*r+GAP)/U);f.style.gridColumn='1 / -1';f.style.gridRow=(top+1)+' / span '+sp;h[0]=h[1]=top+sp;return;}
      f.style.justifySelf='';f.style.width='';
      /* a last picture left on its own row sits in the middle */
      if(f===figs[figs.length-1]&&figs.length>1&&Math.abs(h[0]-h[1])*U<cw*r*0.3){var tp=Math.max(h[0],h[1]),sn=Math.ceil((cw*r+GAP)/U);f.style.gridColumn='1 / -1';f.style.gridRow=(tp+1)+' / span '+sn;f.style.justifySelf='center';f.style.width=cw+'px';return;}
      var c=h[1]<h[0]?1:0,span=Math.ceil((cw*r+GAP)/U);
      f.style.gridColumn=String(c+1);f.style.gridRow=(h[c]+1)+' / span '+span;h[c]+=span;
    });
  }
  function all(){grids.forEach(pack);}
  var tm;function soon(){clearTimeout(tm);tm=setTimeout(all,60);}
  grids.forEach(function(g){[].slice.call(g.querySelectorAll('img')).forEach(function(im){if(!im.complete)im.addEventListener('load',soon);});});
  all();addEventListener('resize',soon);addEventListener('load',all);
  document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.views'))setTimeout(all,30);});
  if(PH.addEventListener)PH.addEventListener('change',all);
})();

/* coding page, phone only: a tip that the demos need a computer (shown each visit, closes on tap) */
(function(){var t=document.getElementById('ptip');if(!t)return;
  if(!matchMedia('(max-width:820px)').matches&&!matchMedia('(hover:none)').matches)return;
  setTimeout(function(){t.classList.add('on');},700);
  t.addEventListener('click',function(e){if(e.target===t||e.target.closest('.ptip-x'))t.classList.remove('on');});
})();

/* video previews: silent loop until clicked, then the full video with sound and controls */
(function(){
  var vps=[].slice.call(document.querySelectorAll('.vp'));
  if(!vps.length) return;
  function go(vp){
    if(vp.classList.contains('on')) return;
    var v=vp.querySelector('video');
    vp.classList.add('on'); vp.removeAttribute('role'); vp.removeAttribute('tabindex');
    v.loop=false; v.muted=false; v.removeAttribute('loop'); v.removeAttribute('muted'); v.removeAttribute('autoplay');
    /* only one full video at a time: any other one that is open goes back to its preview */
    [].forEach.call(document.querySelectorAll('.vp.on'),function(o){ if(o!==vp) back(o); });
    if(!v.dataset.loop) v.dataset.loop=v.getAttribute('src');
    v.controls=true; v.src=v.dataset.full; v.load();
    var p=v.play(); if(p&&p.catch) p.catch(function(){});
    if(!v._idle){ v._idle=true;
      /* left paused (or finished) for 4 seconds: go back to the silent looping preview */
      var tm=null, clr=function(){ if(tm){clearTimeout(tm);tm=null;} };
      v.addEventListener('pause',function(){ if(!vp.classList.contains('on')||v.seeking) return; clr(); tm=setTimeout(function(){ if(v.paused&&vp.classList.contains('on')&&document.fullscreenElement!==v) back(vp); },4000); });
      ['play','playing','seeking'].forEach(function(ev){ v.addEventListener(ev,clr); });
    }
  }
  function back(vp){
    var v=vp.querySelector('video');
    vp.classList.remove('on'); vp.setAttribute('role','button'); vp.setAttribute('tabindex','0');
    v.controls=false; v.muted=true; v.loop=true; v.setAttribute('muted',''); v.setAttribute('loop','');
    v.src=v.dataset.loop; v.load();
    var p=v.play(); if(p&&p.catch) p.catch(function(){});
  }
  vps.forEach(function(vp){
    vp.addEventListener('click',function(){go(vp);});
    vp.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){e.preventDefault();go(vp);} });
  });
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      var vp=e.target, v=vp.querySelector('video');
      if(vp.classList.contains('on')){ if(!e.isIntersecting) v.pause(); return; }
      if(e.isIntersecting){var p=v.play(); if(p&&p.catch) p.catch(function(){});} else v.pause();
    });},{rootMargin:'200px'});
    vps.forEach(function(vp){io.observe(vp);});
  }
})();

/* phone only: the homepage work carousel blurs and fades on scroll, like the title */
(function(){var wk=document.querySelector('.wk');if(!wk||(typeof REDUCED!=='undefined'&&REDUCED))return;
  var mq=matchMedia('(max-width:820px)');
  function f(){if(!mq.matches){wk.style.filter='';wk.style.opacity='';return;}
    /* starts later than the title, and blurs more softly */
    var t=Math.min(1,Math.max(0,(scrollY-innerHeight*0.3)/(innerHeight*0.9))),b=t*4;wk.style.filter=b>0.5?'blur('+b+'px)':'';wk.style.opacity=1-t;}
  addEventListener('scroll',f,{passive:true});addEventListener('resize',f);f();})();
