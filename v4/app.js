(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var els = [].slice.call(document.querySelectorAll('.cover__h, .cover__lead, .cover__fig, .list li, .plates figure, .tbl, .cols, .split, .facts, .steps li, .cd, .map'));
  els.forEach(function(el){ el.classList.add('rv'); });
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(function(el){ el.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function(en){
    en.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {rootMargin:'0px 0px -5% 0px', threshold:.08});
  els.forEach(function(el){ io.observe(el); });
})();
