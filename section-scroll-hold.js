/* One scroll beat for the B video and Custom Configuration
   Uses sticky positioning, never traps wheel/touch input or changes video playback */
(() => {
  'use strict';

  const init = () => {
    const tracks = [
      document.querySelector('[data-scroll-hold="middle"]'),
      document.querySelector('[data-scroll-hold="configuration"]'),
      document.querySelector('[data-scroll-hold="growers"]')
    ];
    for(let i=tracks.length-1;i>=0;i--) if(!tracks[i]) tracks.splice(i,1);

    const eligible = window.matchMedia(
      '(min-width: 1101px) and (min-height: 740px) and (prefers-reduced-motion: no-preference)'
    );
    const growersEligible = window.matchMedia(
      '(min-width: 1101px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)'
    );
    let resizeFrame = 0;
    let scrollFrame = 0;
    const growers = document.querySelector('#growers.growers-section');
    const siteHeader = document.querySelector('#header');

    const updateGrowersHeaderInset = () => {
      if (!growers || !siteHeader) return;
      const measured = Math.ceil(siteHeader.getBoundingClientRect().height);
      if (measured > 0 && Number.isFinite(measured)) {
        growers.style.setProperty('--growers-header-height', measured + 'px');
      }
    };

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
      updateGrowersHeaderInset();
      if (eligible.matches) {
        const availableHeight = window.innerHeight;
        for (const track of tracks) {
          const scene = track.firstElementChild;
          if (!scene) continue;

          if (track.dataset.scrollHold === 'configuration') {
            // The section's scrollHeight can exceed 100svh because of flex
            // centering and margins even when its actual content fits
            // Measure the content box plus the section's real padding instead
            const content = scene.querySelector('.configuration-shell');
            const styles = window.getComputedStyle(scene);
            const paddingTop = parseFloat(styles.paddingTop) || 0;
            const paddingBottom = parseFloat(styles.paddingBottom) || 0;
            const contentHeight = content?.getBoundingClientRect().height || 0;
            const requiredHeight = contentHeight + paddingTop + paddingBottom;

            // Keep the no-clipping guarantee for compact laptop windows
            if (content && requiredHeight <= availableHeight + 2) {
              track.classList.add('is-scroll-pinned');
            }
          } else if (track.dataset.scrollHold === 'growers') {
            // Desktop growers layout is sized to one full viewport
            // Do not silently cancel its sticky beat on marginal font measurements
            if (growersEligible.matches) {
              track.classList.add('is-scroll-pinned');
            }
          } else {
            // Keep the existing B-video eligibility logic unchanged
            if (scene.scrollHeight <= availableHeight + 2) {
              track.classList.add('is-scroll-pinned');
            }
          }
        }
      }
      // The Growers panel is intentionally enabled from 700px high
      // even when B and Custom Configuration keep their 740px threshold
      if (!eligible.matches && growersEligible.matches) {
        const growerTrack = tracks.find((track) => track.dataset.scrollHold === 'growers');
        growerTrack?.classList.add('is-scroll-pinned');
      }
      // Middle video has its own eligibility; decorative video overflow is not content overflow.
      const middleTrack=tracks.find(track=>track.dataset.scrollHold==='middle');
      if(middleTrack){
        middleTrack.classList.remove('is-scroll-pinned');
        const scene=middleTrack.firstElementChild;
        const copy=scene?.querySelector('.showcase-middle-content');
        const middleEligible=window.matchMedia('(min-width:1101px) and (min-height:600px) and (prefers-reduced-motion:no-preference)').matches;
        if(middleEligible&&scene&&copy){
          const inset=Math.ceil(siteHeader?.getBoundingClientRect().height||78);
          const style=getComputedStyle(scene);
          const required=copy.scrollHeight+inset+(parseFloat(style.paddingBottom)||0);
          if(required<=window.innerHeight+2) middleTrack.classList.add('is-scroll-pinned');
        }
      }
      // Configuration is independently eligible on smaller desktop viewports.
      const configuration=tracks.find(track=>track.dataset.scrollHold==='configuration');
      if(configuration){
        configuration.classList.remove('is-scroll-pinned');
        const scene=configuration.firstElementChild;
        const inset=Math.ceil(siteHeader?.getBoundingClientRect().height||78);
        configuration.style.setProperty('--configuration-header',inset+'px');
        const available=window.innerHeight-inset;
        const content=scene?.querySelector('.configuration-shell');
        if(scene&&content&&window.matchMedia('(min-width:1101px) and (min-height:600px) and (prefers-reduced-motion:no-preference)').matches){
          const style=getComputedStyle(scene);
          const needed=content.offsetHeight+(parseFloat(style.paddingTop)||0)+(parseFloat(style.paddingBottom)||0);
          if(needed<=available-2)configuration.classList.add('is-scroll-pinned');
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
    if (siteHeader && 'ResizeObserver' in window) {
      const headerResizeObserver = new ResizeObserver(scheduleSync);
      headerResizeObserver.observe(siteHeader);
    }
    if (typeof eligible.addEventListener === 'function') {
      eligible.addEventListener('change', scheduleSync);
    } else if (typeof eligible.addListener === 'function') {
      eligible.addListener(scheduleSync);
    }
    if (typeof growersEligible.addEventListener === 'function') {
      growersEligible.addEventListener('change', scheduleSync);
    } else if (typeof growersEligible.addListener === 'function') {
      growersEligible.addListener(scheduleSync);
    }
    document.fonts?.ready.then(scheduleSync).catch(() => {});
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();


/* Independent research stage holds; measure the actual crop stage rows. */
(() => {
  const init = () => {
    const tracks = [...document.querySelectorAll('.research-hold')];
    const header = document.querySelector('#header');
    const eligible = matchMedia('(min-width:1101px) and (min-height:700px) and (prefers-reduced-motion:no-preference)');
    const desktop = matchMedia('(min-width:1101px) and (min-height:600px)');
    const motion = matchMedia('(prefers-reduced-motion:no-preference)');
    let frame = 0;
    const px = v => parseFloat(v) || 0;
    const fitCrop = (scene, available) => {
      const track = scene.querySelector('.crop-track');
      const card = track?.querySelector('.crop-card');
      if (!card) return;
      const style = getComputedStyle(scene);
      const innerWidth = scene.clientWidth - px(style.paddingLeft) - px(style.paddingRight);
      const maxWidth = Math.min(innerWidth, 1320);
      if (maxWidth <= 0) return;
      scene.style.setProperty('--research-content-width', maxWidth + 'px');
      const fits = () => {
        const s = getComputedStyle(scene);
        const children = [...scene.children].filter(el => getComputedStyle(el).display !== 'none');
        const total = children.reduce((sum, el) => {
          const t = getComputedStyle(el);
          return sum + el.offsetHeight + px(t.marginTop) + px(t.marginBottom);
        }, 0) + Math.max(0,children.length-1)*px(s.rowGap) + px(s.paddingTop)+px(s.paddingBottom)+px(s.borderTopWidth)+px(s.borderBottomWidth);
        return total <= available - 8;
      };
      let low = Math.min(650,maxWidth), high = maxWidth;
      scene.style.setProperty('--research-content-width', low+'px');
      if (!fits()) return;
      for(let n=0;n<10;n++){
        const mid = (low+high)/2;
        scene.style.setProperty('--research-content-width',mid+'px');
        if(fits()) low=mid; else high=mid;
      }
      scene.style.setProperty('--research-content-width',Math.floor(low)+'px');
    };
    const fitExtra = (scene, available, kind) => {
      const s = getComputedStyle(scene);
      const width = Math.min(1320, scene.clientWidth - px(s.paddingLeft) - px(s.paddingRight));
      const property = kind === 'equipment' ? '--equipment-width' : '--interview-photo-height';
      scene.style.removeProperty(property);
      if(width <= 0) return;
      const fits = () => {
        const style = getComputedStyle(scene);
        const children = [...scene.children].filter(el => getComputedStyle(el).display !== 'none');
        const total = children.reduce((sum,el) => {
          const t = getComputedStyle(el);
          return sum + el.offsetHeight + px(t.marginTop) + px(t.marginBottom);
        },0) + Math.max(0,children.length-1)*px(style.rowGap) + px(style.paddingTop)+px(style.paddingBottom)+px(style.borderTopWidth)+px(style.borderBottomWidth);
        return total <= available - 6;
      };
      let high = kind === 'equipment' ? width : Math.min(available, width*.65/1.25);
      let low = Math.min(high,kind === 'equipment' ? 580 : 140);
      scene.style.setProperty(property,low+'px');
      if(!fits()) return;
      for(let n=0;n<12;n++){
        const mid=(low+high)/2;
        scene.style.setProperty(property,mid+'px');
        if(fits()) low=mid;else high=mid;
      }
      scene.style.setProperty(property,Math.floor(low)+'px');
    };
    const sync = () => {
      frame = 0;
      const inset = Math.ceil(header?.getBoundingClientRect().height || 78);
      for (const track of tracks) {
        const scene = track.firstElementChild;
        if (!scene) continue;
        track.classList.remove('is-scroll-pinned');
        track.style.setProperty('--research-header', inset + 'px');
        const available = window.innerHeight - inset;
        if(track.dataset.researchHold === 'closing'){
          const inner=scene.querySelector('.showcase-last-inner');
          const style=getComputedStyle(scene);
          const needed=(inner?.offsetHeight || 0)+px(style.paddingTop)+px(style.paddingBottom);
          if(desktop.matches && motion.matches && inner && needed <= window.innerHeight + 2) track.classList.add('is-scroll-pinned');
          continue;
        }
        const crop = scene.id === 'crop-data';
        if(crop){
          scene.style.removeProperty('--research-content-width');
          if(desktop.matches) fitCrop(scene,available);
        }
        const kind=track.dataset.researchHold;
        const extra=kind==='equipment'||kind==='interviews';
        if(extra){
          scene.style.removeProperty(kind==='equipment'?'--equipment-width':'--interview-photo-height');
          if(desktop.matches) fitExtra(scene,available,kind);
        }
        if (!((crop || extra) ? desktop.matches && motion.matches : eligible.matches)) continue;
        if (scene.offsetHeight <= available + 2 && scene.scrollHeight <= available + 2) track.classList.add('is-scroll-pinned');
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(sync); };
    schedule();
    window.addEventListener('resize',schedule,{passive:true});
    window.addEventListener('load',schedule,{once:true});
    window.visualViewport?.addEventListener('resize',schedule,{passive:true});
    [eligible,desktop,motion].forEach(m=>m.addEventListener?.('change',schedule));
    if (header && 'ResizeObserver' in window) new ResizeObserver(schedule).observe(header);
    document.fonts?.ready.then(schedule).catch(()=>{});
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();
