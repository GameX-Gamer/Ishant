import gsap from 'gsap';
import { CONFIG } from '../config.js';
import { sound } from '../components/audio.js';
import { prefersReducedMotion } from '../components/transitions.js';

export function renderFinalDrop(container, { goTo }) {
  const { finalDrop } = CONFIG;

  container.innerHTML = `
    <section class="scene final-drop" aria-label="The Final Drop Reveal">
      <div class="final-drop__inner">
        <div class="final-drop__teasers">
          ${finalDrop.teasers.map((t) => `<div class="final-drop__teaser">${t}</div>`).join('')}
        </div>

        <div class="final-drop__artifact" id="final-drop-frame" aria-label="Abstract placeholder for the combined squad photo frame">
          ${
            finalDrop.photo
              ? `<img src="${finalDrop.photo}" alt="Combined squad photo frame" style="width:100%;height:100%;object-fit:contain;" />`
              : `<div class="final-drop__frame-inner">
            <span class="pill" style="background:var(--lime);border-color:var(--ink);">${finalDrop.badge}</span>
            <div class="final-drop__frame-grid">
              <span>01</span>
              <span>02</span>
              <span>03</span>
              <span>04</span>
            </div>
            <span style="font-family:var(--font-label);letter-spacing:0.12em;font-size:0.95rem;opacity:0.8;">
              COLLECTIVE FRAME // REVEAL IN PERSON
            </span>
          </div>`
          }
        </div>

        <h1 class="final-drop__title">${finalDrop.title}</h1>
        <p class="final-drop__tagline">${finalDrop.tagline}</p>
        <p class="final-drop__sub">${finalDrop.subnote}</p>

        <button type="button" class="btn btn--lime" id="final-drop-next">CONTINUE →</button>
      </div>
    </section>
  `;

  const frame = container.querySelector('#final-drop-frame');
  const onMove = (e) => {
    if (prefersReducedMotion() || window.innerWidth < 768) return;
    const x = (e.clientX / window.innerWidth - 0.5) * 18;
    const y = (e.clientY / window.innerHeight - 0.5) * -14;
    gsap.to(frame, { rotateY: x, rotateX: y, duration: 0.45, ease: 'power2.out' });
  };
  window.addEventListener('pointermove', onMove);

  const tl = gsap.timeline();
  if (!prefersReducedMotion()) {
    tl.from('.final-drop__teaser', { y: 18, opacity: 0, stagger: 0.45, duration: 0.45, ease: 'power2.out' })
      .from(frame, { scale: 0.72, opacity: 0, rotateY: -22, duration: 0.7, ease: 'back.out(1.4)' }, '-=0.1')
      .from('.final-drop__title, .final-drop__tagline, .final-drop__sub', {
        y: 22,
        opacity: 0,
        stagger: 0.14,
        duration: 0.45,
        ease: 'power2.out'
      }, '-=0.25');
  }

  sound.play('chord');

  container.querySelector('#final-drop-next').addEventListener('click', () => {
    sound.play('click');
    goTo('finale');
  });

  return () => {
    tl.kill();
    window.removeEventListener('pointermove', onMove);
  };
}
