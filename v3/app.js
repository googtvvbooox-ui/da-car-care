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
  var cells = [].slice.call(document.querySelectorAll('.cell'));
  cells.forEach(function(el){ el.classList.add('rv'); });
  if (reduce || !('IntersectionObserver' in window)) { cells.forEach(function(el){ el.classList.add('in'); }); return; }

  var io = new IntersectionObserver(function(en){
    en.forEach(function(e){
      if (!e.isIntersecting) return;
      var i = cells.indexOf(e.target);
      e.target.style.transitionDelay = (Math.min(i, 6) * 45) + 'ms';
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, {rootMargin:'0px 0px -6% 0px', threshold:.1});
  cells.forEach(function(el){ io.observe(el); });

  // count-up stats
  var nums = [].slice.call(document.querySelectorAll('[data-count]'));
  var run = function(el){
    var target = +el.dataset.count, start = performance.now(), dur = 900;
    var tick = function(t){
      var p = Math.min(1, (t - start) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (!reduce && 'IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function(en){
      en.forEach(function(e){ if (e.isIntersecting) { run(e.target); io2.unobserve(e.target); } });
    }, {threshold:.6});
    nums.forEach(function(el){ io2.observe(el); });
  }
})();
