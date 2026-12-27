# ISHANT.EXE

An experimental, personalised, single-device interactive experience by **GX Art** for **Ishant Rathore** (belated birthday + farewell).

Built with **HTML5, CSS3, Vanilla JavaScript, GSAP, and Vite** — zero framework overhead, zero backend, zero login.

---

## Run Locally

```bash
npm install
npm run dev
```

On Windows PowerShell if script execution blocks `npm.ps1`, use:

```powershell
npm.cmd install
npm.cmd run dev
```

Open the local URL Vite prints (default `http://localhost:5173`).

### Production Build

```bash
npm.cmd run build
npm.cmd run preview
```

---

## Experience Flow

1. **Prologue** — `ISHANT.EXE` kinetic poster opening with `[INITIATE EXPERIENCE]`.
2. **Chapter 01 — Bhai Ki DTC** — Stylized bus graphic, breaking news marquee, horn button, fictional stamps & dispatch card.
3. **Chapter 02 — BHAI KI DTC: The Last Route (Mini-Game)** — Three-act interactive arcade ride:
   - *Act 1 (0–60%):* Full baketi mode — jump over potholes/traffic, grab tickets, Hinglish announcements, toggleable `ISHANT "DTC" LOOP` audio button.
   - *Act 2 (60–85%):* Golden-hour familiar route passing `ISHANT → RUDRA → रोशन → GX ART`.
   - *Act 3 (85–100%):* Emotional ending → `"CHAL AB UTTAR. INVESTIGATION ABHI BAAKI HAI."` → enters The Chaos.
4. **Chapter 03 — The Chaos** — Exhibits A–D, interactive classified files `CF-01` to `CF-04`, counters, trigger baketi lines & occasional meme SFX.
5. **Chapter 04 — The Memories** — Calm, warm 4-stop drop-off route (`Ishant → Rudra → रोशन → GX Art`) with editorial photo placeholder slots.
6. **Chapter 05 — Bhai Ki Dukaan™** — Interactive single-session shop:
   - Starting balance: **500 IC** (Ishant Coins, fictional)
   - **6 gifts** totaling **500 IC** exact (so Ishant can buy EVERYTHING!):
     1. *Certified Baketi Sticker Pack* — `100 IC`
     2. *Ishant's Own Edit* — `150 IC` (unlocks an **inline playable video thumbnail** right on the card + fullscreen icon & share ending!)
     3. *Emergency Chocolate Supply* — `50 IC`
     4. *Classified Memory Book* — `150 IC`
     5. *Random Keychains* — `50 IC`
     6. *Hari Patti 🌿* — **FREE (`0 IC`)** *(rudra ke liye)*
   - Instant `BUY` buttons, live updating receipt right below the grid, cart drawer, and locked parody receipt with unique Order ID.
7. **GX Express Delivery** — Animated handover sequence (`1 MINUTE`).
8. **The Final Drop** — Surprise 0 IC reveal of the combined photo frame gifted by **Roshan, Rudra & GX Art**.
9. **The Emotional Finale** — Restrained, genuine farewell callback to the 4-stop route.
10. **The Unhinged Ending** — Sudden comedy reboot, floating chaos, slightly longer side notifications, replay & shop coin reset controls.

---

## Customise Everything in One File

Open **`src/config.js`** to edit:
- Friend names, chapter text, inside jokes, and placeholder stats
- Product names, prices, stock counts, descriptions, and chocolate type
- Photo paths for Memories & Shop products (drop files in `public/assets/images/`)
- **`config.video.src`** — drop your real `.mp4` inside `public/assets/videos/` and update the path (e.g., `./assets/videos/ishant-edit.mp4`). Once configured, both the inline thumbnail player and fullscreen modal play the real video and enable the **Download Video** button.
- **`config.video.shareUrl`** and **`config.video.whatsappMessage`** — prepares the WhatsApp share link (does not pretend to attach the raw video file).
- **Audio drop-ins (`public/assets/audio/`):** Set `CONFIG.audio.bgMusic` (`bg-cozy.mp3`), `CONFIG.audio.memeSound` (`meme-sound.mp3`), and `CONFIG.audio.ishantDtc` (`ishant-dtc.mp3` — loops playfully inside the DTC mini-game!) whenever you get real recordings. Until then, cozy ambient synth music + meme drops + DTC loop fallback play automatically once sound is toggled ON.
- **Sharing online:** Since `vite.config.js` uses `base: './'`, you can easily share this on **GitHub Pages**, **Netlify Drop** (just drag-and-drop the `dist/` folder after running `npm.cmd run build`), or **Vercel** with zero code changes.

---

## Notes & Scope

- **No backend / no admin dashboard:** All shop state runs inside the current browser session (backed by `sessionStorage` so accidental refreshes preserve the cart/order).
- **Audio:** Muted by default. Procedural Web Audio API sound effects activate only when toggled on via the visible sound button.
- **Accessibility:** Supports `prefers-reduced-motion`, touch-friendly controls (no hover-only secrets), and Escape-key dismissal for drawers/modals.
- **Placeholder content:** Real friend photos, video edit, and personal joke details inside `src/config.js` are clearly marked placeholders ready to be swapped in.
