# YourPlace Music School website

Next.js, TypeScript and Tailwind CSS, with Sanity for content and Resend for form emails.

## Run it

```bash
npm install
cp .env.example .env.local   # set FORMS_DRY_RUN=1 and SHOW_DRAFTS=1 for local work
npm run dev
```

`npm test` runs the directory, privacy and form tests. `npm run typecheck`, `npm run lint` and `npm run build` check the rest. `npm run build` stops if `SHOW_DRAFTS` is on, because preview notes would be public. For a build with drafts, use `npm run build:preview`.

## Deploy

Every push to `main` updates the live site on Vercel (project `yourplacemusicschool`). Other branches get a private preview.

Keys are set in Vercel, never in this repo. `.env.example` lists them all. Without the Resend keys, forms ask people to call. Without the Clerk keys, student accounts are off.

## Where things are

| Path | What it does |
|---|---|
| `content/` | Seed content copied from the live site |
| `lib/content.ts` | The only place content is loaded, from Sanity or the seed files |
| `lib/directory.ts` | Teacher search, filters, sorting and the public API shape |
| `lib/submit.ts` | Form checks, rate limit, spam checks and email |
| `lib/map-shapes.ts` | Neighbourhood outlines for the maps |
| `app/cities/[city]`, `app/neighborhoods/[slug]` | City and neighbourhood pages |
| `app/globals.css` | The five brand colours and the roles built from them |
| `docs/integration-contract.md` | What the backend needs to provide |
| `studio/` | Sanity Studio, a separate app |

## Connect Sanity

1. Create a Sanity project with a **private** dataset called `production`.
2. In `studio/`, run `npm install`, set `SANITY_STUDIO_PROJECT_ID`, then `npm run dev`.
3. Run `npm run seed:sanity`, then `npx sanity dataset import ../content/sanity-seed.ndjson production` from `studio/`.
4. Set `SANITY_PROJECT_ID` and `SANITY_READ_TOKEN` (viewer access) for the website.

From then on the seed files are ignored. Imported testimonials stay hidden until someone ticks "permission". Edits show on the site within about 5 minutes.

## Student accounts (Clerk)

The Clerk application is "YourPlace Music School". To work on another computer, run `npx clerk@latest auth login`, then `npx clerk@latest link` and `npx clerk@latest env pull`. Copy the four `/student` addresses from `.env.example`.

Local keys are for development only. Before launch, create a production instance with `npx clerk@latest deploy` and put its keys on Vercel. The site won't build without Clerk keys.

## Deploy to Vercel

Set the variables in `.env.example`. Leave `SHOW_DRAFTS` and `FORMS_DRY_RUN` empty. Add the Upstash variables so rate limits are shared between servers. Without Resend, forms show an error with the school's phone number.

## Add a city or neighbourhood

Add it in the CMS. A new city stays a draft until you set it to live. To put a neighbourhood on the map, add its outline to `lib/map-shapes.ts` using the same slug.
