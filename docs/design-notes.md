# Design notes

How the Figma file maps to the code, and the inconsistencies I found along the way.

## Where the values come from

I had view-only access, without Dev Mode, so I exported each frame with _Copy as → CSS (all layers)_. I then took sizes, colours and type straight from that output. Text content comes from what is visible on the canvas, not from layer names (see "Stale layer names" below).

All tokens live in `src/app/globals.css` under `@theme`, so Tailwind classes such as `text-muted` or `rounded-card` map one-to-one to values in the file.

### Fonts

| Where                                                 | Font                                                          |
| ----------------------------------------------------- | ------------------------------------------------------------- |
| App UI (dashboard, auth card, Bookings)               | Geist                                                         |
| Landing page, profile card, crop dialog, website step | Inter                                                         |
| Sidebar account block, website URL text               | Manrope                                                       |
| Website theme picker options                          | DM Sans, Urbanist, Poppins (loaded only on onboarding routes) |

### Type scale

Custom, because the file uses Geist with tight line heights that don't match Tailwind's defaults:

| Token  | Size / line height |
| ------ | ------------------ |
| `2xs`  | 11 / 14            |
| `xs`   | 12 / 16            |
| `sm`   | 13 / 17            |
| `base` | 14 / 18            |
| `md`   | 15 / 20            |
| `lg`   | 16 / 21            |
| `xl`   | 18 / 23            |
| `2xl`  | 20 / 26            |
| `3xl`  | 24 / 31            |
| `4xl`  | 28 / 36            |
| `5xl`  | 38 / 46            |

Anything outside the scale (for example 19/25 on panel titles) uses an arbitrary value where it appears.

### Colours

| Token           | Value                  | Used for                                           |
| --------------- | ---------------------- | -------------------------------------------------- |
| `ink`           | `#18171D`              | Primary text, primary buttons, dark cards          |
| `ink-soft`      | `#353241`              | Secondary headings, icons                          |
| `muted`         | `#5F5F69`              | Body copy, descriptions                            |
| `subtle`        | `#8A8A96`              | Captions, "Copy" links                             |
| `placeholder`   | `#A09FA8`              | Placeholders, "Unavailable"                        |
| `disabled`      | `#BEBDC4`              | Disabled text                                      |
| `line`          | `#E2E0E6`              | Borders                                            |
| `line-strong`   | `#D8D5CF`              | Time chips, checkbox borders                       |
| `divider`       | `#F0EEEB`              | Row dividers                                       |
| `surface-muted` | `#F5F6F9`              | Sidebar, avatar circles                            |
| `surface-warm`  | `#F3F2F0`              | Info notes, rule selects, inline add row           |
| `sand`          | `#F1F0EC`              | Identity chip in the auth card, browser chrome bar |
| `danger`        | `#D94848`              | Decline / cancel buttons                           |
| `error`         | `#DB332E`              | Field errors                                       |
| `badge`         | `#E5484D`              | Sidebar count badge                                |
| `live`          | `#BE2828`              | "Live now" text                                    |
| `success`       | `#2E9260` on `#EAFAF0` | Joinable chip, toasts                              |
| `warning`       | `#B06810` on `#FFF4E5` | "Respond in…" chip                                 |

## Inconsistencies in the file, and what I did

- **Two border greys.** The Availability frames use `#E6E3DE` and everything else uses `#E2E0E6`. They are indistinguishable on screen, so I merged them into `line` (`#E2E0E6`).
- **Three reds.** Danger buttons use `#D94848`, field errors use `#DB332E` and the sidebar badge uses `#E5484D`. These look intentional (button vs. text vs. small dot), so I kept all three as separate tokens instead of forcing one.
- **Stat cards use an older palette.** The four stat cards at the top of Bookings use:
  - borders `#EDEDED`
  - inner panel `#F5F5F5`
  - label `#757575`
  - trend `#339933`

  That's a different palette from the rest of the module, which looks like a component from an earlier library. I kept it exactly as drawn (scoped to `stat-cards.tsx`) rather than "fixing" the design, and I'm flagging it here.

- **Landing page greys.** The landing page is a wireframe-style page with its own greys (`#F5F5F5`, `#737373`, `#BFBFBF` blocks). It is implemented as drawn and kept separate from the app tokens.
- **Stale layer names.** Several text layers have names left over from an earlier copy. I used the visible text in every case:

  | Layer name says  | Canvas shows           |
  | ---------------- | ---------------------- |
  | "View in Brands" | "View all"             |
  | "Calls"          | "Bookings"             |
  | "Add time off"   | "Add unavailable days" |

  In code the concept is called `TimeOff`, so that it isn't confused with a weekday switched off in Weekly hours. The UI says "Unavailable days", as designed.

- **Figma comments.** The two comments on the file (button colour, mock auth) were left by other candidates. I read them, but didn't treat them as requirements.

## Not in the file

These are covered in the README under "Where I filled gaps": the Pricing tab, the call lobby, Past calls, Home and the other sidebar sections.
