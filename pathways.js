/* SeedSync | Two Ways to Start
   Header-aware, one-beat sticky section without intercepting scrolling
   The controller is isolated from B, custom configuration and Growers */
(() => {
  'use strict';

  const init = () => {
    const track = document.querySelector('[data-pathways-hold]');
    const section = track?.querySelector('#value.pathways-section');
    const header = document.querySelector('#header');
    if (!track || !section) return;

    const panels = Array.from(section.querySelectorAll('.pathways-panel'));
    const eligible = window.matchMedia(
      '(min-width: 1101px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)'
    );
    let layoutFrame = 0;
    let scrollFrame = 0;

    const measureHeader = () => {
      const height = Math.ceil(header?.getBoundingClientRect().height || 78);
      if (Number.isFinite(height) && height > 0) {
        section.style.setProperty('--pathways-header-height', height + 'px');
      }
    };

    const updateHold = () => {
      scrollFrame = 0;
      if (!track.classList.contains('is-scroll-pinned')) {
        track.classList.remove('is-holding');
        return;
      }
      const rect = track.getBoundingClientRect();
      track.classList.toggle('is-holding', rect.top <= 0 && rect.bottom > window.innerHeight);
    };

    const scheduleHold = () => {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(updateHold);
    };

    const sync = () => {
      layoutFrame = 0;
      track.classList.remove('is-scroll-pinned', 'is-holding');
      measureHeader();

      // The viewport-sized design is now compact enough to keep both
      // services, statuses, and links visible. Activate the one-beat sticky
      // hold directly instead of rejecting it because of scrollHeight or
      // transient font/layout measurements during initial rendering.
      if (eligible.matches && panels.length === 2) {
        track.classList.add('is-scroll-pinned');
      }
      scheduleHold();
    };

    const scheduleSync = () => {
      if (layoutFrame) return;
      layoutFrame = window.requestAnimationFrame(sync);
    };

    sync();
    window.addEventListener('scroll', scheduleHold, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });
    window.visualViewport?.addEventListener('resize', scheduleSync, { passive: true });

    if (header && 'ResizeObserver' in window) {
      const observer = new ResizeObserver(scheduleSync);
      observer.observe(header);
    }
    if (typeof eligible.addEventListener === 'function') {
      eligible.addEventListener('change', scheduleSync);
    } else if (typeof eligible.addListener === 'function') {
      eligible.addListener(scheduleSync);
    }
    document.fonts?.ready.then(scheduleSync).catch(() => {});
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
