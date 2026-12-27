import gsap from 'gsap';
import { CONFIG } from '../config.js';
import { sound } from '../components/audio.js';
import { prefersReducedMotion } from '../components/transitions.js';

export function renderIntro(container, { goTo }) {
  const { meta } = CONFIG;
  const titleChars = [...meta.project]
    .map((ch) =>
      ch === '.'
        ? `<span class="intro__title-char intro__title-dot">.</span>`
        : `<span class="intro__title-char">${ch}</span>`
    )
    .join('');

  container.innerHTML = `
    <section class="scene scene--no-hud intro" aria-label="Opening Prologue">
      <div class="intro__bg-grid" aria-hidden="true"></div>

      <div class="intro__top">
        <div class="intro__meta">
          <span><strong>SUBJECT:</strong>${meta.recipient}</span>
          <span><strong>CREATOR:</strong>${meta.creator}</span>
          <span><strong>STATUS:</strong>${meta.status}</span>
          <span><strong>VERSION:</strong>${meta.version}</span>
        </div>
        <div class="intro__sound-wrap">
          <button type="button" class="btn btn--sm btn--yellow" id="intro-sound-btn" aria-pressed="${sound.enabled}">
            ${sound.enabled ? 'SFX ON' : 'SOUND: MUTED'}
          </button>
        </div>
      </div>

      <div class="intro__center">
        <div class="intro__orb intro__orb--orange" aria-hidden="true"></div>
        <div class="intro__orb intro__orb--lime" aria-hidden="true"></div>
        <div class="intro__orb intro__orb--blue" aria-hidden="true"></div>

        <div>
          <p class="intro__script">belated birthday + farewell drop</p>
          <div class="intro__title-wrap" id="intro-tilt">
            <h1 class="intro__title" aria-label="${meta.project}">${titleChars}</h1>
            <span class="intro__badge">100% UNOFFICIAL</span>
          </div>
          <p class="intro__subtitle">${meta.subtitle}</p>
          <div class="intro__cta-wrap">
            <button type="button" class="btn btn--orange intro__cta" id="intro-start">
              [INITIATE EXPERIENCE]
            </button>
            <span class="intro__hint">headphones optional • baketi guaranteed</span>
          </div>
        </div>
      </div>

      <div class="intro__bottom">
        <span>SQUAD: ${CONFIG.friends.join(' / ').toUpperCase()}</span>
        <span>${meta.occasion.toUpperCase()}</span>
      </div>
    </section>
  `;

  const soundBtn = container.querySelector('#intro-sound-btn');
  const unsubSound = sound.onChange((enabled) => {
    soundBtn.setAttribute('aria-pressed', String(enabled));
    soundBtn.textContent = enabled ? 'SFX ON' : 'SOUND: MUTED';
  });
  soundBtn.addEventListener('click', () => sound.toggle());

  const startBtn = container.querySelector('#intro-start');
  const onStart = () => {
    sound.play('stamp');
    if (prefersReducedMotion()) {
      goTo('dtc');
      return;
    }
    startBtn.disabled = true;
    gsap.to(container.querySelectorAll('.intro__title-char'), {
      y: -26,
      rotate: () => gsap.utils.random(-14, 14),
      opacity: 0.4,
      stagger: 0.025,
      duration: 0.25,
      ease: 'power2.in'
    });
    goTo('dtc');
  };
  startBtn.addEventListener('click', onStart);

  const tl = gsap.timeline();
  if (!prefersReducedMotion()) {
    tl.from('.intro__meta', { y: -24, opacity: 0, duration: 0.45, ease: 'power3.out' })
      .from('.intro__orb', { scale: 0, rotate: -25, stagger: 0.08, duration: 0.65, ease: 'back.out(1.6)' }, '-=0.25')
      .from('.intro__script', { y: 20, opacity: 0, rotate: -10, duration: 0.35, ease: 'back.out(2)' }, '-=0.4')
      .from(
        '.intro__title-char',
        { y: 110, opacity: 0, rotate: 8, stagger: 0.04, duration: 0.55, ease: 'back.out(1.5)' },
        '-=0.28'
      )
      .from('.intro__badge', { scale: 0, rotate: -25, duration: 0.35, ease: 'back.out(2)' }, '-=0.2')
      .from('.intro__subtitle, .intro__cta-wrap', { y: 24, opacity: 0, stagger: 0.1, duration: 0.4, ease: 'power2.out' }, '-=0.18');
  }

  // Subtle pointer 3D tilt on desktop
  const tilt = container.querySelector('#intro-tilt');
  const orbs = container.querySelectorAll('.intro__orb');
  const onPointerMove = (e) => {
    if (prefersReducedMotion() || window.innerWidth < 768) return;
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;
    gsap.to(tilt, { rotateY: x * 8, rotateX: -y * 6, duration: 0.45, ease: 'power2.out' });
    orbs.forEach((orb, idx) => {
      const f = (idx + 1) * 14;
      gsap.to(orb, { x: x * f, y: y * f, duration: 0.6, ease: 'power2.out' });
    });
  };
  window.addEventListener('pointermove', onPointerMove);

  return () => {
    tl.kill();
    unsubSound();
    window.removeEventListener('pointermove', onPointerMove);
  };
}
