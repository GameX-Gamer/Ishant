import gsap from 'gsap';
import { CONFIG } from '../config.js';
import { sound } from '../components/audio.js';
import { prefersReducedMotion } from '../components/transitions.js';
import { openFullscreenVideoPlayer } from '../components/videoPlayer.js';

/**
 * Parody e-commerce checkout confirmation modal.
 */
export function openCheckoutReceipt(order, { onProceedDelivery, hasVideo }) {
  const root = document.getElementById('overlay-root');
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', 'Order confirmed receipt');

  backdrop.innerHTML = `
    <div class="receipt">
      <div class="receipt__top">
        <div class="receipt__brand">${CONFIG.shop.deliveryPartner}</div>
        <h2 class="receipt__title">ORDER CONFIRMED.</h2>
        <span class="receipt__order-id">${order.orderId} • ${order.confirmedAt}</span>
      </div>

      <div class="receipt__meta">
        <div class="receipt__row"><span>CUSTOMER</span><strong>${order.customer}</strong></div>
        <div class="receipt__row"><span>PAYMENT METHOD</span><strong>${order.paymentMethod}</strong></div>
        <div class="receipt__row"><span>PRODUCT VALUE</span><strong>₹0</strong></div>
        <div class="receipt__row"><span>EMOTIONAL VALUE</span><strong style="color:var(--orange);">UNREASONABLY HIGH.</strong></div>
      </div>

      <div class="receipt__items">
        <strong style="font-family:var(--font-label);font-size:1.05rem;letter-spacing:0.1em;">SELECTED GIFTS</strong>
        ${order.items
          .map(
            (item) => `
            <div class="receipt__row">
              <span>${item.name} × ${item.qty}</span>
              <strong>${item.subtotal === 0 ? 'FREE' : `${item.subtotal} ${CONFIG.shop.currency}`}</strong>
            </div>`
          )
          .join('')}
        <div class="receipt__row" style="border-bottom:none;padding-top:0.5rem;">
          <strong>TOTAL SPENT</strong>
          <strong>${order.totalSpent} ${CONFIG.shop.currency}</strong>
        </div>
        <div class="receipt__row" style="border-bottom:none;">
          <span>REMAINING BALANCE</span>
          <strong>${order.remainingBalance} ${CONFIG.shop.currency}</strong>
        </div>
      </div>

      <div class="receipt__stamp-wrap">
        <span class="stamp" style="color:var(--orange);">NO RETURNS BHAI.</span>
        <span style="font-family:var(--font-script);font-size:1.35rem;font-weight:700;">selection locked ✓</span>
      </div>

      <div class="receipt__actions">
        <button type="button" class="btn btn--yellow" data-act="deliver" style="flex:1;">START GX EXPRESS →</button>
        ${
          hasVideo
            ? `<button type="button" class="btn btn--blue btn--sm" data-act="watch">WATCH EDIT</button>`
            : ''
        }
        <button type="button" class="btn btn--sm btn--ghost" data-act="close">CLOSE</button>
      </div>
    </div>
  `;

  root.appendChild(backdrop);

  if (!prefersReducedMotion()) {
    gsap.fromTo(
      backdrop.querySelector('.receipt'),
      { scale: 0.88, y: 24, opacity: 0 },
      { scale: 1, y: 0, opacity: 1, duration: 0.34, ease: 'back.out(1.6)' }
    );
  }

  const close = () => {
    window.removeEventListener('keydown', onKey);
    backdrop.remove();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') close();
  };
  window.addEventListener('keydown', onKey);

  backdrop.querySelector('[data-act="close"]').addEventListener('click', () => {
    sound.play('click');
    close();
  });
  backdrop.querySelector('[data-act="watch"]')?.addEventListener('click', () => {
    sound.play('click');
    openFullscreenVideoPlayer();
  });
  backdrop.querySelector('[data-act="deliver"]').addEventListener('click', () => {
    sound.play('stamp');
    close();
    onProceedDelivery?.();
  });
}
