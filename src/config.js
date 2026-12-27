/**
 * =============================================================================
 * ISHANT.EXE — CENTRAL CONFIGURATION
 * =============================================================================
 * Edit ANY text, name, joke, price, stock count, audio file, photo path,
 * video URL, or WhatsApp share message right here.
 * =============================================================================
 */

export const CONFIG = {
  meta: {
    project: 'ISHANT.EXE',
    creator: 'GX ART',
    recipient: 'ISHANT RATHORE',
    status: 'UNDER INVESTIGATION',
    version: '2026.12',
    occasion: 'Belated Birthday + Farewell Experience',
    subtitle:
      'AN UNAUTHORIZED INVESTIGATION INTO THE EXISTENCE OF ISHANT RATHORE.',
    playlistUrl: '' // Optional: paste Spotify/YouTube playlist URL later
  },

  /**
   * Drop real audio files inside public/assets/audio/ and paste their path here.
   * While left empty (''), procedural Web Audio synthesis plays automatically
   * once the user toggles sound ON (always muted by default).
   */
  audio: {
    bgMusic: '', // e.g. './assets/audio/bg-cozy.mp3'
    memeSound: '', // e.g. './assets/audio/meme-sound.mp3'
    ishantDtc: '', // e.g. './assets/audio/ishant-dtc.mp3' (fun loop inside DTC mini-game!)
    finaleTrack: '' // e.g. './assets/audio/finale.mp3'
  },

  friends: ['Ishant', 'Rudra', 'रोशन', 'GX Art'],

  /** Chapter metadata for the minimal HUD progress rail */
  chapters: [
    { id: 'intro', code: '00', label: 'PROLOGUE' },
    { id: 'dtc', code: '01', label: 'BHAI KI DTC' },
    { id: 'game', code: '02', label: 'LAST ROUTE' },
    { id: 'chaos', code: '03', label: 'THE CHAOS' },
    { id: 'memories', code: '04', label: 'THE MEMORIES' },
    { id: 'shop', code: '05', label: 'BHAI KI DUKAAN™' },
    { id: 'delivery', code: '06', label: 'GX EXPRESS' },
    { id: 'finalDrop', code: '07', label: 'FINAL DROP' },
    { id: 'finale', code: '08', label: 'FINALE' },
    { id: 'ending', code: '09', label: 'ERROR' }
  ],

  /** Chapter 01 — Bhai Ki DTC */
  dtc: {
    breakingLabel: 'BREAKING NEWS',
    headlineTop: 'DTC HAS A',
    headlineAccent: 'NEW OWNER.',
    headlineTwist: 'APPARENTLY.',
    routeTag: 'ROUTE 420 // SCHOOL → GHAR',
    establishedLines: ['"Bhai ki DTC."', '"Bhai ke papa ki DTC hai."'],
    stamps: [
      'PUBLIC TRANSPORT DEPARTMENT OF BAKETI',
      'UNAUTHORIZED VEHICLE DETECTED',
      'OWNER: NOT CONFIRMED',
      'BAKETI LEVEL: EXTREME'
    ],
    docFields: [
      { label: 'FILE NO.', value: 'DTC-BK-2026-01' },
      { label: 'PASSENGER COUNT', value: '4 (1 MISSING SOON)' },
      { label: 'TICKET PRICE', value: '₹0 (BHAI SE PANGA MAT LE)' },
      { label: 'CLEARANCE', value: 'TOTALLY UNOFFICIAL' }
    ],
    outroLabel: 'SUBJECT IDENTIFIED.',
    outroName: 'ISHANT RATHORE.'
  },

  /** Mini-Game — BHAI KI DTC: THE LAST ROUTE (between DTC & The Chaos) */
  game: {
    title: 'BHAI KI DTC',
    subtitle: 'THE LAST ROUTE',
    introTitle: 'WELCOME TO BHAI KI DTC.',
    introLine:
      'Driver: Ishant Rathore. Experience: questionable. Confidence: unlimited.',
    dtcLoopLabel: 'ISHANT "DTC" LOOP',
    announcements: [
      'Conductor: Ticket le le bhai!',
      'Brake fail hai ya confidence high?',
      'Rudra piche se chillaya: slow chala!',
      'Pothole alert! Suspension crying.',
      'Bhai ki DTC side maang rahi hai!',
      'Roshan safely seat pakad ke baitha hai.'
    ],
    hitQuips: [
      'Bumper bacha gaya bhai!',
      'Arrey pothole tha ya khadda!',
      'DTC ka suspension zinda hai!',
      'Chal koi nahi, horn baja!'
    ],
    stops: [
      {
        name: 'ISHANT',
        line: 'Pehla stop. Roz ki tarah.'
      },
      {
        name: 'RUDRA',
        line: 'Ab iski baketi kaun jhelega?'
      },
      {
        name: 'रोशन',
        line: 'Gang ka route abhi bhi same hai.'
      },
      {
        name: 'GX ART',
        line: 'Last stop. Par journey khatam thodi hui hai.'
      }
    ],
    ending: {
      badge: 'ROUTE COMPLETED.',
      headline: '4 STOPS. ONE SQUAD.',
      nostalgia: 'Roz ka ye route kabhi special lagega, socha nahi tha.',
      nextStop: 'NEXT STOP: UNKNOWN.',
      reassure: 'Par bhai, contact khatam thodi ho raha hai.',
      snap: 'CHAL AB UTTAR. INVESTIGATION ABHI BAAKI HAI.'
    }
  },

  /** Chapter 03 — The Chaos */
  chaos: {
    eyebrow: 'DOSSIER // CASE FILE #04',
    title: 'THE CHAOS.',
    lead: 'Known statements, questionable evidence, and completely unverified statistics gathered from the gang.',
    featuredQuotes: [
      {
        quote: 'Teri baketi peak level ki hoti hai.',
        tag: 'EXHIBIT A',
        note: 'Confirmed by 3 out of 3 survivors.'
      },
      {
        quote: 'Bhai tu jayega toh Rudra ki kon todega?',
        tag: 'EXHIBIT B',
        note: 'Unresolved national crisis.'
      },
      {
        quote: 'Chal, Chal, Chal..',
        tag: 'EXHIBIT C',
        note: 'Famous last words before absolute baketi.'
      },
      {
        quote: 'Chalega? Him: kaha. YAHAHAHAAH',
        tag: 'EXHIBIT D',
        note: 'Funfact: Victim Rudra — gets trapped in this easily.'
      }
    ],
    /** Classified files — updated with exact squad jokes */
    files: [
      {
        id: 'file-1',
        code: 'CF-01',
        title: 'KICK PROTOCOL',
        stamp: 'CLASSIFIED',
        redacted: 'PRINCE WARNING // EXTREME',
        detail: 'Imagine what would happen if you try to kick prince? IYKYK.'
      },
      {
        id: 'file-2',
        code: 'CF-02',
        title: 'BSES & RUDRA FILES',
        stamp: 'URGENT',
        redacted: 'HIGH VOLTAGE CONTEXT',
        detail:
          'Bhai ke papa BSES me ha isliye jyada nahi bol sakta. Par tabhi Rudra Gay ha!'
      },
      {
        id: 'file-3',
        code: 'CF-03',
        title: 'ATTENDANCE & DTC TIMING',
        stamp: 'SUSPECT',
        redacted: '53% ATTENDANCE RECORD',
        detail:
          'rooj school jaldi a jata ha (DTC), par phir bhi late ghar jata ha. 53% percent attendence thi iski. Btw: Ishant patti chaiye?'
      },
      {
        id: 'file-4',
        code: 'CF-04',
        title: 'ROSHAN & KANAK STORE',
        stamp: 'TOP SECRET',
        redacted: 'GAMEPAD MASTER DETECTED',
        detail:
          'Roshan = गेपैड मास्टर (iske alwa kuch aya hi nahi dimag me). btw ishant kanak store chalega?'
      }
    ],
    /** Editable counters */
    counters: [
      { label: 'BAKETI INDEX', value: '999+', note: 'Off the charts' },
      { label: 'ATTENDANCE', value: '53%', note: 'Still arrived early' },
      { label: 'STOP ORDER', value: '01/04', note: 'First to drop off' },
      { label: 'REAL MEMORIES', value: 'INF', note: 'Cannot be counted' }
    ],
    /** Trigger Baketi toast lines */
    notifications: [
      'Haka baka ishant bhai chakka',
      'Prince: Neet dega ya jee?',
      'Roshan: मोबा लीजेंड 5v5 !',
      'Utkarsh: [EDIT YOUR LINE IN src/config.js]',
      'gaurav be like i am cool af',
      'Adwitya: do you know about "pneumonoultramicroscopicsilicovolcanoconiosis"?',
      'ishant be like: oye sun, G maara.',
      'Prince Chaiss',
      'Prince: "chacha vaste gana huiyya"',
      'Gaurav photographer ka 14.',
      'ALERT: Baketi threshold breached.',
      'Bhai ki DTC is idling outside.',
      'GX Art wasted too many hours on this.'
    ]
  },

  /** Chapter 04 — The Memories (4-Stop Journey) */
  memories: {
    eyebrow: 'CHAPTER 04 // AFTER SCHOOL',
    title: 'FOUR STOPS. ONE RAASTA.',
    anchorLine: 'Raasta wahi rahega, bas ab ek stop pe tu nahi milega.',
    note: 'Add real photos anytime in public/assets/images/ & src/config.js.',
    stops: [
      {
        number: '01',
        name: 'ISHANT',
        role: 'FIRST STOP',
        caption:
          'First drop. Loudest exit. Pehla banda jo gayab hota tha — aur ab permanently shift hone wala hai.',
        slotLabel: 'PHOTO SLOT 01 // ISHANT',
        photo: '' // e.g. './assets/images/ishant-stop-1.jpg'
      },
      {
        number: '02',
        name: 'RUDRA',
        role: 'SECOND STOP',
        caption:
          'Sabse jyada tode jana wale. Secondary chaos station — bina Ishant ke roast department ab understaffed chalega.',
        slotLabel: 'PHOTO SLOT 02 // RUDRA',
        photo: '' // e.g. './assets/images/rudra-stop-2.jpg'
      },
      {
        number: '03',
        name: 'रोशन',
        role: 'THIRD STOP',
        caption:
          'Mid-route witness. yaha pe bhi isne safe play kara isliye koi joke nahi aya.',
        slotLabel: 'PHOTO SLOT 03 // रोशन',
        photo: '' // e.g. './assets/images/roshan-stop-3.jpg'
      },
      {
        number: '04',
        name: 'GX ART',
        role: 'FINAL STOP',
        caption:
          'Last drop. Jahan pahunchte hi dimaag mein ye faltu website banane ka idea aaya.',
        slotLabel: 'PHOTO SLOT 04 // GX ART',
        photo: '' // e.g. './assets/images/gxart-stop-4.jpg'
      }
    ]
  },

  /** Chapter 05 — BHAI KI DUKAAN™ */
  shop: {
    brand: 'BHAI KI DUKAAN™',
    deliveryPartner: 'GX EXPRESS',
    currency: 'IC',
    currencyName: 'ISHANT COINS',
    startingBalance: 500,
    tagline: 'NO REAL MONEY. NO REAL RETURNS. BUY EVERYTHING WITH 500 IC.',
    /**
     * Exact total across all 6 gifts = 100 + 150 + 50 + 150 + 50 + 0 = 500 IC!
     * Ishant can buy literally EVERYTHING with his 500 IC balance.
     */
    products: [
      {
        id: 'stickers',
        code: 'ITEM-01',
        name: 'Certified Baketi Sticker Pack',
        price: 100,
        stock: 1,
        type: 'physical',
        accent: '#B7F34A',
        tag: 'PRINT DROP',
        description:
          'Officially unofficial stickers for an unnecessarily baketi individual.',
        details: [
          'Inside jokes',
          'DTC references',
          "Ishant's name",
          'Anime-inspired designs',
          'Funny labels'
        ],
        photo: ''
      },
      {
        id: 'edit',
        code: 'ITEM-02',
        name: "Ishant's Own Edit",
        price: 150,
        stock: 1,
        type: 'video',
        accent: '#4968FF',
        tag: 'DIGITAL EXCLUSIVE',
        description:
          'An extremely confidential visual representation of Ishant Rathore.',
        details: [
          'Instant unlock on thumbnail',
          'Inline play + fullscreen player',
          'WhatsApp squad share link'
        ],
        photo: ''
      },
      {
        id: 'chocolate',
        code: 'ITEM-03',
        name: 'Emergency Chocolate Supply',
        price: 50,
        stock: 1,
        type: 'physical',
        accent: '#FF5A36',
        tag: 'RATION PACK',
        chocolateType: 'Surprise Flavour',
        description:
          'Emergency food supply for situations involving extreme baketi.',
        details: ['Instant sugar recovery', 'Pocket-sized survival kit'],
        photo: ''
      },
      {
        id: 'memory-book',
        code: 'ITEM-04',
        name: 'Classified Memory Book',
        price: 150,
        stock: 1,
        type: 'physical',
        accent: '#FFCB45',
        tag: 'RESTRICTED PRINT',
        description:
          'Restricted access. Contains highly confidential squad memories.',
        details: [
          'Group photos',
          'Inside jokes',
          'Personal messages',
          'School memories'
        ],
        photo: ''
      },
      {
        id: 'keychains',
        code: 'ITEM-05',
        name: 'Random Keychains',
        price: 50,
        stock: 1,
        type: 'physical',
        accent: '#4968FF',
        tag: 'LOOT DROP',
        description:
          'Certified bag charm collection — zero logic, 100% baketi drip.',
        details: ['Surprise designs', 'Pocket flex', 'School bag approved'],
        photo: ''
      },
      {
        id: 'hari-patti',
        code: 'ITEM-06',
        name: 'Hari Patti 🌿',
        price: 0,
        isFree: true,
        stock: 1,
        type: 'physical',
        accent: '#B7F34A',
        tag: 'FREE DROP',
        description: 'Fresh stock from the vault — (rudra ke liye).',
        details: ['Totally FREE (0 IC)', 'Special Rudra edition', 'Handle with laughs'],
        photo: ''
      }
    ]
  },

  /** Special configuration for Product 02 — Ishant's Own Edit */
  video: {
    title: "ISHANT'S OWN EDIT",
    subtitle: 'CLASSIFIED REEL // 2026',
    src: '', // e.g. './assets/videos/ishant-edit.mp4'
    poster: '', // e.g. './assets/images/edit-poster.jpg'
    shareUrl: 'https://example.com/ishant-edit',
    whatsappMessage:
      'Oye gang! Dekho ISHANT.EXE se mera official edit unlock hua hai 💀🔥',
    endHeading: 'SHARE WITH THE GANG.',
    endSubtext: 'Download option appears automatically once the video file is configured.'
  },

  /** Delivery Sequence — GX EXPRESS */
  delivery: {
    brand: 'GX EXPRESS',
    headline: 'ORDER CONFIRMED.',
    statusHeadline: 'Bhai ka samaan nikal gaya.',
    eta: '1 MINUTE',
    message: 'Please remain at your seat. Baketi is on its way.',
    steps: [
      { label: 'ORDER LOCKED', sub: 'No backsies.' },
      { label: 'GX PACKING', sub: 'Checking baketi levels.' },
      { label: 'OUT FOR HANDOVER', sub: '1 minute away.' },
      { label: 'DELIVERED IN PERSON', sub: 'Look at GX Art right now.' }
    ],
    notifications: [
      'GX EXPRESS picked up your parcel.',
      'Delivery partner is literally sitting near you.',
      'ETA updated: 1 MINUTE (probably).',
      'Signature required: One awkward smile.'
    ]
  },

  /** The Final Drop (Surprise free collective gift) */
  finalDrop: {
    teasers: [
      'WAIT.',
      'ONE LAST DELIVERY.',
      'THIS ONE IS NOT AVAILABLE IN THE STORE.'
    ],
    title: 'THE FINAL DROP.',
    tagline: 'Many legends. One frame. Countless memories.',
    subnote:
      'Combined photo-frame collage of the whole gang — gifted by Roshan, Rudra & GX Art.',
    badge: 'PRICE: 0 IC // PRICELESS'
  },

  /** Emotional Finale */
  finale: {
    eyebrow: 'STOP 01 → 04 // ALWAYS',
    lines: [
      'Pata nahi kab ye roz milna, normal se memories ban jayega.',
      'Raasta wahi rahega, bas ab ek stop pe tu nahi milega.'
    ],
    signoff: 'Happy Belated Birthday & All The Best, Ishant.',
    from: '— Rudra, रोशन & GX Art'
  },

  /** The Unhinged Ending */
  ending: {
    errorLines: [
      'SYSTEM ERROR.',
      'TOO MUCH EMOTIONAL DAMAGE.',
      'REBOOTING BAKETI PROTOCOL...'
    ],
    bigWords: [
      'RONE KA NAHI',
      'BAKETI ZINDA HAI',
      'BHAI KI DTC',
      'NO REFUNDS',
      'TATA BYE BYE'
    ],
    popups: [
      'WARNING: Sentiments exceeded 10%.',
      'Rudra ki ab kon todega??',
      'GX Art spent way too much effort.',
      'Ishant Coins are worthless btw.',
      'Happy Birthday late-latif.'
    ],
    toastDuration: 4200, // Slightly longer side notifications on the final screen
    finalHeadline: 'AB CHAL, GIFT UTHA.',
    finalSub: 'ISHANT.EXE HAS CRASHED SUCCESSFULLY. © GX ART 2026'
  }
};
