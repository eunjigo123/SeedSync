/* SeedSync WHY NOW: isolated scroll entry motion and energy-price count-up
   No scroll locking and no changes to the A/B/C video or carousel controllers */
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
