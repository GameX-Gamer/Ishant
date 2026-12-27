import gsap from 'gsap';
import { CONFIG } from '../config.js';
import { sound } from '../components/audio.js';
import { prefersReducedMotion, showToast } from '../components/transitions.js';
import { openFullscreenVideoPlayer } from '../components/videoPlayer.js';
import { cart } from './cart.js';

function parcelSvg() {
  return `
    <svg viewBox="0 0 160 128" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="GX Express parcel box">
      <rect x="16" y="34" width="128" height="82" rx="8" fill="#FFCB45" stroke="#242329" stroke-width="6"/>
      <path d="M16 54 H144" stroke="#242329" stroke-width="5"/>
      <path d="M80 34 V116" stroke="#FF5A36" stroke-width="10"/>
      <path d="M26 34 L48 12 H112 L134 34 Z" fill="#F5EBD8" stroke="#242329" stroke-width="6"/>
      <rect x="92" y="68" width="40" height="32" rx="4" fill="#F5EBD8" stroke="#242329" stroke-width="4"/>
      <text x="112" y="89" text-anchor="middle" fill="#242329" font-family="Bebas Neue, sans-serif" font-size="16" letter-spacing="1">GX</text>
      <circle cx="48" cy="84" r="10" fill="#B7F34A" stroke="#242329" stroke-width="4"/>
    </svg>
  `;
}

export function renderDelivery(container, { goTo }) {
  const { delivery } = CONFIG;
  const order = cart.order;
  const timers = [];

  container.innerHTML = `
    <section class="scene delivery" aria-label="GX Express Delivery Sequence">
      <div class="delivery__inner">
        <article class="delivery__label-card">
          <div class="delivery__hazard" aria-hidden="true"></div>
          <div class="delivery__content">
            <div class="delivery__head">
              <div>
                <span class="delivery__brand">${delivery.brand}</span>
                <h1 class="delivery__title">${delivery.headline}</h1>
                <p style="margin:0.35rem 0 0;font-family:var(--font-label);font-size:1.35rem;letter-spacing:0.1em;color:var(--orange);">
                  ${delivery.statusHeadline}
                </p>
              </div>
              <div class="delivery__eta-box">
                <small>DELIVERY STATUS</small>
                <strong>${delivery.eta}</strong>
              </div>
            </div>

            <p class="delivery__msg">“${delivery.message}”</p>

            ${
              order
                ? `<div class="pill" style="background:var(--ink);color:var(--lime);width:fit-content;">
                    ${order.orderId} • ${order.items.length} ITEM(S) • ${order.totalSpent} ${CONFIG.shop.currency} SPENT
                  </div>`
                : `<div class="pill" style="background:var(--cream);width:fit-content;">
                    LIVE PREVIEW MODE (NO LOCKED ORDER YET)
                  </div>`
            }

            <div class="delivery__track">
              <div class="delivery__parcel" id="delivery-parcel">${parcelSvg()}</div>
              <div class="delivery__bar" aria-label="Delivery progress">
                <div class="delivery__bar-fill" id="delivery-bar-fill"></div>
              </div>
            </div>

            <div class="delivery__steps" id="delivery-steps">
              ${delivery.steps
                .map(
                  (st, i) => `
                  <div class="delivery__step ${i === 0 ? 'is-done' : ''}" data-step="${i}">
                    <strong>0${i + 1}. ${st.label}</strong>
                    <span>${st.sub}</span>
                  </div>
                `
                )
                .join('')}
            </div>

            <div class="delivery__footer">
              <div style="display:flex;flex-wrap:wrap;gap:0.65rem;">
                ${
                  cart.hasProduct('edit')
                    ? `<button type="button" class="btn btn--blue btn--sm" id="delivery-watch-edit">WATCH YOUR EDIT ↗</button>`
                    : ''
                }
                <button type="button" class="btn btn--sm btn--ghost" id="delivery-replay">REPLAY ANIMATION</button>
              </div>
              <button type="button" class="btn btn--ink" id="delivery-next">WAIT A SECOND... →</button>
            </div>
          </div>
        </article>
      </div>
    </section>
  `;

  const barFill = container.querySelector('#delivery-bar-fill');
  const parcel = container.querySelector('#delivery-parcel');
  const stepEls = Array.from(container.querySelectorAll('.delivery__step'));

  const runSequence = () => {
    timers.forEach((id) => clearTimeout(id));
    timers.length = 0;

    stepEls.forEach((el, i) => el.classList.toggle('is-done', i === 0));
    barFill.style.width = '18%';
    if (!prefersReducedMotion()) {
      gsap.set(parcel, { x: 0, rotate: 0 });
    }

    const totalStages = delivery.steps.length;
    for (let i = 1; i < totalStages; i += 1) {
      const t = setTimeout(() => {
        stepEls[i]?.classList.add('is-done');
        barFill.style.width = `${Math.round(((i + 1) / totalStages) * 100)}%`;
        sound.play(i === totalStages - 1 ? 'horn' : 'pop');
        if (delivery.notifications[i]) {
          showToast(delivery.notifications[i], i === totalStages - 1 ? 'default' : 'warn');
        }
        if (!prefersReducedMotion()) {
          const trackW = parcel.parentElement?.clientWidth || 600;
          const travel = Math.max(0, trackW - parcel.offsetWidth - 40);
          gsap.to(parcel, {
            x: (travel * i) / (totalStages - 1),
            rotate: i % 2 === 0 ? 3 : -3,
            duration: 0.65,
            ease: 'power2.out'
          });
        }
      }, i * 1450);
      timers.push(t);
    }
  };

  container.querySelector('#delivery-replay').addEventListener('click', () => {
    sound.play('click');
    runSequence();
  });
  container.querySelector('#delivery-watch-edit')?.addEventListener('click', () => {
    sound.play('click');
    openFullscreenVideoPlayer();
  });
  container.querySelector('#delivery-next').addEventListener('click', () => {
    sound.play('stamp');
    goTo('finalDrop');
  });

  runSequence();

  return () => {
    timers.forEach((id) => clearTimeout(id));
    gsap.killTweensOf(parcel);
  };
}
