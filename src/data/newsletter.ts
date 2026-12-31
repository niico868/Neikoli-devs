/**
 * NEWSLETTER PAGE (/newsletter)
 * -----------------------------
 * Nico's plan (Dec 24 2026): weekly to start, more often as it grows. Tips for business owners,
 * everything Nico learns and is excited to share, plus Nico's own news and new builds.
 * Tutorials (video and written) are linked from the issues. Sent with MailerLite; sign-ups go
 * through POST /api/subscribe (worker/newsletter.ts). Signing up also unlocks the full prompts
 * on /builds once those are added.
 *
 * Past issues: add each one to `issues` after it goes out (newest first). Each gets its own page
 * later, so Google and AI tools can read and link to it.
 */
export const newsletterPage = {
  path: '/newsletter',
  title: 'Free Weekly Newsletter for Business Owners | Neikoli Builds',
  description: 'A free weekly email for business owners in Trinidad and Tobago: AI tools, website and marketing tips, honest caveats, tutorials and news on new builds.',
  // Nico, Dec 31 2026: the page is headed Daily Read; the sign-up pitch sits under today's read.
  h1: 'Daily Read',
  lede: 'One story worth your time each weekday on technology and what it means for the rest of us.',
  signup: 'One email a week with what I learned building websites and running businesses, in plain language, so you can use it in yours. Plus new ideas shaking up industries, the tech news that matters, and where I think tech and AI are heading.',
  cta: 'Send me the next edition',
  whatsIn: 'The innovations you may have missed while tech and AI move this fast, how everyday people can use AI for everyday things, and the interesting projects we\'re working on at',
};

/**
 * The studio name used in the newsletter copy ("the developer behind ___"). Confirmed by
 * Nico on Dec 31 2026: Neikoli Builds. Change it here and both newsletter lines follow.
 */
export const studioName = 'Neikoli Builds';

/** What each issue covers. */
export const covers = [
  { title: 'AI tools you can actually use', body: 'Which AI tools save a business owner real time, how I use them day to day, and how to start without a tech background.' },
  { title: 'Build it yourself, faster than you think', body: 'How easy it has become to sketch an idea, test it, and design simple, useful things for your own business.' },
  { title: 'The caveats nobody mentions', body: 'Where these tools go wrong, what to double-check, and when it is worth paying someone instead.' },
  { title: 'Website and marketing tips', body: 'Small changes that help people find you, trust you and buy from you, on your site and on social media.' },
  { title: 'Tutorials', body: 'Step-by-step video and written guides, linked from the issue whenever a tip needs more than a paragraph.' },
  { title: 'News and new builds', body: 'What I am building, what launched, and what I learned from it.' },
];

export interface Issue { number: number; date: string; title: string; summary: string; url?: string }
/** Sent issues, newest first. Empty until the first one goes out. */
export const issues: Issue[] = [];
