/**
 * HERO CONFIG
 * Every tunable value for the NEIKOLI hero lives here.
 * Change numbers, copy and colours in this one object; the code reads from it.
 */
export const HERO_CONFIG = {
  word: 'NEIKOLI',
  tagline: "Full-stack development from an entrepreneur's mindset. Bringing the same care and purpose you put into your business/organization, into your build.",
  hint: 'Grab the letters.',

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
    radius: 220,             // px around the pointer that affects letters
    push: 18,                // max px a letter leans away
    tilt: 6,                 // max degrees a letter rotates while leaning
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

  scroll: {
    heroScrollVh: 220,       // how long (in viewport heights) the hero scroll story lasts
    // Rubber band: the whole word stretches as one piece (letters stay touching),
    // then snaps back and shoots up into the top-left logo.
    maxOffscreen: 0.3,       // at the peak, the end letters (N and I) may hang this share of their width off screen
    thinAtPeak: 0.16,        // at the peak the middle letters get this much shorter, like a stretched band thinning
    thinAtEnds: 0.35,        // ...and the end letters thin only this share of that, so the middle bows in most
    snapEase: 'back.out(2.6)', // the release: overshoots a little narrower than normal, then settles
    dockAt: 0.75,            // the word starts flying to the logo once it is this far back to normal size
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
    wallBounce: 0.7,         // speed kept after bouncing off a side wall        // px/frame: faster than this kicks from any side, not just from below
  },

  // Double-click / double-tap a letter to flip it and reveal a card.
  // One entry per letter, in order. Edit freely.
  reveals: [
    { title: 'About Nico', body: 'Founder of Nexus Forge. Builds websites and the systems behind them.', href: '#about', cta: 'Read the story' },
    { title: 'Experience', body: 'Sites, booking dashboards and custom builders for real businesses.', href: '#work', cta: 'See the work' },
    { title: 'Ideas lab', body: 'Experiments, prototypes and things in the oven.', href: '#smugglers-paradise', cta: 'Take a look' },
    { title: 'Clients', body: "Cathy's Clean Green Classics, Melt Elite Aesthetics, Bruffels × PTP and more.", href: '#work', cta: 'Meet them' },
    { title: 'Origin story', body: "It started with my mother's site, my father's and my own.", href: '#about', cta: 'How it began' },
    { title: 'Live build: Bruffels × PTP', body: 'In progress right now. Watch it come together.', href: '#live-build', cta: 'View the build' },
    { title: 'Inquire', body: 'Ask the assistant, message me, or book a call.', href: '#contact', cta: 'Start a project' },
  ],
} as const;

export type HeroConfig = typeof HERO_CONFIG;
