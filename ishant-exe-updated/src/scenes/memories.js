import gsap from 'gsap';
import { CONFIG } from '../config.js';
import { sound } from '../components/audio.js';
import { prefersReducedMotion } from '../components/transitions.js';

export function renderMemories(container, { goTo }) {
  const { memories } = CONFIG;
  let activeIdx = 0;

  container.innerHTML = `
    <section class="scene memories" aria-label="Chapter 03 — The Memories">
      <div class="memories__inner">
        <header class="memories__header">
          <div class="memories__eyebrow">${memories.eyebrow}</div>
          <h1 class="memories__title">${memories.title}</h1>
          <p class="memories__anchor">“${memories.anchorLine}”</p>
          <span class="memories__draft">${memories.note}</span>
        </header>

        <div class="route-rail" aria-label="Four stop drop-off journey">
          <div class="route-rail__line" aria-hidden="true">
            <div class="route-rail__fill" id="route-fill"></div>
          </div>
          <div class="route-rail__stops">
            ${memories.stops
              .map(
                (stop, i) => `
                <button type="button" class="route-stop ${i === 0 ? 'is-active' : ''}" data-stop="${i}" aria-label="Stop ${stop.number}: ${stop.name}">
                  <span class="route-stop__node">${stop.number}</span>
                  <span class="route-stop__name">${stop.name}</span>
                  <span class="route-stop__role">${stop.role}</span>
                </button>
              `
              )
              .join('')}
          </div>
        </div>

        <article class="stop-stage" id="stop-stage" aria-live="polite"></article>

        <div class="memories__footer">
          <span class="pill" style="background:var(--cream);">STOP ORDER: 1. ISHANT → 2. RUDRA → 3. रोशन → 4. GX ART</span>
          <button type="button" class="btn btn--orange" id="memories-next">OPEN BHAI KI DUKAAN™ →</button>
        </div>
      </div>
    </section>
  `;

  const fillEl = container.querySelector('#route-fill');
  const stageEl = container.querySelector('#stop-stage');
  const stopButtons = Array.from(container.querySelectorAll('.route-stop'));

  const renderStop = (idx, animate = true) => {
    activeIdx = idx;
    const stop = memories.stops[idx];
    const pct = (idx / (memories.stops.length - 1)) * 100;
    fillEl.style.width = `${pct}%`;

    stopButtons.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === idx);
      btn.classList.toggle('is-visited', i < idx);
    });

    stageEl.innerHTML = `
      <div class="stop-stage__photo">
        ${
          stop.photo
            ? `<img src="${stop.photo}" alt="${stop.name} memory photo" loading="lazy" />`
            : `<span class="stop-stage__photo-num">${stop.number}</span>`
        }
        <span class="stop-stage__slot">${stop.slotLabel}</span>
      </div>
      <div>
        <div class="stop-stage__index">STOP ${stop.number} OF 04 // ${stop.role}</div>
        <h2 class="stop-stage__name">${stop.name}</h2>
        <p class="stop-stage__caption">${stop.caption}</p>
        <div class="stop-stage__nav">
          <button type="button" class="btn btn--sm" data-nav="prev" ${idx === 0 ? 'disabled' : ''}>← PREV STOP</button>
          <button type="button" class="btn btn--sm btn--blue" data-nav="next" ${
            idx === memories.stops.length - 1 ? 'disabled' : ''
          }>NEXT STOP →</button>
        </div>
      </div>
    `;

    stageEl.querySelector('[data-nav="prev"]')?.addEventListener('click', () => {
      sound.play('click');
      renderStop(Math.max(0, activeIdx - 1));
    });
    stageEl.querySelector('[data-nav="next"]')?.addEventListener('click', () => {
      sound.play('pop');
      renderStop(Math.min(memories.stops.length - 1, activeIdx + 1));
    });

    if (animate && !prefersReducedMotion()) {
      gsap.fromTo(stageEl, { y: 12, opacity: 0.35 }, { y: 0, opacity: 1, duration: 0.32, ease: 'power2.out' });
    }
  };

  stopButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.stop);
      sound.play('pop');
      renderStop(idx);
    });
  });

  renderStop(0, false);
  sound.play('chord');

  container.querySelector('#memories-next').addEventListener('click', () => {
    sound.play('stamp');
    goTo('shop');
  });

  if (!prefersReducedMotion()) {
    gsap.from('.memories__header, .route-rail, #stop-stage', {
      y: 22,
      opacity: 0,
      stagger: 0.1,
      duration: 0.5,
      ease: 'power2.out'
    });
  }

  return () => {};
}
