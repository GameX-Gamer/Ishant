import gsap from 'gsap';
import { CONFIG } from '../config.js';
import { sound } from '../components/audio.js';
import { prefersReducedMotion, showToast } from '../components/transitions.js';
import { createInlineThumbPlayer, openFullscreenVideoPlayer } from '../components/videoPlayer.js';
import { cart } from './cart.js';
import { openCheckoutReceipt } from './checkout.js';

/** Bespoke stylized SVG placeholders for the 4 core products */
function productArtwork(product) {
  if (product.photo) {
    return `<img src="${product.photo}" alt="${product.name}" loading="lazy" />`;
  }

  switch (product.id) {
    case 'stickers':
      return `
        <svg viewBox="0 0 420 260" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Sticker Pack placeholder artwork">
          <rect x="28" y="24" width="364" height="212" rx="12" fill="#F5EBD8" stroke="#242329" stroke-width="5" stroke-dasharray="10 8"/>
          <g transform="rotate(-8 120 90)">
            <rect x="54" y="54" width="136" height="58" rx="12" fill="#FF5A36" stroke="#242329" stroke-width="5"/>
            <text x="122" y="92" text-anchor="middle" fill="#F5EBD8" font-family="Anton, sans-serif" font-size="22">BAKETI PRO</text>
          </g>
          <g transform="rotate(7 295 88)">
            <circle cx="295" cy="92" r="46" fill="#4968FF" stroke="#242329" stroke-width="5"/>
            <text x="295" y="90" text-anchor="middle" fill="#FFCB45" font-family="Bebas Neue, sans-serif" font-size="22">DTC</text>
            <text x="295" y="110" text-anchor="middle" fill="#F5EBD8" font-family="Bebas Neue, sans-serif" font-size="16">CERTIFIED</text>
          </g>
          <g transform="rotate(3 200 175)">
            <rect x="92" y="148" width="236" height="56" rx="28" fill="#FFCB45" stroke="#242329" stroke-width="5"/>
            <text x="210" y="185" text-anchor="middle" fill="#242329" font-family="Anton, sans-serif" font-size="24">ISHANT.EXE ★</text>
          </g>
        </svg>
      `;
    case 'edit':
      return `
        <svg viewBox="0 0 420 260" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Ishant's Own Edit locked video thumbnail">
          <rect x="0" y="0" width="420" height="260" fill="#181822"/>
          <rect x="26" y="26" width="368" height="208" rx="10" fill="#28358A" stroke="#F5EBD8" stroke-width="4"/>
          <circle cx="210" cy="118" r="42" fill="#FF5A36" stroke="#F5EBD8" stroke-width="4"/>
          <polygon points="199,98 232,118 199,138" fill="#F5EBD8"/>
          <text x="210" y="192" text-anchor="middle" fill="#B7F34A" font-family="Bebas Neue, sans-serif" font-size="24" letter-spacing="3">BUY TO UNLOCK &amp; PLAY</text>
          <text x="210" y="216" text-anchor="middle" fill="#F5EBD8" font-family="Space Grotesk, sans-serif" font-size="12" opacity="0.8">INLINE PLAYER + FULLSCREEN</text>
        </svg>
      `;
    case 'chocolate':
      return `
        <svg viewBox="0 0 420 260" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Emergency Chocolate Supply placeholder artwork">
          <g transform="rotate(-5 210 130)">
            <rect x="74" y="64" width="272" height="132" rx="12" fill="#5A3327" stroke="#242329" stroke-width="6"/>
            <rect x="74" y="64" width="166" height="132" rx="10" fill="#FFCB45" stroke="#242329" stroke-width="6"/>
            <text x="157" y="120" text-anchor="middle" fill="#242329" font-family="Anton, sans-serif" font-size="26">EMERGENCY</text>
            <text x="157" y="150" text-anchor="middle" fill="#FF5A36" font-family="Anton, sans-serif" font-size="24">RATION</text>
            <line x1="274" y1="68" x2="274" y2="192" stroke="#242329" stroke-width="4"/>
            <line x1="310" y1="68" x2="310" y2="192" stroke="#242329" stroke-width="4"/>
            <line x1="242" y1="108" x2="344" y2="108" stroke="#242329" stroke-width="4"/>
            <line x1="242" y1="152" x2="344" y2="152" stroke="#242329" stroke-width="4"/>
          </g>
        </svg>
      `;
    case 'memory-book':
      return `
        <svg viewBox="0 0 420 260" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Classified Memory Book placeholder artwork">
          <g transform="rotate(4 210 130)">
            <rect x="108" y="34" width="204" height="192" rx="8" fill="#242329" stroke="#242329" stroke-width="6"/>
            <rect x="122" y="34" width="186" height="192" rx="6" fill="#F5EBD8" stroke="#242329" stroke-width="5"/>
            <rect x="142" y="58" width="146" height="58" fill="#FF5A36" stroke="#242329" stroke-width="4"/>
            <text x="215" y="96" text-anchor="middle" fill="#F5EBD8" font-family="Anton, sans-serif" font-size="26">CLASSIFIED</text>
            <text x="215" y="150" text-anchor="middle" fill="#242329" font-family="Bebas Neue, sans-serif" font-size="28" letter-spacing="2">MEMORY BOOK</text>
            <text x="215" y="182" text-anchor="middle" fill="#4968FF" font-family="Caveat, sans-serif" font-size="26" font-weight="700">4 idiots • 1 route</text>
          </g>
        </svg>
      `;
    case 'keychains':
      return `
        <svg viewBox="0 0 420 260" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Random Keychains placeholder artwork">
          <circle cx="210" cy="64" r="24" fill="none" stroke="#F5EBD8" stroke-width="8"/>
          <circle cx="210" cy="64" r="24" fill="none" stroke="#242329" stroke-width="3"/>
          <line x1="196" y1="86" x2="150" y2="128" stroke="#242329" stroke-width="5"/>
          <line x1="224" y1="86" x2="270" y2="128" stroke="#242329" stroke-width="5"/>
          <g transform="rotate(-9 144 166)">
            <rect x="92" y="122" width="104" height="90" rx="14" fill="#FFCB45" stroke="#242329" stroke-width="6"/>
            <text x="144" y="164" text-anchor="middle" fill="#242329" font-family="Anton, sans-serif" font-size="20">RANDOM</text>
            <text x="144" y="190" text-anchor="middle" fill="#FF5A36" font-family="Bebas Neue, sans-serif" font-size="22">CHARM</text>
          </g>
          <g transform="rotate(8 274 168)">
            <rect x="224" y="122" width="104" height="90" rx="45" fill="#B7F34A" stroke="#242329" stroke-width="6"/>
            <text x="276" y="164" text-anchor="middle" fill="#242329" font-family="Anton, sans-serif" font-size="22">KEY</text>
            <text x="276" y="188" text-anchor="middle" fill="#4968FF" font-family="Anton, sans-serif" font-size="22">CHAIN</text>
          </g>
        </svg>
      `;
    case 'hari-patti':
      return `
        <svg viewBox="0 0 420 260" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Hari Patti free gift artwork">
          <rect x="26" y="24" width="368" height="212" rx="18" fill="#1E7D5A" stroke="#242329" stroke-width="6"/>
          <path d="M210 56 C272 86 286 154 210 198 C134 154 148 86 210 56 Z" fill="#B7F34A" stroke="#242329" stroke-width="6"/>
          <path d="M210 74 V196" stroke="#242329" stroke-width="5"/>
          <path d="M210 112 L242 96 M210 140 L176 122 M210 162 L238 148" stroke="#242329" stroke-width="4" stroke-linecap="round"/>
          <rect x="116" y="198" width="188" height="28" rx="6" fill="#FFCB45" stroke="#242329" stroke-width="4"/>
          <text x="210" y="218" text-anchor="middle" fill="#242329" font-family="Bebas Neue, sans-serif" font-size="18" letter-spacing="2">FREE • RUDRA KE LIYE</text>
        </svg>
      `;
    default:
      return '';
  }
}

