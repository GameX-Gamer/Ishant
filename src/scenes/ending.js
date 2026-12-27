import gsap from 'gsap';
import { CONFIG } from '../config.js';
import { sound } from '../components/audio.js';
import { prefersReducedMotion, showToast } from '../components/transitions.js';
import { openFullscreenVideoPlayer } from '../components/videoPlayer.js';
import { cart } from '../shop/cart.js';

export function renderEnding(container, { goTo }) {
  const { ending } = CONFIG;
  const timers = [];
  const partyClasses = ['is-party-orange', 'is-party-lime', 'is-party-blue', 'is-party-yellow'];

  container.innerHTML = `
    <section class="scene ending" id="ending-scene" aria-label="The Unhinged Ending">
      <div class="ending__floaters" aria-hidden="true">
        ${ending.bigWords
          .map(
            (word, i) => `
            <span class="ending__floater" style="top:${14 + (i * 17) % 72}%;left:${4 + (i * 21) % 62}%;transform:rotate(${i % 2 === 0 ? -9 : 8}deg);">
              ${word}
            </span>
          `
          )
          .join('')}
      </div>

      <div class="ending__core">
        <div class="ending__error-box" id="ending-error">
          ${ending.errorLines.map((line) => `<p class="ending__error-line">&gt; ${line}</p>`).join('')}
        </div>

        <div class="ending__final-card" id="ending-final" hidden>
          <span class="stamp" style="color:var(--orange);">REBOOT COMPLETE</span>
          <h1 class="ending__headline">${ending.finalHeadline}</h1>
          <p class="ending__sub">${ending.finalSub}</p>
          <div class="ending__actions">
            <button type="button" class="btn btn--orange" id="ending-replay">REPLAY EXPERIENCE ↻</button>
            ${
              cart.hasProduct('edit')
                ? `<button type="button" class="btn btn--blue" id="ending-watch">WATCH EDIT AGAIN</button>`
                : ''
            }
            <button type="button" class="btn btn--lime btn--sm" id="ending-reset">RESET SHOP COINS</button>
          </div>
        </div>
      </div>
    </section>
  `;

  const scene = container.querySelector('#ending-scene');
  const errorBox = container.querySelector('#ending-error');
  const finalCard = container.querySelector('#ending-final');
  const floaters = container.querySelectorAll('.ending__floater');

  let partyInterval = null;

  const launchChaos = () => {
    errorBox.hidden = true;
    finalCard.hidden = false;
    sound.play('meme');

    if (prefersReducedMotion()) {
      scene.classList.add('is-party-yellow');
      floaters.forEach((f) => (f.style.opacity = '0.9'));
      return;
    }

    let colorIdx = 0;
    partyInterval = setInterval(() => {
      scene.classList.remove(...partyClasses);
      scene.classList.add(partyClasses[colorIdx % partyClasses.length]);
      colorIdx += 1;
    }, 520);

    gsap.fromTo(
      finalCard,
      { scale: 0.4, rotate: -10, opacity: 0 },
      { scale: 1, rotate: 0, opacity: 1, duration: 0.45, ease: 'back.out(2)' }
    );

    floaters.forEach((el, i) => {
      gsap.fromTo(
        el,
        { opacity: 0, scale: 0.5 },
        {
          opacity: 0.92,
          scale: 1,
          duration: 0.35,
          delay: i * 0.1,
          ease: 'back.out(2)',
          onComplete: () => {
            gsap.to(el, {
              x: gsap.utils.random(-28, 28),
              y: gsap.utils.random(-20, 20),
              rotate: gsap.utils.random(-14, 14),
              duration: gsap.utils.random(0.8, 1.4),
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut'
            });
          }
        }
      );
    });

    ending.popups.slice(0, 3).forEach((msg, idx) => {
      timers.push(
        setTimeout(() => {
          sound.play('pop');
          showToast(msg, idx % 2 === 0 ? 'warn' : 'default', ending.toastDuration || 4200);
        }, 450 + idx * 1050)
      );
    });
  };

  if (prefersReducedMotion()) {
    launchChaos();
  } else {
    gsap.from('.ending__error-line', {
      opacity: 0,
      x: -16,
      stagger: 0.42,
      duration: 0.25
    });
    timers.push(setTimeout(launchChaos, 1550));
  }

  container.querySelector('#ending-replay').addEventListener('click', () => {
    sound.play('click');
    goTo('intro');
  });

  container.querySelector('#ending-watch')?.addEventListener('click', () => {
    sound.play('click');
    openFullscreenVideoPlayer();
  });

  container.querySelector('#ending-reset').addEventListener('click', () => {
    cart.reset();
    sound.play('coin');
    showToast('Shop reset! 500 IC restored for a fresh run.', 'default');
  });

  return () => {
    timers.forEach((id) => clearTimeout(id));
    if (partyInterval) clearInterval(partyInterval);
    gsap.killTweensOf(floaters);
  };
}
