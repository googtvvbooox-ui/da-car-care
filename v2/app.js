(function(){
  var burger = document.getElementById('burger'), drawer = document.getElementById('drawer');
  if (burger && drawer) {
    var set = function(open){
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
      drawer.classList.toggle('is-open', open);
      document.body.classList.toggle('is-locked', open);
    };
    burger.addEventListener('click', function(){ set(!drawer.classList.contains('is-open')); });
    drawer.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ set(false); }); });
    addEventListener('keydown', function(e){ if (e.key === 'Escape') set(false); });
  }
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var els = [].slice.call(document.querySelectorAll('.about__t, .svc__list li, .gal__grid figure, .pr__table, .perks, .ctr figure, .ctr__dl, .proc__list li, .ct__dl, .strip'));
  els.forEach(function(el){ el.classList.add('rv'); });
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(function(el){ el.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function(en){
    en.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {rootMargin:'0px 0px -6% 0px', threshold:.1});
  els.forEach(function(el){ io.observe(el); });
})();
