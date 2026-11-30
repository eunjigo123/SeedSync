/* B / middle.mp4 viewport inset only
   Read the actual fixed header height without changing video playback,
   scene animations, navigation, or the A/C scenes */
(() => {
  'use strict';

  const init = () => {
    const middle = document.querySelector('#middle-scene.showcase-middle');
    const header = document.querySelector('#header');
    if (!middle || !header) return;

    let frame = 0;
    let lastHeight = -1;

    const updateHeaderInset = () => {
      frame = 0;
      const measured = Math.ceil(header.getBoundingClientRect().height);
      if (!Number.isFinite(measured) || measured <= 0 || measured === lastHeight) return;
      lastHeight = measured;
      middle.style.setProperty('--showcase-b-header-height', measured + 'px');
    };

    const scheduleUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(updateHeaderInset);
    };

    updateHeaderInset();

    if ('ResizeObserver' in window) {
      const resizeObserver = new ResizeObserver(scheduleUpdate);
      resizeObserver.observe(header);
    }

    window.addEventListener('resize', scheduleUpdate, { passive: true });
    window.visualViewport?.addEventListener('resize', scheduleUpdate, { passive: true });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
