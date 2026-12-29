import gsap from 'gsap';

const PALETTES = {
  dtc: { bg: '#FFCB45', word: 'BHAI KI DTC' },
  game: { bg: '#242329', word: 'THE LAST ROUTE' },
  chaos: { bg: '#B7F34A', word: 'THE CHAOS' },
  memories: { bg: '#F5EBD8', word: 'STOP 01 → 04' },
  shop: { bg: '#FF5A36', word: 'BHAI KI DUKAAN™' },
  delivery: { bg: '#FFCB45', word: 'GX EXPRESS' },
  finalDrop: { bg: '#242329', word: 'WAIT...' },
  finale: { bg: '#F5EBD8', word: 'ALWAYS.' },
  ending: { bg: '#4968FF', word: 'SYSTEM ERROR!' },
  intro: { bg: '#F5EBD8', word: 'ISHANT.EXE' }
};

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Custom graphic shutter transition between chapters.
 */
export function runTransition(chapterId, onSwap) {
  const layer = document.getElementById('transition-layer');
  if (!layer || prefersReducedMotion()) {
    onSwap();
    return Promise.resolve();
  }

  const theme = PALETTES[chapterId] || PALETTES.intro;
  const textColor = theme.bg === '#242329' || theme.bg === '#4968FF' ? '#F5EBD8' : '#242329';

  layer.innerHTML = `
    <div class="tx-panel" style="background:${theme.bg};color:${textColor};">
      <div class="tx-panel__word" style="color:${textColor};">${theme.word}</div>
    </div>
  `;

  const panel = layer.querySelector('.tx-panel');
  const word = layer.querySelector('.tx-panel__word');

  return new Promise((resolve) => {
    const tl = gsap.timeline({
      onComplete: () => {
        layer.innerHTML = '';
        resolve();
      }
    });

    tl.fromTo(
      panel,
      { yPercent: 105 },
      { yPercent: 0, duration: 0.34, ease: 'power4.inOut' }
    )
      .fromTo(
        word,
        { scale: 0.78, rotate: -4, opacity: 0 },
        { scale: 1, rotate: 0, opacity: 1, duration: 0.24, ease: 'back.out(1.7)' },
        '-=0.14'
      )
      .add(() => {
        onSwap();
        window.scrollTo({ top: 0, behavior: 'instant' });
      })
      .to({}, { duration: 0.18 })
      .to(word, { scale: 1.12, opacity: 0, duration: 0.18, ease: 'power2.in' })
      .to(panel, { yPercent: -105, duration: 0.36, ease: 'power4.inOut' }, '-=0.1');
  });
}

/**
 * Lightweight toast notification rail.
 */
export function showToast(message, variant = 'default', duration = 3100) {
  const rail = document.getElementById('toast-rail');
  if (!rail) return;

  const toast = document.createElement('div');
  toast.className = `toast toast--${variant}`;
  toast.innerHTML = `<span class="toast__dot" aria-hidden="true"></span><span>${message}</span>`;
  rail.appendChild(toast);

  // Keep max 3 visible
  while (rail.children.length > 3) {
    rail.firstElementChild.remove();
  }

  if (!prefersReducedMotion()) {
    gsap.fromTo(
      toast,
      { y: 20, opacity: 0, scale: 0.94 },
      { y: 0, opacity: 1, scale: 1, duration: 0.25, ease: 'back.out(1.6)' }
    );
  }

  window.setTimeout(() => {
    if (!prefersReducedMotion()) {
      gsap.to(toast, {
        y: 12,
        opacity: 0,
        duration: 0.22,
        ease: 'power2.in',
        onComplete: () => toast.remove()
      });
    } else {
      toast.remove();
    }
  }, duration);
}
