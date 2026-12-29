import gsap from 'gsap';
import { CONFIG } from '../config.js';
import { sound } from '../components/audio.js';
import { prefersReducedMotion } from '../components/transitions.js';

export function renderFinale(container, { goTo }) {
  const { finale, friends } = CONFIG;

  container.innerHTML = `
    <section class="scene finale" aria-label="Emotional Finale">
      <div class="finale__inner">
        <div class="finale__eyebrow">${finale.eyebrow}</div>

        <div class="finale__route" aria-label="Four friends route callback">
          ${friends
            .map(
              (name, i) => `
              <div class="finale__node">
                <i></i>
                <span>${name.toUpperCase()}</span>
              </div>
              ${i < friends.length - 1 ? `<div class="finale__connector" aria-hidden="true"></div>` : ''}
            `
            )
            .join('')}
        </div>

        <div class="finale__lines">
          <p class="finale__line">“${finale.lines[0]}”</p>
          <p class="finale__line finale__line--accent">“${finale.lines[1]}”</p>
        </div>

        <div class="finale__signoff">
          <strong>${finale.signoff}</strong>
          <span>${finale.from}</span>
        </div>

        <button type="button" class="btn btn--sm btn--ghost" id="finale-next" style="margin-top:0.5rem;">
          FINISH EXPERIENCE
        </button>
      </div>
    </section>
  `;

  sound.play('chord');

  const tl = gsap.timeline();
  if (!prefersReducedMotion()) {
    tl.from('.finale__eyebrow', { opacity: 0, y: 12, duration: 0.6 })
      .from('.finale__route', { opacity: 0, y: 14, duration: 0.65 }, '-=0.3')
      .from('.finale__line', { opacity: 0, y: 18, stagger: 0.45, duration: 0.8, ease: 'power2.out' }, '-=0.2')
      .from('.finale__signoff', { opacity: 0, duration: 0.7 }, '-=0.2');
  }

  container.querySelector('#finale-next').addEventListener('click', () => {
    sound.play('glitch');
    goTo('ending');
  });

  return () => tl.kill();
}
