# Integration contract: website and backend

For whoever builds the YourPlace backend. The site runs today on working stand-ins for everything below. Keep these shapes and the design won't need to change.

## Rules

1. **One owner for each kind of data.** Teachers, areas and prices live in the backend or in Sanity, never both.
2. **`lib/content.ts` is the only file that loads content.** Replace the function bodies there. The return types are in `lib/types.ts`.
3. **Slugs are permanent IDs.** They appear in URLs, filters and trial requests. If one changes, add a redirect in `next.config.ts`.
4. **Private fields never leave the backend.** `toPublicTeacher` in `lib/directory.ts` lists every field the API may return. Admin notes, home addresses, phone numbers and record checks aren't on it.
5. **Unknown is a valid answer.** Send `ask` when you don't know if a teacher has room. The site never guesses.

## How the data connects

`City.slug` → `Area.city` → `Teacher.areas[]`, and `Instrument.slug` → `Teacher.instruments[]`

City pages, neighbourhood pages, both maps and the directory all count from the same teacher list, so they can't disagree. A neighbourhood appears on the map, in the menu and in search engines only when at least one teacher lists it.

| Function | Returns | Used by |
|---|---|---|
| `getCities` | `City[]`; `status` is `live` or `draft` | Menu, city pages, sitemap |
| `getAreas` | `Area[]`; each belongs to one city | Neighbourhood pages, maps, filters, forms |
| `getInstruments` | `Instrument[]` | Menu, filters, forms |
| `getTeachers` | `Teacher[]`, public fields only | Directory, profiles, maps |
| `getPricing` | `Pricing`; `approved` hides the preview warning | Pricing, city and neighbourhood pages |
| `getPolicies` | `Policies`; `reviewedOn` shows the review date | Policies |
| `getFaqs`, `getTestimonials`, `getMiniLessons`, `getProgram`, `getSettings` | See `lib/types.ts` | Their pages |

Two things need the school's permission before they are returned: testimonials, and mini-lesson media (`mediaUrl`).

## Availability

| Value | Shown as | Trial button |
|---|---|---|
| `accepting` | Welcoming new students | Book a free trial |
| `limited` | A few spots left | Book a free trial |
| `ask` | Ask about openings | Book a free trial |
| `waitlist` | Waitlist only | Join the waitlist |
| `full` | Not taking new students | Find a similar teacher |

## Teacher search

`GET /api/teachers`

| Parameter | Value |
|---|---|
| `q` | Up to 80 characters; matches name, bio, styles and languages |
| `city`, `area`, `instrument` | A slug |
| `availability` | One of the values above |
| `format` | `in-home`, `online` or `studio` |
| `page`, `pageSize` | From 1; `pageSize` up to 48, default 9 |

Order never shuffles between pages: availability, then the school's own order, then slug. Invalid values return `400`. No matches return `200` with an empty list and a message. `GET /api/teachers/[slug]` returns one teacher, or `404`.

The `/teachers` page uses the same parameter names, so any filtered view can be linked.

## Forms

`POST /api/trial`, `/api/contact` and `/api/apply`, all JSON. Field rules are in `lib/forms.ts`.

A trial request carries what the visitor already chose:

```json
{
  "name": "…", "email": "…", "phone": "",
  "student": "child | teen | adult | several",
  "city": "Victoria",
  "area": "Langford",
  "instrument": "Piano",
  "teacher": "Set when the request starts from a profile",
  "times": "", "message": ""
}
```

`city`, `area`, `instrument` and `teacher` are display names, because today they go into an email. If you store requests, switch them to slugs in `TrialForm`. To prefill the form, link to `/free-trial?area=langford&instrument=piano`. Area slugs are unique, so the city follows from the area.

| Status | Meaning | What the visitor sees |
|---|---|---|
| `200` | Accepted | Success message |
| `422` | `errors` has a message for each field | Messages beside the fields |
| `403` | Request came from another website | Error message |
| `429` | Too many tries | Asked to wait |
| `502`, `503` | Not delivered | Error with the school's phone number; answers are kept |

Never return `200` for something that wasn't delivered. The one exception is suspected spam, which is dropped quietly. Submissions are emailed, not stored. If you store them, keep them behind staff login and agree how long to keep them.

## Student accounts

Two separate systems, with separate logins:

| | Clerk | My Music Staff |
|---|---|---|
| Holds | Website account: name, email, sign-in method | Schedule, invoices, lesson records |
| Where | `/student/login`, `/student/signup`, `/student` | `settings.portalUrl` |

- Anyone can create a website account. Having one doesn't prove someone is a student, so never show lesson data based on it alone. Match the person to a student record first.
- `/student` checks the login on the server with `auth.protect()`. Do the same in any new private page or API route. `proxy.ts` makes the login available but doesn't block anything by itself.
- To store something for a student, use Clerk's `userId` as the key.
