# Liquid glass redesign of the public site

| | |
|---|---|
| **Status** | Implemented on branch `liquid-glass-redesign` |
| **Source design** | ["Nilgiri House website redesign"](https://claude.ai/artifact/NhhScU38LTzLBJSSAkiyPJ) design canvas: boards *Home*, *Liquid glass components*, *Events*, *Council* |
| **Affects** | Public pages, the nav and footer, `src/index.css`, `src/App.css`. The admin panel keeps its dark look; three small admin changes are listed in [§8](#8-data-and-the-admin-portal). |
| **Stack** | Tailwind CSS v4 + shadcn/ui (Radix primitives, `cva`, `cn`), lucide-react icons |

## 1. Summary

The public site moves from the dark theme to a light "liquid glass" look: frosted panels over a blurred Nilgiri photo, clear glass pills with an iridescent rim, and candy-coloured gloss buttons. Everything is built from stock shadcn/ui components styled with Tailwind utilities. The glass material itself (rims, highlights, stacked shadows) is defined once, as Tailwind `@utility` classes, so no component has a hand-written stylesheet.

Data, endpoints and admin flows are unchanged, except for the wiring fixes in [§8](#8-data-and-the-admin-portal).

## 2. Where things live

| Path | What |
|---|---|
| `src/styles/glass.css` | Theme tokens (`@theme`) and the glass utilities (`@utility`). Imported by `src/index.css` right after `tailwindcss`. |
| `src/components/ui/` | shadcn/ui components in liquid glass: `button`, `badge`, `card`, `input` (`Input`, `SearchField`), `select`, `switch`, `tabs`, `dialog`, `dropdown-menu`, `avatar`, `radio-group`, `checkbox`, `label`, `textarea` |
| `src/components/site/` | Site-level pieces: `layout.jsx` (`Page`, `Section`, `Eyebrow`, `SectionHeading`, `PageHeader`), `bits.jsx` (`DateTile`, `ModeBadge`, `PhotoCard`, `EmptyState`, `CardSkeleton`), `events.jsx` (event cards, featured event, event dialog), `community.jsx` (`CommunityMark`, `CommunityCard`, `CommunityDialog`) |
| `src/components/home/` | The home page sections |
| `src/api/public.js` | Fetch and normalise events, meetups, achievements, communities, resource links, contacts and videos for the public pages |
| `src/hooks/use-async.js` | `useAsync(load, deps, fallback)` → `{ data, loading, error }` |
| `src/lib/site-links.js` | Nav items, social links, resource links, Pulse form URL, contact email, meetup regions |
| `public/glass/` | Photos used by the design (ambient backdrop, hero, field notes, Pulse banner, fallbacks) |

## 3. Tokens

Defined in `@theme` in `glass.css`, so each is a normal Tailwind class (`text-ink-3`, `bg-mist`, `font-display`, `max-w-wrap`).

| Token | Value | Use |
|---|---|---|
| `ink` | `#141826` | Headings, primary text |
| `ink-2` | `#2E3346` | Strong secondary text |
| `ink-3` | `#3E4458` | Body copy |
| `ink-4` | `#4A5168` | Muted labels (still AA on mist) |
| `mist` | `#EEF2F7` | Page background |
| `leaf` | `#12784A` | Eyebrows, empty-state icon |
| `live` / `away` | `#17A865` / `#E5702C` | Status dots (online, offline) |
| `link` / `link-hover` | `#2156D6` / `#163E9E` | Links and line icons |
| `focus` | `#2457E8` | Focus outlines |
| `font-display` | Poppins | Headings |
| `font-ui` | Inter | Everything else |
| `font-crest` | Cinzel | The "NILGIRI HOUSE" wordmark |
| `max-w-wrap` | 1240px | Content column |

### Density

The canvas is drawn large. The build uses a tighter scale, about 80% of the canvas sizes, so pages don't feel oversized at laptop widths:

| Element | Size |
|---|---|
| Buttons | `sm` 36px, `default` 40px, `lg` 44px, `xl` 56px; icon buttons 36–44px |
| Search / text pill | `sm` 44px, `default` 48px, `lg` 56px |
| Select trigger, tab list | 44px (they sit in one row with the search pill) |
| Nav bar | about 64px including the top gap; `scroll-padding-top` is 84px |
| Card radii | `md` 22px, `lg` 26px, `xl` 30px, `2xl` 34px |
| Page title | `clamp(32px, 4.2vw, 48px)`; home hero `clamp(36px, 4.6vw, 56px)` |
| Section title | `clamp(24px, 2.6vw, 32px)` |

Keep new work on this scale. Don't reintroduce canvas sizes.

## 4. The glass material

All in `glass.css`. None of these set `position`: pair them with `relative` (or `absolute`/`fixed`), because the rim and highlight are absolutely positioned pseudo-elements.

| Utility | What it draws |
|---|---|
| `glass` | Clear glass: translucent fill, backdrop blur, a masked iridescent rim (`::before`) and an inner highlight (`::after`). Fill is `--glass-fill`, so a tint is `[--glass-fill:rgba(…)]`. |
| `rim-thin` / `rim-thick` / `rim-heavy` | Rim thickness for `glass` and `gloss` (2px, 3.5px, 5px; default 3px) |
| `glass-panel` | Frosted, more opaque panel for cards that carry text. Fill is `--panel-fill`. |
| `gloss` + `gloss-red` / `gloss-blue` / `gloss-purple` | Candy buttons and orbs. The colour utility sets the gradient and `--sh`, the coloured drop shadow. |
| `gloss-on`, `glass-track`, `glass-knob` | Switch parts (on track, off track, thumb) |
| `glass-tile`, `glass-tile-peach` | Square icon tiles |
| `lg-ambient` | Page backdrop: the blurred photo at the top, fading into `mist`. Applied to the app container on public routes. |

Browsers without `backdrop-filter` get a more opaque fill instead, so text stays readable.

## 5. Components

Each follows the shadcn/ui pattern: a function component with a `data-slot`, variants via `cva`, and `asChild` (Radix `Slot`) where a link should look like the component.

| Component | Variants |
|---|---|
| `Button` | `variant`: `red`, `blue`, `purple` (gloss, primary actions), `glass` (default, secondary), `ghost`, `tile`, `tile-peach`. `size`: `sm`, `default`, `lg`, `xl`, `icon`, `icon-sm`, `icon-lg`, `tile`. |
| `Badge` | `size`: `sm`, `default`, `lg`; `tone`: `clear`, `solid` (for use on photos); `dot`: `live`, `away`. Supports `asChild` (it uses `Slottable`, so the dot ends up inside the link). |
| `Card` | `variant`: `panel` (default), `glass`; `radius`: `md`, `lg`, `xl`, `2xl`; `padding`: `none`, `frame` (photo frames), `sm`, `default`, `lg`; `as` picks the element (`article`, `figure`, a router `Link`…) |
| `Input` / `SearchField` | Glass pill wrapping a real `<input>` (an input can't carry the rim). `SearchField` is a `<form role="search">` with a hidden label and a blue submit button; `onSubmit(query)`. |
| `Select` | Radix Select. Glass pill trigger, frosted list that keeps clear of the fixed nav (`collisionPadding.top`). |
| `Tabs` | Radix Tabs. Thin glass capsule; the active tab is a raised white pill. |
| `Dialog` | Radix Dialog. Blurred overlay, heavy-rim glass sheet with a violet glow, a round glass close button. Sizes `sm`, `default`, `lg`. |
| `DropdownMenu` | Frosted panel; used for the Students menu |
| `Avatar` | Gloss orb (`tone` red/blue/purple; `size` default/lg/xl) with initials, or the photo inset in the orb |
| `Switch`, `RadioGroup` | As on the components board |
| `Checkbox` | Radix Checkbox; a pearl box that turns green gloss when ticked |
| `Label` | Radix Label in `ink-2` semibold |
| `Textarea` | The `Input` treatment for multi-line text: a glass panel around a real `<textarea>` |

`/ui` shows the components and their main variants on one page, as on the canvas's components board. Check it after changing `glass.css` or a component.

## 6. Pages, routes and URL state

Page state that a visitor might want to share lives in the query string, so a link opens the same view.

| Route | Page | URL state |
|---|---|---|
| `/` | Home: hero with search and the next event, field notes, upcoming events with an all/online/offline filter, meetups panel, communities and stories, Hall of Fame, WhatsApp Pulse invite | none (hero search goes to `/events?q=`) |
| `/events` | Featured next event, tabs, category filter, search, poster grid, past-events card | `view` (`online`, `offline`, `past`), `category`, `q`, `event` (opens the dialog) |
| `/meetups` | Upcoming/past tabs, region filter, search, cards, "Load more" | `view` (`past`), `region`, `q`, `meetup` (opens the dialog) |
| `/council` | UHC leader cards, then Operations, Regional coordinators, Mentors, Community admins, then any other team | none |
| `/council/archive` | Past councils from `public/council-<year>.yml`, one tab per term | none |
| `/achievements` | Category filter and achievement cards | none |
| `/community` | Category tabs (only when communities have more than one category), search, community cards; the dialog loads the community's details (lead, events hosted, Join, Instagram) | `q`, `category`, `community` (opens the dialog; home community cards link here) |
| `/join` | The community's Google Form, rebuilt in glass and split into up to three sections; answers are submitted through the API | `community` (required; without it the page asks the visitor to pick a community) |
| `/resources` | Section chips, search, one grid of link cards per section (subsection shown on the card) | `q` |
| `/important-contacts` | One grid of contact cards in role order (UHC, Secretary, Deputy Secretary, Web Admin, then A–Z, `Other` last), copy-email buttons | none |
| `/contributors`, `/contributors/:id` | Builders from `public/contributors.yml`, grouped by tenure, newest first; profile with bio and links | none |
| `/field-notes` | The old sketchbook scene, moved here from the home page | none |
| `/gallery` | Empty state until there is gallery content | none |
| `/ui` | Component kit | none |

Hybrid events count as both online and offline in every filter.

The nav shows Home, Council, Events and Meetups, plus a **Students** menu (Hall of Fame, Community, Resources, Important Contacts) and **Join Pulse**. On small screens the links move into a dialog menu. The footer is a full panel on `/` and a single glass pill elsewhere.

## 7. Cascade layers (why `index.css` changed)

Tailwind v4 puts utilities in `@layer utilities`, and any unlayered CSS beats every layer. The old global resets (`* { margin: 0; padding: 0 }`, a global `button { border-radius }`, `.app-container`, `section` rules in `App.css`) were unlayered, so they silently overrode utilities such as `px-4` or `rounded-full`. They now sit in `@layer base`.

Side effect: utilities that older markup already had (for example `pt-24`) now take effect where the reset used to cancel them. Check Login and the admin pages, which still use that markup, when touching these files.

## 8. Data and the admin portal

The public pages read the same endpoints as before, through `src/api/public.js`. This table maps admin fields to where they appear.

| Admin page | Fields | Shown on |
|---|---|---|
| Events | `title`, `description`, `mode` (offline/online/hybrid), `category`, `location`, `date`, `time`, `image_url` (stored as `img_url`), `registration_link` | Home "Next up" and upcoming events, `/events` cards, featured event and dialog. Past or upcoming is worked out from `date`. |
| Meetups | `title`, `description`, `location`, `organiser`, `date`, `time`, `img_url`, `register_link`, `insta_link`, `is_past`, `meetup_number` | Home meetups panel, `/meetups` cards and dialog (the dialog shows "Meetup #N") |
| Achievements | `title`, `description`, `student_name`, `category`, `date`, `image` | Home Hall of Fame (the 3 most recently added), `/achievements` |
| Communities | `name`, `description`, `category`, `image`, `lead`, `joining_form`, `instagram`, events | Home community cards (logo if uploaded, else an icon picked from the name), `/community` cards and dialog, `/join`. The list endpoint returns raw event IDs, so the dialog loads `GET /communities/:id` for the events hosted. Without a `joining_form`, the form URL comes from `src/data/communityForms.js`. |
| Council | `name`, `position`, `team`, `region`, `profile_photo_url`, `linkedin`, `tenure_year` | `/council`. Only the latest `tenure_year` in the table is shown (rows without a year are kept), the lead names the term, and LinkedIn is linked when it is an http(s) URL. `email` is never shown. See the note below on `public/council-<year>.yml`. |
| Resources | `title`, `url`, `description`, section (`Section` or `Section > Subsection`) | `/resources` (http(s) links only); links in the **Video** section feed the home "Watch our stories" card (newest first) |
| Contacts | `name`, `role`, `email` | `/important-contacts` |

Admin team values `Operations`, `Mentor` and `Community Admin(s)` map to the page's groups; see `normalizeTeam` in `src/components/Council.jsx`.

**Council members from the repo.** The newest file in `COUNCIL_ARCHIVE_YEARS` (today `public/council-2026-27.yml`) also feeds `/council`, through `mergeTerms`:

- If the table and the file are for the same term, the page shows both. A person in both (matched by name, ignoring case and spacing) appears once: the table's values win, and the file fills fields the table lacks, such as `website`.
- If one source has a newer term, only that source is shown.

This is how the 2026–27 UHC (Secretary, Deputy Secretary, Web Admin) is listed while the table only has the regional coordinators. Adding them in Admin → Council later needs no code change. Members can have a `website` (http(s)), shown as a globe link next to LinkedIn.

Changes made for this wiring:

- Events are fetched without a `limit`. The API sorts oldest first, so the old `limit=100` would eventually have dropped the newest events.
- The footer's **Admin portal** opens `/admin`, which sends signed-out visitors to `/login`.
- The admin sidebar has a **View site** link back to `/`.
- Admin Resources gains a **Video** section; before this, admins had no way to add the videos the home page reads.

The "current council = latest `tenure_year`" rule comes from `docs/council-history/design.md`. When that work adds `?tenure_year=current` to the API, the client-side filter becomes a no-op and can be removed.

## 9. Departures from the canvas

- **"Remind me" switch → Add to calendar.** The "Next up" card links to a Google Calendar event (IST) instead of a switch; the site has no reminder backend.
- **Search covers events only.** The hero search opens `/events?q=`.
- **Sketchbook moved** from the home page to `/field-notes`; the "Know the forest" photos link there.
- **Compact footer** on inner pages; the full footer is on the home page only.
- **Smaller scale** than the canvas; see [§3](#density).
- **Missing posters** show a quiet placeholder in card grids; the featured event and the event and meetup dialogs fall back to a Nilgiri photo.

## 10. Still dark

Every public page is in liquid glass. Login and the admin panel keep their dark theme on purpose (they render without the public nav and footer). `src/pages/ResourcesPage.css` stays because `AdminContacts` imports it; `src/components/JoinableCommunities.jsx` is unused and was left as it was.

Behaviour changes from the port:

- `/community` no longer shows made-up demo communities when the API fails; it shows an error state.
- `/join?community=<id>` works on its own (shareable, survives a refresh); the Join button still passes the community in router state, so the page doesn't wait for the API.
- The form's confirmation message is shown as plain text (HTML stripped), not injected as HTML.
- The long Resources introduction is shortened to one paragraph.

## 11. Working on it

- Run `npm run dev`. Without a local API (`localhost:3000`), the pages show their empty and loading states; point `VITE_API_URL` at an API to see data.
- Before pushing, `npx eslint` on the files you touched and `npm run build`.
- New UI: compose from `src/components/ui` and `src/components/site` with Tailwind utilities. If something needs new glass, add a `@utility` to `glass.css` rather than a stylesheet next to the component.
