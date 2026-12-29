import gsap from 'gsap';
import { CONFIG } from '../config.js';
import { sound } from '../components/audio.js';
import { prefersReducedMotion, showToast } from '../components/transitions.js';

export function renderChaos(container, { goTo }) {
  const { chaos } = CONFIG;
  let noteIdx = 0;

  container.innerHTML = `
    <section class="scene chaos" aria-label="Chapter 02 — The Chaos">
      <div class="chaos__inner">
        <div class="chaos__hero">
          <div>
            <span class="chaos__eyebrow">${chaos.eyebrow}</span>
            <h1 class="chaos__title">${chaos.title}</h1>
            <p class="chaos__lead">${chaos.lead}</p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
            <button type="button" class="btn btn--orange" id="chaos-ping">TRIGGER BAKETI ⚡</button>
          </div>
        </div>

        <div class="chaos__quotes">
          ${chaos.featuredQuotes
            .map(
              (q) => `
              <article class="chaos__quote-card">
                <span class="chaos__quote-tag">${q.tag}</span>
                <h2 class="chaos__quote-text">“${q.quote}”</h2>
                <span class="chaos__quote-note">${q.note}</span>
              </article>
            `
            )
            .join('')}
        </div>

        <div class="chaos__counters" aria-label="Editable placeholder stats">
          ${chaos.counters
            .map(
              (c) => `
              <div class="chaos__counter">
                <div class="chaos__counter-val">${c.value}</div>
                <div class="chaos__counter-label">${c.label}</div>
                <div class="chaos__counter-note">${c.note}</div>
              </div>
            `
            )
            .join('')}
        </div>

        <div class="chaos__files-grid" aria-label="Interactive classified files">
          ${chaos.files
            .map(
              (f) => `
              <button type="button" class="case-file" data-file="${f.id}" aria-expanded="false">
                <div class="case-file__top">
                  <span class="case-file__code">${f.code}</span>
                  <span class="pill" style="background:var(--ink);color:var(--lime);border-color:var(--ink);">${f.stamp}</span>
                </div>
                <h3 class="case-file__title">${f.title}</h3>
                <span class="case-file__redacted">${f.redacted}</span>
                <p class="case-file__detail">${f.detail}</p>
                <span class="case-file__hint">Tap to declassify ↗</span>
              </button>
            `
            )
            .join('')}
        </div>

        <div class="chaos__footer">
          <span class="pill" style="background:var(--cream);">ALL FILES TAPPABLE • ZERO REAL EVIDENCE</span>
          <button type="button" class="btn btn--blue" id="chaos-next">PROCEED TO MEMORY LOG →</button>
        </div>
      </div>
    </section>
  `;

  // Random baketi notification button (with occasional crazy meme sound!)
  container.querySelector('#chaos-ping').addEventListener('click', () => {
    const isMemeMoment = noteIdx % 4 === 2;
    sound.play(isMemeMoment ? 'meme' : 'pop');
    const msg = chaos.notifications[noteIdx % chaos.notifications.length];
    noteIdx += 1;
    showToast(msg, noteIdx % 2 === 0 ? 'warn' : 'default', 3600);
    if (!prefersReducedMotion()) {
      gsap.fromTo(
        '.chaos__title',
        { x: -8, skewX: -6 },
        { x: 0, skewX: 0, duration: 0.28, ease: 'elastic.out(1, 0.4)' }
      );
    }
  });

  // Declassify file cards on tap/click
  container.querySelectorAll('.case-file').forEach((card) => {
    card.addEventListener('click', () => {
      const open = card.classList.toggle('is-open');
      card.setAttribute('aria-expanded', String(open));
      const hint = card.querySelector('.case-file__hint');
      hint.textContent = open ? 'Declassified (tap to hide)' : 'Tap to declassify ↗';
      sound.play(open ? 'stamp' : 'click');
      if (open && !prefersReducedMotion()) {
        gsap.fromTo(card, { scale: 0.97 }, { scale: 1, duration: 0.22, ease: 'back.out(2)' });
      }
    });
  });

  container.querySelector('#chaos-next').addEventListener('click', () => {
    sound.play('click');
    goTo('memories');
  });

  const tl = gsap.timeline();
  if (!prefersReducedMotion()) {
    tl.from('.chaos__title', { y: 40, opacity: 0, duration: 0.45, ease: 'power3.out' })
      .from('.chaos__quote-card', { y: 36, opacity: 0, stagger: 0.12, duration: 0.45, ease: 'back.out(1.4)' }, '-=0.2')
      .from('.chaos__counter', { y: 20, opacity: 0, stagger: 0.06, duration: 0.3, ease: 'power2.out' }, '-=0.25')
      .from('.case-file', { y: 24, opacity: 0, stagger: 0.08, duration: 0.35, ease: 'power2.out' }, '-=0.2');
  }

  return () => tl.kill();
}
