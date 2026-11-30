/* SeedSync WHY NOW: one desktop sticky scroll beat, entry motion and price count-up
   No wheel trapping; pinning ends naturally inside #problem
   A/B/C videos and carousel controllers stay untouched */
(() => {
  'use strict';

  const init = () => {
    const sections = [...document.querySelectorAll('[data-why-now]')];
    if (sections.length !== 2) return;

    const counter = document.querySelector('#problem [data-wn-count]');
    const targetValue = Number(counter?.getAttribute('data-wn-count'));
    const finalText = Number.isFinite(targetValue) ? '+' + targetValue.toFixed(1) + '%' : null;

    const showFinalValue = () => {
      if (counter && finalText) counter.textContent = finalText;
    };

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      sections.forEach((section) => section.classList.add('is-entered'));
      showFinalValue();
      return;
    }

    sections.forEach((section) => {
      const elements = [...section.querySelectorAll('[data-wn-reveal]')];
      elements.forEach((element, index) => {
        element.style.setProperty('--wn-delay', String(Math.min(index, 5) * 115) + 'ms');
      });
      section.classList.add('is-enhanced');
    });

    /* The first WHY NOW occupies one full viewport, then stays pinned
       for a single short scroll beat before the second scene enters
       Enable only when the viewport has room and motion is permitted */
    const firstScene = sections.find((section) => section.id === 'problem');
    const canPin = window.matchMedia('(min-width: 901px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)');
    let pinFrameQueued = false;

    const syncPinProgress = () => {
      pinFrameQueued = false;
      if (!firstScene || !firstScene.classList.contains('is-scroll-pinned')) return;
      const rect = firstScene.getBoundingClientRect();
      const pinDistance = Math.max(1, firstScene.offsetHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / pinDistance));
      firstScene.style.setProperty('--wn-pin-progress', progress.toFixed(3));
      firstScene.classList.toggle('is-holding', rect.top <= 0 && rect.bottom > window.innerHeight);
    };

    const schedulePinSync = () => {
      if (pinFrameQueued) return;
      pinFrameQueued = true;
      window.requestAnimationFrame(syncPinProgress);
    };

    const syncPinAvailability = () => {
      if (!firstScene) return;
      const enabled = canPin.matches;
      firstScene.classList.toggle('is-scroll-pinned', enabled);
      if (!enabled) {
        firstScene.classList.remove('is-holding');
        firstScene.style.removeProperty('--wn-pin-progress');
      }
      schedulePinSync();
    };

    syncPinAvailability();
    if (typeof canPin.addEventListener === 'function') {
      canPin.addEventListener('change', syncPinAvailability);
    } else if (typeof canPin.addListener === 'function') {
      canPin.addListener(syncPinAvailability);
    }
    window.addEventListener('scroll', schedulePinSync, { passive: true });
    window.addEventListener('resize', schedulePinSync);

    /* OUR APPROACH occupies the complete viewport behind the fixed header
       and holds once before releasing to the next section
       Observe actual header size so there is no 70px bottom gap */
    const responseScene = sections.find((section) => section.id === 'problem-response');
    const responseStage = responseScene?.querySelector('.why-now-response-stage');
    let responseFrameQueued = false;

    const syncResponsePosition = () => {
      responseFrameQueued = false;
      if (!responseScene || !responseStage) return;
      const rect = responseScene.getBoundingClientRect();
      const viewport = window.innerHeight;
      if (rect.top < viewport && rect.bottom > -viewport) {
        const headerNode = document.querySelector('#header');
        const measuredHeader = Math.round(headerNode?.getBoundingClientRect().height || 70);
        responseScene.style.setProperty('--wn-header-height', String(measuredHeader) + 'px');
      }
      if (!responseScene.classList.contains('is-scroll-pinned')) return;
      const scrollBeat = Math.max(1, responseScene.offsetHeight - viewport);
      const progress = Math.max(0, Math.min(1, -rect.top / scrollBeat));
      responseScene.style.setProperty('--wn-response-progress', progress.toFixed(3));
      responseScene.classList.toggle('is-holding', rect.top <= 0 && rect.bottom > viewport);
    };

    const scheduleResponseSync = () => {
      if (responseFrameQueued) return;
      responseFrameQueued = true;
      window.requestAnimationFrame(syncResponsePosition);
    };

    const syncResponseAvailability = () => {
      if (!responseScene || !responseStage) return;
      const enabled = canPin.matches;
      responseScene.classList.toggle('is-scroll-pinned', enabled);
      if (!enabled) {
        responseScene.classList.remove('is-holding');
        responseScene.style.removeProperty('--wn-response-progress');
      }
      scheduleResponseSync();
    };

    syncResponseAvailability();
    if (typeof canPin.addEventListener === 'function') {
      canPin.addEventListener('change', syncResponseAvailability);
    } else if (typeof canPin.addListener === 'function') {
      canPin.addListener(syncResponseAvailability);
    }
    window.addEventListener('scroll', scheduleResponseSync, { passive: true });
    window.addEventListener('resize', scheduleResponseSync);

    let countStarted = false;
    const animateCount = () => {
      if (countStarted || !counter || !finalText) return;
      countStarted = true;
      const duration = 1450;
      let startedAt = null;

      const step = (now) => {
        if (startedAt === null) startedAt = now;
        const progress = Math.min(1, (now - startedAt) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = '+' + (targetValue * eased).toFixed(1) + '%';
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          showFinalValue();
        }
      };
      window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const section = entry.target;
        section.classList.add('is-entered');
        if (section.id === 'problem') animateCount();
        observer.unobserve(section);
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -10% 0px'
    });

    sections.forEach((section) => observer.observe(section));
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
