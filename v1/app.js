(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hdr = document.getElementById('hdr');
  function onScroll(){ if(hdr) hdr.classList.toggle('is-stuck', window.scrollY > 40); }
  onScroll(); addEventListener('scroll', onScroll, {passive:true});

  var items = document.querySelectorAll('[data-rev]');
  var heroBits = document.querySelectorAll('.hero h1 .l>span, .hero .kicker, .hero .lede, .hero .acts');

  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function(el){ el.classList.add('in'); });
    heroBits.forEach(function(el){ el.classList.add('in'); });
    return;
  }
  heroBits.forEach(function(el, i){ setTimeout(function(){ el.classList.add('in'); }, 180 + i*130); });

  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (!e.isIntersecting) return;
      var d = +(e.target.dataset.delay || 0);
      setTimeout(function(){ e.target.classList.add('in'); }, d*90);
      io.unobserve(e.target);
    });
  }, {rootMargin:'0px 0px -8% 0px', threshold:.12});
  items.forEach(function(el){ io.observe(el); });

  // gentle hero parallax
  var bg = document.querySelector('.hero__bg img');
  if (bg) {
    var raf = null;
    addEventListener('scroll', function(){
      if (raf) return;
      raf = requestAnimationFrame(function(){
        raf = null;
        var y = Math.min(window.scrollY, 900);
        bg.style.transform = 'translate3d(0,' + (y * 0.16).toFixed(1) + 'px,0)';
      });
    }, {passive:true});
  }

  // drawer
  var burger = document.getElementById('burger'), drawer = document.getElementById('drawer');
  if (burger && drawer) {
    var toggle = function(open){
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
      drawer.classList.toggle('is-open', open);
      document.body.classList.toggle('is-locked', open);
    };
    burger.addEventListener('click', function(){ toggle(!drawer.classList.contains('is-open')); });
    drawer.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ toggle(false); }); });
    addEventListener('keydown', function(e){ if (e.key === 'Escape' && drawer.classList.contains('is-open')) toggle(false); });
  }
})();
