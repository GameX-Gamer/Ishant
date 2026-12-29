import gsap from 'gsap';
import { CONFIG } from '../config.js';
import { sound } from '../components/audio.js';
import { prefersReducedMotion, showToast } from '../components/transitions.js';

function busSvg() {
  return `
    <svg viewBox="0 0 640 280" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Stylized fictional DTC baketi bus illustration">
      <!-- Shadow -->
      <ellipse cx="320" cy="256" rx="270" ry="14" fill="#242329" opacity="0.22"/>
      <!-- Bus body -->
      <rect x="44" y="54" width="552" height="172" rx="26" fill="#B7F34A" stroke="#242329" stroke-width="8"/>
      <!-- Orange lower stripe -->
      <path d="M44 176 H596 V200 C596 214.359 584.359 226 570 226 H70 C55.641 226 44 214.359 44 200 V176 Z" fill="#FF5A36" stroke="#242329" stroke-width="8"/>
      <!-- Roof board -->
      <rect x="190" y="28" width="260" height="32" rx="8" fill="#242329"/>
      <text x="320" y="50" text-anchor="middle" fill="#FFCB45" font-family="Bebas Neue, sans-serif" font-size="22" letter-spacing="4">BHAI KI DTC • 420</text>
      <!-- Windows -->
      <rect x="78" y="80" width="96" height="72" rx="10" fill="#F5EBD8" stroke="#242329" stroke-width="6"/>
      <rect x="192" y="80" width="96" height="72" rx="10" fill="#F5EBD8" stroke="#242329" stroke-width="6"/>
      <rect x="306" y="80" width="96" height="72" rx="10" fill="#F5EBD8" stroke="#242329" stroke-width="6"/>
      <rect x="420" y="80" width="144" height="72" rx="10" fill="#4968FF" stroke="#242329" stroke-width="6"/>
      <!-- Diagonal window shines -->
      <path d="M98 86 L124 86 L96 146 L78 146 Z" fill="#FFFFFF" opacity="0.5"/>
      <path d="M212 86 L238 86 L210 146 L192 146 Z" fill="#FFFFFF" opacity="0.5"/>
      <path d="M448 86 L484 86 L450 146 L422 146 Z" fill="#FFFFFF" opacity="0.35"/>
      <!-- Side text -->
      <text x="318" y="209" text-anchor="middle" fill="#F5EBD8" font-family="Anton, sans-serif" font-size="26" letter-spacing="3">BAKETI EXPRESS</text>
      <!-- Headlight -->
      <rect x="576" y="182" width="22" height="18" rx="4" fill="#FFCB45" stroke="#242329" stroke-width="5"/>
      <!-- Tail light -->
      <rect x="42" y="182" width="16" height="18" rx="3" fill="#242329"/>
      <!-- Wheels -->
      <g class="dtc-wheel">
        <circle cx="152" cy="226" r="34" fill="#242329"/>
        <circle cx="152" cy="226" r="16" fill="#FFCB45" stroke="#F5EBD8" stroke-width="4"/>
      </g>
      <g class="dtc-wheel">
        <circle cx="488" cy="226" r="34" fill="#242329"/>
        <circle cx="488" cy="226" r="16" fill="#FFCB45" stroke="#F5EBD8" stroke-width="4"/>
      </g>
    </svg>
  `;
}