export function renderShop(container, { goTo }) {
  const { shop } = CONFIG;
  const marqueeText = `${shop.brand} /// ${shop.startingBalance} ${shop.currency} FREE /// ${shop.tagline} /// `;
  let activeThumbPlayer = null;
  let openDrawer = null;

  container.innerHTML = `
    <section class="scene shop" aria-label="Chapter 04 — Bhai Ki Dukaan">
      <div class="marquee shop__marquee" aria-hidden="true">
        <div class="marquee__track">
          <span>${marqueeText.repeat(3)}</span>
          <span>${marqueeText.repeat(3)}</span>
        </div>
      </div>

      <div class="shop__inner">
        <div class="shop__topbar">
          <div class="shop__brand-wrap">
            <h1 class="shop__brand">${shop.brand}</h1>
            <span class="shop__tagline">${shop.tagline}</span>
          </div>
          <div class="shop__wallet-group">
            <div class="wallet-pill" aria-live="polite">
              <span class="wallet-pill__label">${shop.currencyName}</span>
              <span class="wallet-pill__val" id="wallet-balance">${cart.getRemainingBalance()} ${shop.currency}</span>
              <span class="wallet-pill__sub" id="wallet-spent">SPENT: ${cart.getTotalCost()} / ${shop.startingBalance} ${shop.currency}</span>
            </div>
            <button type="button" class="btn btn--lime" id="open-cart-btn">
              CART (<span id="cart-count">${cart.getTotalItems()}</span>)
            </button>
          </div>
        </div>

        <div id="shop-locked-slot"></div>

        <div class="shop__grid" id="shop-grid"></div>

        <aside class="shop__live-receipt" id="shop-live-receipt" aria-live="polite"></aside>

        <div class="shop__bottom">
          <span class="pill" style="background:var(--yellow);">DELIVERY PARTNER: ${shop.deliveryPartner}</span>
          <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
            <button type="button" class="btn btn--blue" id="shop-checkout-btn">CHECKOUT &amp; CONFIRM →</button>
          </div>
        </div>
      </div>
    </section>
  `;

  const gridEl = container.querySelector('#shop-grid');
  const balanceEl = container.querySelector('#wallet-balance');
  const spentEl = container.querySelector('#wallet-spent');
  const countEl = container.querySelector('#cart-count');
  const lockedSlot = container.querySelector('#shop-locked-slot');
  const liveReceiptEl = container.querySelector('#shop-live-receipt');
  const checkoutBtn = container.querySelector('#shop-checkout-btn');

  const mountProducts = () => {
    // Keep the inline player alive across re-mounts so buying doesn't restart the video
    if (activeThumbPlayer && !cart.hasProduct('edit')) {
      activeThumbPlayer.destroy();
      activeThumbPlayer = null;
    }

    gridEl.innerHTML = '';

    shop.products.forEach((product) => {
      const qty = cart.getQty(product.id);
      const isBought = qty > 0;
      const isVideoUnlocked = product.type === 'video' && isBought;
      const outOfStock = qty >= product.stock;
      const canAfford = cart.getRemainingBalance() >= product.price;

      const card = document.createElement('article');
      card.className = product.soldOut ? 'product-card is-soldout' : 'product-card';
      card.style.setProperty('--card-accent', product.accent);

      card.innerHTML = `
        <div class="product-card__media" data-media="${product.id}">
          ${isVideoUnlocked ? '' : `<span class="product-card__tag">${product.tag}</span>`}
          <span class="product-card__stock ${outOfStock ? 'is-out' : ''}">
            ${product.soldOut ? 'OUT OF STOCK' : outOfStock ? 'IN BAG • 0 LEFT' : `STOCK: ${product.stock - qty}`}
          </span>
          ${isVideoUnlocked ? '' : productArtwork(product)}
        </div>

        <div class="product-card__body">
          <span class="product-card__code">${product.code}${product.chocolateType ? ` • ${product.chocolateType}` : ''}</span>
          <h2 class="product-card__title">${product.name}</h2>
          <p class="product-card__desc">${product.description}</p>
          <ul class="product-card__list">
            ${product.details.map((d) => `<li>${d}</li>`).join('')}
          </ul>
        </div>

        <div class="product-card__foot">
          <div class="product-card__price">${
            product.price === 0 ? `FREE<small>0 ${shop.currency}</small>` : `${product.price}<small>${shop.currency}</small>`
          }</div>
          <div class="product-card__actions">
            ${
              isBought && !cart.locked
                ? `<button type="button" class="btn btn--sm btn--ghost" data-remove="${product.id}">REMOVE</button>`
                : ''
            }
            ${
              isVideoUnlocked
                ? `<button type="button" class="btn btn--sm btn--blue" data-fullvideo="${product.id}">FULLSCREEN ↗</button>`
                : `<button type="button" class="btn btn--sm ${
                    outOfStock ? 'btn--lime' : 'btn--orange'
                  }" data-add="${product.id}" ${product.soldOut || cart.locked || outOfStock || !canAfford ? 'disabled' : ''}>
                    ${
                      product.soldOut
                        ? 'OUT OF STOCK'
                        : cart.locked
                        ? 'LOCKED'
                        : outOfStock
                        ? 'BOUGHT ✓'
                        : !canAfford
                        ? 'LOW IC'
                        : product.price === 0
                        ? 'CLAIM FREE'
                        : 'BUY'
                    }
                  </button>`
            }
          </div>
        </div>
      `;

      // If Ishant bought "Ishant's Own Edit", swap the thumbnail immediately for the live inline video player!
      if (isVideoUnlocked) {
        const mediaEl = card.querySelector(`[data-media="${product.id}"]`);
        activeThumbPlayer ||= createInlineThumbPlayer({
          onFullscreen: (opts) => openFullscreenVideoPlayer(opts)
        });
        mediaEl.appendChild(activeThumbPlayer.element);
      }

      card.querySelector('[data-add]')?.addEventListener('click', () => {
        const res = cart.add(product.id);
        if (!res.ok) {
          sound.play('error');
          showToast(res.reason, 'error');
          return;
        }
        sound.play(product.type === 'video' ? 'coin' : 'pop');
        if (product.type === 'video') {
          showToast("UNLOCKED! Ishant's Own Edit is now playable right on the card!", 'default', 4000);
        } else if (product.price === 0) {
          showToast(`FREE claimed! ${product.name} added to receipt.`, 'default');
        } else {
          showToast(`Bought ${product.name}! ${cart.getRemainingBalance()} ${shop.currency} left.`);
        }
      });

      card.querySelector('[data-remove]')?.addEventListener('click', () => {
        const res = cart.remove(product.id);
        if (res.ok) {
          sound.play('click');
          showToast(`Removed ${product.name}. Refunded ${product.price} ${shop.currency}.`, 'warn');
        }
      });

      card.querySelector('[data-fullvideo]')?.addEventListener('click', () => {
        sound.play('click');
        openFullscreenVideoPlayer();
      });

      gridEl.appendChild(card);
    });
  };

  const syncHeader = () => {
    balanceEl.textContent = `${cart.getRemainingBalance()} ${shop.currency}`;
    spentEl.textContent = `SPENT: ${cart.getTotalCost()} / ${shop.startingBalance} ${shop.currency}`;
    countEl.textContent = String(cart.getTotalItems());

    const lines = cart.getLineItems();
    liveReceiptEl.innerHTML = `
      <div class="shop__live-receipt-head">
        <span>LIVE RECEIPT (${lines.length} / ${shop.products.filter((x) => !x.soldOut).length} ITEMS)</span>
        <span>${cart.getTotalCost()} ${shop.currency} SPENT • ${cart.getRemainingBalance()} ${shop.currency} LEFT</span>
      </div>
      ${
        lines.length === 0
          ? `<div style="font-size:0.9rem;color:var(--ink-soft);">Click <strong>BUY</strong> on any gift above — your balance and receipt update instantly. (Hari Patti 🌿 is FREE!)</div>`
          : lines
              .map(
                (item) => `
                <div class="shop__live-receipt-row">
                  <span>${item.name} × ${item.qty}</span>
                  <strong>${item.subtotal === 0 ? 'FREE' : `${item.subtotal} ${shop.currency}`}</strong>
                </div>`
              )
              .join('')
      }
    `;

    if (cart.locked && cart.order) {
      lockedSlot.innerHTML = `
        <div class="shop__locked-banner">
          <span>ORDER ${cart.order.orderId} CONFIRMED &amp; LOCKED (${cart.order.totalSpent} ${shop.currency} SPENT).</span>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            <button type="button" class="btn btn--sm btn--ink" id="view-receipt-btn">VIEW RECEIPT</button>
            <button type="button" class="btn btn--sm btn--orange" id="go-delivery-btn">GX EXPRESS →</button>
          </div>
        </div>
      `;
      lockedSlot.querySelector('#view-receipt-btn').addEventListener('click', () => {
        openCheckoutReceipt(cart.order, {
          onProceedDelivery: () => goTo('delivery'),
          hasVideo: cart.hasProduct('edit')
        });
      });
      lockedSlot.querySelector('#go-delivery-btn').addEventListener('click', () => {
        sound.play('click');
        goTo('delivery');
      });
      checkoutBtn.textContent = 'GO TO GX EXPRESS →';
    } else {
      lockedSlot.innerHTML = '';
      checkoutBtn.textContent = `CHECKOUT (${cart.getTotalItems()}) →`;
    }
  };

  const openCartDrawer = () => {
    const root = document.getElementById('overlay-root');
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop modal-backdrop--drawer';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'Shopping cart');

    const renderDrawerBody = () => {
      const lines = cart.getLineItems();
      backdrop.innerHTML = `
        <div class="drawer">
          <div class="drawer__head">
            <h2 class="drawer__title">YOUR BAG (${cart.getTotalItems()})</h2>
            <button type="button" class="btn btn--sm btn--yellow" data-close>✕</button>
          </div>

          <div class="drawer__body">
            ${
              lines.length === 0
                ? `
                <div class="drawer__empty">
                  <strong>BAG IS EMPTY, BHAI.</strong>
                  <span>You have ${cart.getRemainingBalance()} ${shop.currency} burning a hole in your fictional pocket.</span>
                </div>`
                : lines
                    .map(
                      (item) => `
                      <div class="cart-item">
                        <div>
                          <div class="cart-item__name">${item.name}</div>
                          <div class="cart-item__meta">QTY: ${item.qty} • ${
                            item.subtotal === 0 ? 'FREE' : `${item.subtotal} ${shop.currency}`
                          }</div>
                        </div>
                        ${
                          cart.locked
                            ? `<span class="pill" style="background:var(--lime);">LOCKED</span>`
                            : `<button type="button" class="btn btn--sm btn--ghost" data-rm="${item.id}">REMOVE</button>`
                        }
                      </div>`
                    )
                    .join('')
            }
          </div>

          <div class="drawer__foot">
            <div class="drawer__summary-row">
              <span>TOTAL COST</span>
              <span>${cart.getTotalCost()} ${shop.currency}</span>
            </div>
            <div class="drawer__summary-row">
              <span>REMAINING BALANCE</span>
              <span>${cart.getRemainingBalance()} ${shop.currency}</span>
            </div>
            <button type="button" class="btn btn--orange" data-checkout ${
              lines.length === 0 && !cart.locked ? 'disabled' : ''
            }>
              ${cart.locked ? 'TRACK GX EXPRESS →' : 'CONFIRM ORDER (NO RETURNS)'}
            </button>
          </div>
        </div>
      `;

      backdrop.querySelector('[data-close]').addEventListener('click', closeDrawer);
      backdrop.querySelectorAll('[data-rm]').forEach((btn) => {
        btn.addEventListener('click', () => {
          cart.remove(btn.dataset.rm);
          sound.play('click');
          renderDrawerBody();
        });
      });
      backdrop.querySelector('[data-checkout]')?.addEventListener('click', () => {
        closeDrawer();
        handleCheckout();
      });
    };

    const closeDrawer = () => {
      window.removeEventListener('keydown', onKey);
      backdrop.remove();
      openDrawer = null;
    };

    const onKey = (e) => {
      if (e.key === 'Escape') closeDrawer();
    };

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeDrawer();
    });
    window.addEventListener('keydown', onKey);
    root.appendChild(backdrop);
    openDrawer = closeDrawer;
    renderDrawerBody();
  };

  const handleCheckout = () => {
    const lines = cart.getLineItems();
    liveReceiptEl.innerHTML = `
      <div class="shop__live-receipt-head">
        <span>LIVE RECEIPT (${lines.length} / ${shop.products.filter((x) => !x.soldOut).length} ITEMS)</span>
        <span>${cart.getTotalCost()} ${shop.currency} SPENT • ${cart.getRemainingBalance()} ${shop.currency} LEFT</span>
      </div>
      ${
        lines.length === 0
          ? `<div style="font-size:0.9rem;color:var(--ink-soft);">Click <strong>BUY</strong> on any gift above — your balance and receipt update instantly. (Hari Patti 🌿 is FREE!)</div>`
          : lines
              .map(
                (item) => `
                <div class="shop__live-receipt-row">
                  <span>${item.name} × ${item.qty}</span>
                  <strong>${item.subtotal === 0 ? 'FREE' : `${item.subtotal} ${shop.currency}`}</strong>
                </div>`
              )
              .join('')
      }
    `;

    if (cart.locked && cart.order) {
      goTo('delivery');
      return;
    }
    const res = cart.confirmOrder();
    if (!res.ok) {
      sound.play('error');
      showToast(res.reason, 'error');
      return;
    }
    sound.play('stamp');
    openCheckoutReceipt(res.order, {
      hasVideo: cart.hasProduct('edit'),
      onProceedDelivery: () => goTo('delivery')
    });
  };

  container.querySelector('#open-cart-btn').addEventListener('click', () => {
    sound.play('click');
    openCartDrawer();
  });
  checkoutBtn.addEventListener('click', handleCheckout);

  const unsub = cart.subscribe(() => {
    syncHeader();
    mountProducts();
  });

  syncHeader();
  mountProducts();

  if (!prefersReducedMotion()) {
    gsap.from('.product-card', {
      y: 26,
      opacity: 0,
      stagger: 0.08,
      duration: 0.42,
      ease: 'power2.out'
    });
  }

  return () => {
    unsub();
    if (activeThumbPlayer) activeThumbPlayer.destroy();
    if (openDrawer) openDrawer();
  };
}
