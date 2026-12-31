/**
 * HERO CONFIG
 * Every tunable value for the NEIKOLI hero lives here.
 * Change numbers, copy and colours in this one object; the code reads from it.
 */
export const HERO_CONFIG = {
  word: 'NEIKOLI',
  hint: 'Tap any letter. Each one does something.',

  colors: {
    paper: '#F4F1EA',
    ink: '#111111',
    accent: '#8B0F14',
  },

  layout: {
    widthRatio: 0.85,        // word spans this share of the viewport width
    maxHeightRatio: 0.34,    // ...but its font size never exceeds this share of viewport height
    verticalCenter: 0.44,    // where the word's centre sits (0 top, 1 bottom)
    letterSpacingEm: 0.0,    // extra tracking between letters
  },

  intro: {
    fragments: { desktop: 110, mobile: 64 }, // brief: 60 to 120
    fragmentSize: [3, 9],                    // min/max px
    assembleMs: 1600,                        // fragments fly in
    resolveMs: 450,                          // fragments turn into solid letters
    taglineDelayMs: 250,                     // after the letters resolve
  },

  physics: {
    gravity: 1.8,            // Matter.js gravity.y once letters are loose
    restitution: 0.35,       // bounce
    friction: 0.08,
    frictionAir: 0.012,
    density: 0.0018,
    throwBoost: 1.0,         // multiplies the release velocity of a thrown letter
    knockLooseSpeed: 4.5,    // a hit faster than this frees a resting letter
    returnDelayMs: 25000,    // idle time before knocked letters float home (Reset brings them back now)
    returnMs: 1300,          // length of the trip home
    returnEase: 'elastic.out(1, 0.55)',
    wallThickness: 200,
  },

  cursor: {
    glowSize: 360,           // desktop glow diameter in px
    glowOpacity: 0.16,
  },

  typing: {
    maxChars: 40,            // cap on spawned characters; oldest fade out
    sizeRatio: 0.28,         // spawned char size vs NEIKOLI letter size
    minSize: 34,
    triggers: ['hire', 'work', 'hello'],
    triggerTarget: '#contact',
  },

  tilt: {
    releaseAngle: 14,        // degrees of sideways tilt before letters come loose
    strength: 1.4,           // gravity at a 45 degree tilt
  },

  // The name as a stack. Each letter is cut into horizontal layers, like the layers of a
  // website. Moving the pointer through the word shears the layers it passes over;
  // they spring back into register. Scrolling opens the stack into a labelled exploded view.
  // Each label is a link to one of the site's guide pages (Nico, Dec 24 2026), so the exploded
  // view doubles as a menu. The same pages are in the header menu, so these stay out of the tab order.
  // (The K terminal's `stack` command keeps the technical layer names for the curious.)
  stack: {
    layers: 4,
    labels: [ // one per layer, top to bottom
      { text: 'Newsletter', href: '/newsletter' },
      { text: 'Insights', href: '/insights' },
      { text: 'Builds', href: '/builds' },
      { text: 'Industries', href: '/industries' },
    ],
    // Pointer shear
    radius: 240,             // px around the pointer that pushes layers
    gain: 0.12,              // how much of the pointer's sideways speed goes into a layer
    maxShiftRatio: 0.32,     // a layer never slides further than this share of the letter height
    stiffness: 0.055,        // spring pulling each layer back into register
    damping: 0.74,           // lower settles faster; 0.74 gives one soft overshoot, no bouncing
    ghostFullAtPx: 16,       // the red core reaches full strength once a layer is this far out
    ghostMax: 0.9,           // ...and full strength is this opacity
    // Intro
    introOffset: 1.6,        // layers start this many layer-heights out of register
    introStaggerMs: 90,      // bottom layer settles first, then each layer above it
    // Exploded view (scroll)
    gapRatio: 0.5,           // gap between layers at full explode, as a share of a layer's height
    minGapPx: 30,            // ...but never smaller than this, so the labels have room
    minGapPxPhone: 44,       // on screens under 700px wide, where the layers are thin
    obliqueRatio: 0.35,      // sideways step per layer, giving the stack a sense of depth
    // Holographic double exposure while the stack is open: a textured red copy and a second
    // shade of ink behind each layer, offset right and down (as a share of the letter height).
    holo: {
      redX: 0.09, redY: 0.035,
      shadeX: 0.14, shadeY: -0.02,  // the second shade drifts up-right, the red down-right: two exposures, not a shadow
      vary: 0.35,            // each layer's offset differs by up to this share, so the layers don't line up like a shadow
      shimmer: 0.12,         // slow drift of the offsets while the stack is open (0 to switch off)
      flight: 1.6,           // how strongly it trails behind the word on its flight to the nav
    },
  },

  // Letter powers: one tap on a letter runs its power (the O runs keepy-uppy).
  // Code lives in src/scripts/hero/powers.ts; the words live here.
  powers: {
    network: {   // N
      caption: 'Brands built with so far. Tap one.',
    },
    envision: {  // E
      label: 'Type your business name',
      placeholder: 'Your business',
      sample: 'YOUR BRAND',
      note: 'Same care, your name on it.',
      cta: "Let's build it →",
    },
    terminal: {  // K
      boot: ['Last login: just now on neikoli.com', 'Welcome. Type help to see what this terminal can do.'],
      help: [
        'whoami     who builds this',
        'stack      what each layer is built with',
        'ls         list the sections of this site',
        'cd <name>  jump to a section (work, services, clients...)',
        'hire       ask the Assistant about your project',
        'book       book a 15-minute call',
        'clear      clear the screen   ·   exit   close the terminal',
      ],
      whoami: [
        'Nico, founder of Nexus Forge.',
        'Full-stack developer in Trinidad & Tobago, building websites',
        'and the systems behind them for real businesses.',
      ],
      stack: [
        '01 Interface       Astro, HTML/CSS, GSAP motion',
        '02 Logic & APIs    TypeScript, Cloudflare Workers, Claude API',
        '03 Data            Supabase (Postgres), forms, dashboards',
        '04 Infrastructure  Cloudflare edge hosting, CI from GitHub',
      ],
      bookUrl: 'https://cal.com/neikoli-dev-dwosum/15min',
    },
    launch: {    // L
      steps: [
        'Pulling the latest code from main',
        'Installing dependencies',
        'Building pages',
        'Optimising images and fonts',
        'Checking accessibility, SEO and speed',
        'Deploying to the edge',
      ],
      live: 'Live at neikoli.com',
      cta: 'Launch yours →',
    },
  },

  // Scroll story: about 3 wheel clicks open the stack, then one more locks it and sends it to the nav.
  // A mouse wheel click scrolls about 100px, so explodePx 300 = ~3 clicks.
  scroll: {
    explodePx: 300,          // scroll distance of the exploded view, in px
    releasePx: 24,           // scroll past the limit before the release fires (the start of the 4th click)
    explodeEase: 'power2.inOut',
    // Release plays in real time, not with the scroll, so it is equally crisp for slow and fast scrollers.
    lockSec: 0.42,           // layers slam back together
    lockEase: 'expo.in',
    dockDelaySec: 0.34,      // the word starts flying to the nav just as the layers lock
    dockSec: 0.55,
    dockEase: 'power3.inOut',
  },

  // Keepy-uppy: single click/tap on the O drops a ball. Hold the pointer (mouse
  // button or finger) under it to kick it back up. Ball touching the floor ends the game.
  game: {
    letterIndex: 4,          // which letter starts the game (4 = the O)
    ballSize: { desktop: 84, mobile: 62 },  // diameter in px
    kickHeight: 0.48,        // a kick lifts the ball about this share of the screen height
    kickSideways: 7,         // max sideways speed from an off-centre kick
    footReach: 26,           // px around the ball edge that counts as touching it
    kickCooldownMs: 160,
    restitution: 0.42,
    maxScores: 10,           // only the top 10 are kept and shown
    storageKey: 'neikoli:keepy-uppy:v1',
    hint: 'Move your mouse into the ball to kick it',
    hintTouch: 'Hold under the ball to kick it up',
    swipeBoost: 0.55,        // how much of the mouse's speed (px/frame) goes into the ball
    maxSwipe: 90,            // cap on that speed, so one flick can launch it off screen but not to infinity
    swipeMinSpeed: 6,
    wallBreakSpeed: 30,      // px/frame: only a sideways hit faster than this escapes through the side walls
    wallBounce: 0.7,         // speed kept after bouncing off a side wall
  },

  // Double-click / double-tap a letter to flip it and reveal a card.
  // One entry per letter, in order. Edit freely.
  reveals: [
    { title: 'About Nico', body: 'Founder of Nexus Forge. Builds websites and the systems behind them.', href: '#about', cta: 'Read the story' },
    { title: 'Experience', body: 'Sites, booking dashboards and custom builders for real businesses.', href: '#work', cta: 'See the work' },
    { title: 'Ideas lab', body: 'Experiments, prototypes and things in the oven.', href: '#smugglers-paradise', cta: 'Take a look' },
    { title: 'Clients', body: "Cathy's Clean Green Classics, Melt Elite Aesthetics and more.", href: '#clients', cta: 'Meet them' },
    { title: 'Origin story', body: "It started with my mother's site, my father's and my own.", href: '#about', cta: 'How it began' },
    { title: 'Daily Read', body: 'One story worth your time each weekday, on technology and what it means for the rest of us.', href: '#newsletter', cta: 'Read the latest' },
    { title: 'Inquire', body: 'Ask the assistant, message me, or book a call.', href: '#contact', cta: 'Start a project' },
  ],
} as const;

export type HeroConfig = typeof HERO_CONFIG;