export function renderDtc(container, { goTo }) {
  const { dtc } = CONFIG;
  const marqueeText = `${dtc.breakingLabel} /// ${dtc.headlineTop} ${dtc.headlineAccent} /// ${dtc.headlineTwist} /// `;

  container.innerHTML = `
    <section class="scene dtc" aria-label="Chapter 01 — Bhai Ki DTC">
      <div class="marquee dtc__marquee" aria-hidden="true">
        <div class="marquee__track">
          <span>${marqueeText.repeat(3)}</span>
          <span>${marqueeText.repeat(3)}</span>
        </div>
      </div>

      <div class="dtc__inner">
        <div class="dtc__header">
          <div>
            <span class="dtc__breaking">${dtc.breakingLabel}</span>
            <h1 class="dtc__headline">
              ${dtc.headlineTop}<br />
              <span class="dtc__headline-accent">${dtc.headlineAccent}</span>
            </h1>
            <div class="dtc__twist">${dtc.headlineTwist}</div>
          </div>
          <div class="dtc__quote-strip">
            ${dtc.establishedLines.map((line) => `<span class="dtc__quote">${line}</span>`).join('')}
          </div>
        </div>

        <div class="dtc__road-stage">
          <div class="dtc__road-top">
            <span class="dtc__route-tag">${dtc.routeTag}</span>
            <button type="button" class="btn btn--sm btn--orange" id="dtc-horn-btn">HONK HORN 🔊</button>
          </div>
          <div class="dtc__bg-word" aria-hidden="true">BHAI KI DTC • BHAI KI DTC</div>
          <div class="dtc__bus-track">
            <div class="dtc__bus" id="dtc-bus">${busSvg()}</div>
          </div>
          <div class="dtc__asphalt" aria-hidden="true">
            <div class="dtc__dashes">${'<span></span>'.repeat(24)}</div>
          </div>
        </div>

        <div class="dtc__grid">
          <div class="dtc__stamps" aria-label="Fictional transit stamps">
            ${dtc.stamps.map((s) => `<span class="dtc__stamp">${s}</span>`).join('')}
          </div>
          <div class="dtc__doc">
            <h2 class="dtc__doc-title">
              <span>UNOFFICIAL DISPATCH</span>
              <span>COPY 1/1</span>
            </h2>
            ${dtc.docFields
              .map(
                (f) => `<div class="dtc__doc-row"><span>${f.label}</span><strong>${f.value}</strong></div>`
              )
              .join('')}
          </div>
        </div>

        <div class="dtc__outro">
          <div>
            <div class="dtc__outro-label">${dtc.outroLabel}</div>
            <h2 class="dtc__outro-name">${dtc.outroName}</h2>
          </div>
          <div class="dtc__actions">
            <button type="button" class="btn btn--lime" id="dtc-next">PLAY THE LAST ROUTE →</button>
          </div>
        </div>
      </div>
    </section>
  `;

  const hornBtn = container.querySelector('#dtc-horn-btn');
  const bus = container.querySelector('#dtc-bus');
  hornBtn.addEventListener('click', () => {
    sound.play('horn');
    showToast('POOO-POOO! Bhai ki DTC side maang rahi hai.', 'warn');
    if (!prefersReducedMotion()) {
      gsap.fromTo(
        bus,
        { y: 0, rotate: 0 },
        { y: -12, rotate: -1.5, duration: 0.14, yoyo: true, repeat: 3, ease: 'power1.inOut' }
      );
    }
  });

  container.querySelector('#dtc-next').addEventListener('click', () => {
    sound.play('click');
    goTo('game');
  });

  const tl = gsap.timeline();
  if (!prefersReducedMotion()) {
    tl.from('.dtc__breaking', { scale: 0, rotate: -12, duration: 0.35, ease: 'back.out(2)' })
      .from('.dtc__headline', { y: 40, opacity: 0, duration: 0.45, ease: 'power3.out' }, '-=0.15')
      .from('.dtc__twist', { scale: 1.5, opacity: 0, rotate: 8, duration: 0.3, ease: 'back.out(2)' }, '-=0.1')
      .from('#dtc-bus', { xPercent: -120, duration: 0.85, ease: 'power3.out' }, '-=0.2')
      .from('.dtc__stamp', { scale: 1.4, opacity: 0, stagger: 0.08, duration: 0.25, ease: 'power2.out' }, '-=0.3')
      .from('.dtc__outro', { y: 30, opacity: 0, duration: 0.38, ease: 'power3.out' }, '-=0.15');

    // Subtle idle engine bounce
    gsap.to('#dtc-bus', {
      y: -3,
      duration: 0.36,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      delay: 1
    });
  }

  return () => {
    tl.kill();
    gsap.killTweensOf('#dtc-bus');
  };
}
