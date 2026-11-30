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
      '(min-width: 1101px) and (min-height: 740px) and (prefers-reduced-motion: no-preference)'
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

      if (eligible.matches && panels.length === 2) {
        const viewportHeight = window.innerHeight;

        // Measure what each panel actually needs, including measured header space
        // and the link. scrollHeight alone can include extra flex/grid space
        // even when all of the content fits one viewport.
        const fits = panels.every((panel) => {
          const headerContent = panel.firstElementChild;
          const serviceContent = panel.lastElementChild;
          if (!headerContent || !serviceContent) return false;

          const styles = window.getComputedStyle(panel);
          const top = parseFloat(styles.paddingTop) || 0;
          const bottom = parseFloat(styles.paddingBottom) || 0;
          const gap = parseFloat(styles.rowGap) || 0;
          const headerHeight = headerContent.getBoundingClientRect().height;
          const serviceHeight = serviceContent.getBoundingClientRect().height;
          const needed = top + bottom + gap + headerHeight + serviceHeight;

          return needed <= viewportHeight + 2;
        });

        if (fits) track.classList.add('is-scroll-pinned');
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
