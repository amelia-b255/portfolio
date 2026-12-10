/* Scroll drift, site-wide. Pictures move a few pixels against the page as it
   scrolls, neighbours in opposite directions, so the layout feels like loose
   prints rather than a fixed grid. Uses the CSS `translate` property, which is
   separate from `transform`, so it never fights the stack decks, hover scales
   or reveal animations. Pointer laptops only; off for reduced motion. */
(function(){
  if(window.RD_TOUCH) return;
  if(!window.matchMedia('(min-width:821px) and (hover:hover)').matches) return;
  if(window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  if(!('IntersectionObserver' in window) || !CSS.supports('translate','0 1px')) return;
  /* selector, how far it may travel (px either way) */
  var RULES=[
    ['.film-collage .fc-back',-42,'var'],['.film-collage .fc-front',32,'var'],
    ['.about-photo',16],['.bcards',12],
    ['figure.feature',16],['.vidwrap video',10],
    ['.gallery.stack-mode',14,'deck'],
    ['.gallery:not(.icons) > figure',7,'fig'],
    ['.shop-card',7]
  ];
  var items=[], live=[];
  RULES.forEach(function(r){
    [].slice.call(document.querySelectorAll(r[0])).forEach(function(el,i){
      if(el.__drift) return; el.__drift=1;
      var amp=r[1]; if(r[2]!=='var' && i%2) amp=-amp;
      items.push({el:el,amp:amp,kind:r[2]||''});
    });
  });
  /* decks are matched while in stack view; a gallery switched to stack later
     is picked up here because the class is read on every frame */
  [].slice.call(document.querySelectorAll('.gallery:not(.icons)')).forEach(function(g,i){
    if(g.__drift) return; g.__drift=1;
    items.push({el:g,amp:i%2?-14:14,kind:'deck'});
  });
  if(!items.length) return;
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ e.target.__on=e.isIntersecting; });
    live=items.filter(function(it){ return it.el.__on; });
    kick();
  },{rootMargin:'120px 0px'});
  items.forEach(function(it){ io.observe(it.el); });
  var tick=false;
  function kick(){ if(!tick){ tick=true; requestAnimationFrame(run); } }
  function run(){
    tick=false;
    var vh=window.innerHeight;
    for(var i=0;i<live.length;i++){
      var it=live[i], el=it.el, on=true;
      if(it.kind==='deck') on=el.classList.contains('stack-mode');
      else if(it.kind==='fig') on=!el.parentNode.classList.contains('stack-mode');
      if(!on){ if(el.__py){ el.style.translate=''; el.__py=0; } continue; }
      var r=el.getBoundingClientRect();
      var t=((r.top-(el.__py||0)+r.height/2)-vh/2)/vh;   /* -0.5..0.5 across the window */
      t=Math.max(-1,Math.min(1,t));
      var py=Math.round(t*it.amp*10)/10;
      if(it.kind==='var'){ el.style.setProperty('--py',py+'px'); }
      else if(py!==el.__py){ el.style.translate='0 '+py+'px'; el.__py=py; }
    }
  }
  window.addEventListener('scroll',kick,{passive:true});
  window.addEventListener('resize',kick);
  document.addEventListener('click',function(){ setTimeout(kick,60); setTimeout(kick,700); });
  kick();
})();
