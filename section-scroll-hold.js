/* One scroll beat for the B video and Custom Configuration
   Uses sticky positioning, never traps wheel/touch input or changes video playback */
(() => {
  'use strict';

  const init = () => {
    const tracks = [
      document.querySelector('[data-scroll-hold="middle"]'),
      document.querySelector('[data-scroll-hold="configuration"]')
    ];
    if (tracks.some((track) => !track)) return;

    const eligible = window.matchMedia(
      '(min-width: 1101px) and (min-height: 740px) and (prefers-reduced-motion: no-preference)'
    );
    let resizeFrame = 0;
    let scrollFrame = 0;

    const updateHoldState = () => {
      scrollFrame = 0;
      for (const track of tracks) {
        if (!track.classList.contains('is-scroll-pinned')) {
          track.classList.remove('is-holding');
          continue;
        }
        const box = track.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const active = box.top <= 0 && box.bottom > viewportHeight;
        track.classList.toggle('is-holding', active);
      }
    };

    const scheduleHoldState = () => {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(updateHoldState);
    };

    const sync = () => {
      resizeFrame = 0;
      tracks.forEach((track) => track.classList.remove('is-scroll-pinned', 'is-holding'));
      if (eligible.matches) {
        const availableHeight = window.innerHeight;
        for (const track of tracks) {
          const scene = track.firstElementChild;
          if (!scene) continue;
          // Never pin a panel whose contents would be cut off
          if (scene.scrollHeight <= availableHeight + 2) {
            track.classList.add('is-scroll-pinned');
          }
        }
      }
      scheduleHoldState();
    };

    const scheduleSync = () => {
      if (resizeFrame) return;
      resizeFrame = window.requestAnimationFrame(sync);
    };

    sync();
    window.addEventListener('resize', scheduleSync, { passive: true });
    window.addEventListener('scroll', scheduleHoldState, { passive: true });
    window.visualViewport?.addEventListener('resize', scheduleSync, { passive: true });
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
