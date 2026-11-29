/* Standalone motion for the three SeedSync showcase captions only.
   Does not manage videos, carousels, dialogs, mobile menu, or existing scroll effects. */
(() => {
  'use strict';
  const scenes = Array.from(document.querySelectorAll('.showcase-hero, .showcase-middle, .showcase-last'));
  if (!scenes.length) return;

  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const syncPreference = () => root.classList.toggle('showcase-reduced-motion', reducedMotion.matches);
  syncPreference();

  if (typeof reducedMotion.addEventListener === 'function') {
    reducedMotion.addEventListener('change', syncPreference);
  } else if (typeof reducedMotion.addListener === 'function') {
    reducedMotion.addListener(syncPreference);
  }

  const reveal = scene => scene.classList.add('is-in-view');

  // Preserve readable copy in browsers that do not support observation.
  if (!('IntersectionObserver' in window)) {
    scenes.forEach(reveal);
  } else {
    const observer = new IntersectionObserver((entries, current) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        reveal(entry.target);
        current.unobserve(entry.target);
      }
    }, { threshold: 0.13, rootMargin: '0px 0px -6% 0px' });
    scenes.forEach(scene => observer.observe(scene));
  }

  root.classList.add('showcase-scenes-ready');

  // The bar belongs to the first scene only, and reflects scrolling through that scene.
  const hero = document.querySelector('.showcase-hero');
  const progress = document.getElementById('showcaseHeroProgress');
  if (!hero || !progress) return;

  let queued = false;
  const updateProgress = () => {
    queued = false;
    const rect = hero.getBoundingClientRect();
    const distance = Math.max(1, hero.offsetHeight - Math.min(window.innerHeight * .15, 130));
    const fraction = Math.max(0, Math.min(1, -rect.top / distance));
    progress.style.width = (fraction * 100).toFixed(1) + '%';
  };
  const scheduleProgress = () => {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(updateProgress);
  };

  window.addEventListener('scroll', scheduleProgress, { passive: true });
  window.addEventListener('resize', scheduleProgress, { passive: true });
  scheduleProgress();
})();
