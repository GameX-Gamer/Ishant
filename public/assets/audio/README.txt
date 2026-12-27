AUDIO DROP-IN SLOTS FOR ISHANT.EXE
==================================
All sounds work out of the box using procedural Web Audio API synthesis
(cozy background pad, meme drops, horns, chimes, DTC loop fallback).

Whenever you get real audio files, simply drop them into THIS folder
and update the matching path inside src/config.js -> CONFIG.audio:

1. bg-cozy.mp3
   -> Cozy background music loop (plays gently whenever SFX/Audio is ON).
   -> Set CONFIG.audio.bgMusic = './assets/audio/bg-cozy.mp3'

2. meme-sound.mp3
   -> Crazy meme SFX triggered randomly in Chaos, Game, and Ending.
   -> Set CONFIG.audio.memeSound = './assets/audio/meme-sound.mp3'

3. ishant-dtc.mp3
   -> Recording of Ishant saying "DTC" (loops playfully inside the
      BHAI KI DTC — THE LAST ROUTE mini-game and DTC horn/loop button!).
   -> Set CONFIG.audio.ishantDtc = './assets/audio/ishant-dtc.mp3'

4. finale.mp3 (optional)
   -> Warm track for Memories / Emotional Finale.
   -> Set CONFIG.audio.finaleTrack = './assets/audio/finale.mp3'
