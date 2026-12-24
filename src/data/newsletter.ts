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
  title: 'Free Weekly Newsletter for Business Owners | Neikoli',
  description: 'A free weekly email for business owners in Trinidad and Tobago: AI tools, website and marketing tips, honest caveats, tutorials and news on new builds.',
  h1: 'The Neikoli newsletter',
  lede: 'One email a week with what I learn building websites and running businesses, in plain language, so you can use it in yours.',
  cadence: 'Every week. Free. Unsubscribe in one click.',
};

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
