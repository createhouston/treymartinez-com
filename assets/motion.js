/* treymartinez.com motion: GSAP + ScrollTrigger. Content is visible by default;
   nothing is hidden in CSS, so a failed CDN or JS leaves the page fully readable. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ambient glow layer + scroll progress bar (progress bar works without GSAP)
  var glow = document.createElement('div'); glow.className = 'glow'; glow.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(glow, document.body.firstChild);
  var bar = document.createElement('div'); bar.className = 'scroll-progress'; bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  function setBar(p) { bar.style.transform = 'scaleX(' + p.toFixed(4) + ')'; }
  function progress() {
    var d = document.documentElement, max = d.scrollHeight - window.innerHeight;
    return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  }
  if (!window.gsap || !window.ScrollTrigger) {
    var onScroll = function () { setBar(progress()); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: function (self) { setBar(self.progress); },
    onRefresh: function (self) { setBar(self.progress); }
  });

  if (reduce) return;

  // hero entrance
  var heroBits = gsap.utils.toArray('.hero > *, .page-title, main > .status, main > .lead, .count');
  if (heroBits.length) {
    gsap.fromTo(heroBits,
      { y: 22, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', stagger: 0.07, clearProps: 'transform,opacity' });
  }
  var nav = document.querySelector('.nav');
  if (nav) gsap.fromTo(nav, { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out', clearProps: 'transform,opacity' });

  // staggered reveals
  var revealSel = '.stage-head, .ladder, .way, .drops-link, .sec-head, .feature, .row, .rc, .sc, .proof, .news, .about, .suite, .shot, .vid, .yt, .ed, .suite-hero, .cta-card, .day, .ty-card, footer .f-top, footer .wordmark';
  var targets = gsap.utils.toArray(revealSel).filter(function (el) {
    return el.getBoundingClientRect().top > window.innerHeight * 0.92;
  });
  if (targets.length) {
    gsap.set(targets, { y: 24, opacity: 0 });
    ScrollTrigger.batch(targets, {
      start: 'top 92%',
      once: true,
      interval: 0.08,
      onEnter: function (batch) {
        gsap.to(batch, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', stagger: 0.08, overwrite: true, clearProps: 'transform,opacity' });
      }
    });
    // safety net: anything still hidden after 6s becomes visible
    setTimeout(function () {
      targets.forEach(function (el) {
        if (parseFloat(getComputedStyle(el).opacity) < 0.99) gsap.set(el, { clearProps: 'transform,opacity' });
      });
    }, 6000);
  }

  // subtle parallax drift on the glow
  gsap.to(glow, {
    yPercent: 12, ease: 'none',
    scrollTrigger: { start: 0, end: 'max', scrub: 0.6 }
  });
  var portrait = document.querySelector('.portrait img');
  if (portrait) {
    gsap.fromTo(portrait, { yPercent: -3, scale: 1.06 }, {
      yPercent: 3, scale: 1.06, ease: 'none',
      scrollTrigger: { trigger: '.portrait', start: 'top bottom', end: 'bottom top', scrub: 0.6 }
    });
  }

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
