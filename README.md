# neikoli.com

Portfolio, client-intake hub and private dashboard for Nico (Nexus Forge).

See [docs/PLAN.md](docs/PLAN.md) for the stack, file structure, phases and test checklist.

```
npm install
npm run dev
```

Hero tuning (gravity, bounce, timings, colours, copy, reveal cards): `src/scripts/hero/config.ts`.

Search and AI visibility (titles, structured data, robots.txt, llms.txt, share card): see [docs/SEO.md](docs/SEO.md).

```
npm run build && npm run seo:check   # checks everything Google and AI assistants read
npm run og                           # re-render the share card and icons
npm run indexnow                     # tell Bing / ChatGPT search the site changed
```
