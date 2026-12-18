# Creators.app — onboarding & Bookings

This is my implementation of the **Assignment** Figma file. It covers:

- **Landing page and sign-in**: email or phone, password or one-time code, and "forgot password".
- **Profile setup**: a cropped profile photo, and a live check that the username is free.
- **Website preview**: theme colour and font.
- **Bookings**: the module where fans and brands request paid 1:1 calls, and the creator accepts or declines them, manages upcoming calls and sets weekly hours and prices.

Every screen in the file works end to end against a small mock API, so you can click through the whole flow without a backend.

**Stack:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4.
**Libraries:** Radix primitives, TanStack Query, React Hook Form + Zod, Zustand, Sonner, react-easy-crop, date-fns, Phosphor icons.

---

## Getting started

```bash
nvm use            # Node 22 (see .nvmrc); anything >= 20.9 works
npm install
npm run dev        # http://localhost:3000
```

| Script                            | What it does                                                                      |
| --------------------------------- | --------------------------------------------------------------------------------- |
| `npm run dev`                     | Dev server                                                                        |
| `npm run build && npm start`      | Production build                                                                  |
| `npm run lint`                    | ESLint (Next + TypeScript rules)                                                  |
| `npm run typecheck`               | `tsc --noEmit`                                                                    |
| `npm run format` / `format:check` | Prettier, with Tailwind class sorting                                             |
| `npm test`                        | Vitest unit tests (formatting, validation, scheduling rules)                      |
| `npm run test:e2e`                | Playwright: sign-in, sign-up, accept/decline, unsaved changes (desktop + Pixel 7) |

CI (`.github/workflows/ci.yml`) runs lint, typecheck, format check, unit tests and a build on every push and pull request.

### Demo logins

| Flow                    | Use                                                                                           |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| Existing creator, email | `aanya@example.com` / `Password@123`                                                          |
| Existing creator, phone | `98765 43210`, code `123456`                                                                  |
| New creator             | Any other email, then a password with 8+ characters including a letter, a number and a symbol |
| Google / Apple          | Mocked; creates a fresh demo account                                                          |

The code `123456` works for every phone number and for "forgot password".

### Demo button

In development there's a small **Demo** button in the dashboard. It lets you jump between time-based states without waiting for the clock:

- move the next call to "starts in 5 min" or to "live now", to see the call notification and the Join buttons;
- show the first-time Bookings intro;
- reset all bookings data.

In production it is hidden unless `NEXT_PUBLIC_DEMO_TOOLS=true` (see `.env.example`).

---

## Project structure

```
src/
├─ app/                    Routes only: thin pages that render a feature component
│  ├─ (auth)/auth          Sign-in / sign-up card
│  ├─ (dashboard)/…        Sidebar layout, Home, Bookings, Availability, Past calls, call lobby
│  ├─ onboarding/…         Profile and website steps
│  └─ api/…                Mock backend (route handlers)
├─ features/               One folder per product area
│  ├─ auth/                steps/ (one component per card state), components/, api.ts
│  ├─ onboarding/          profile form, avatar crop, theme picker
│  ├─ bookings/            queries.ts (TanStack Query hooks), call-timing.ts, components/
│  ├─ availability/        store.ts (draft editor), api.ts, components/
│  ├─ dashboard/           sidebar, app shell, page header, nav config
│  └─ marketing/           landing page
├─ components/ui/          Design-system primitives: Button, Input, Dialog, Sheet, Chip…
├─ hooks/                  Generic hooks (useNow, useCountdown, useUnsavedChanges…)
├─ lib/                    Framework-free helpers: formatting, validation, availability rules
├─ server/                 Mock data store, seed data, HTTP helpers
├─ stores/                 Small global stores (navigation guard)
└─ types/domain.ts         Shared types for the UI and the API
```

A few rules I followed:

- **Routes stay thin.** `app/**/page.tsx` sets metadata and renders one feature component, so the code for a screen lives next to its feature.
- **Features don't reach into each other's internals.** Where one needs another (Availability shows the booking-link pill from Bookings), it imports the exported component and never touches private state.
- **`lib/` has no React.** That keeps the rules — time slots, call phases, money formatting — easy to unit test.
- **The client and the API share one validation.** Zod schemas in `lib/validation.ts` check the forms and the route handlers in exactly the same way.

---

## Decisions worth explaining

**Mock API instead of hard-coded state.** All data goes through `fetch` to real route handlers, with a session cookie and a little simulated latency. This means loading, error and retry states happen for real, and swapping in a real backend only changes `src/server/`. The data lives in memory, so restarting the dev server resets it.

**Server state vs. editor state.** TanStack Query owns whatever came from the server. The Availability page keeps a separate _draft_ in a small Zustand store:

- "unsaved changes" just means `draft !== saved`, so there's no flag to keep in sync;
- Discard copies `saved` back over the draft.

**Guarding unsaved changes.** The App Router has no "before navigate" hook. Instead, links that can leave a dirty page use `<GuardedLink>`, which asks a tiny navigation-guard store first. Closing or refreshing the tab falls back to the browser's own prompt.

**Time-based states.** Call phases (scheduled → joinable 10 min before → live → ended) are computed from `now` in `call-timing.ts`, never stored. `useNow()` ticks every 15 seconds (faster in the call lobby). Every time is shown in IST, because the designs assume an Indian creator.

**Accepting a request.** When two requests want the same slot, accepting one declines the others with a refund. The card warns about this ("1 other request for this time").

**Accessibility.**

- Dialogs, sheets, popovers and menus are Radix, so focus trapping, Escape and screen-reader labels come for free.
- Form errors are linked with `aria-describedby`.
- The OTP input handles paste and backspace across boxes.
- The time pickers are native `<select>`s, which behave much better on phones.

**Responsive.**

- The sidebar becomes a drawer below `lg`.
- Dialogs become bottom sheets on phones.
- The Bookings right-hand column drops below the main list. The "Next call" card moves to the top on small screens so it's still the first thing you see.

---

## Where I filled gaps in the design

The file is thorough, but a few things weren't drawn. I made the smallest sensible choice each time and kept the existing visual language:

- **Pricing tab.** It is named in the Availability header and in the unsaved-changes modal, but never designed. It reuses the Availability card style: video and voice calls, each with an on/off switch and a price per call length.
- **Call lobby.** "Join" needs somewhere to go. It is a simple pre-join screen where a video SDK (Daily, LiveKit…) would plug in.
- **Past calls.** The list is linked from Bookings but not drawn.
- **Home and the other sidebar sections.** These are light placeholders, so the navigation never dead-ends.

More detail — exact tokens, and the places where the Figma file contradicts itself — is in [`docs/design-notes.md`](docs/design-notes.md).

---

## What I'd do next

- Replace the mock API with a real one. Reading the session cookie in middleware already mirrors how a real auth provider would work.
- Add real-time updates (SSE or websockets) for new requests and for "your fan joined", instead of polling every 30 seconds.
- Add a Storybook for `components/ui`, with visual regression tests.
- Add i18n. Strings are already kept in components rather than scattered through logic, so extraction would be straightforward.
- Add analytics events on the key funnel steps (sign-up → profile → first availability save).
