# Recipe book

**Live version (Claude artifact):** https://claude.ai/artifact/VBkYwm4gfG4C8QHN3ztZXF

A recipe book app for Bennett and Sarah (family later): 131 cross-checked recipes plus family recipes, recipe books (Calm tummy, Family, Vegan, Quick, cuisines), live search, meal plan, aisle-sorted shopping list, cooked log with ratings and notes, your own photos, "What can I make?", Calm tummy mode, ingredient swaps, metric/US units and a step-by-step cook mode with timers.

## What's in this folder

| Path | What it is |
| --- | --- |
| `public/index.html` | The whole app as one page. Open it in a browser to try it. |
| `public/mom-sambar-note.jpg` | Mom's handwritten sambar note, cleaned up (shown on the Family book and the sambar recipe). |
| `public/manifest.webmanifest`, `public/icons/` | Web app manifest and icons, so it installs to the home screen. |
| `public/sw.js` | Service worker: keeps a copy of the app so it works offline. |
| `public/vendor/supabase.js` | Supabase's browser library (supabase-js, MIT licence), kept here so the app works offline. |
| `supabase/` | Database setup scripts to run in the Supabase SQL Editor. |
| `.github/workflows/pages.yml` | Builds and publishes `public/` to GitHub Pages on every push to `main`. |
| `src/` | The same app split into pieces, in the order they're joined. Edit these, not `public/index.html`. |
| `build.sh` | Joins `src/` into `public/index.html`. Run `./build.sh` after any edit. |

### The pieces in `src/`

- `01-head.html` – page head, all styling (CSS), icons and the page layout
- `02-recipes.js.html` – the recipe data (`CUISINES`, `COURSES`, `RECIPES`, `ART`)
- `03-setup.js` – settings saved in the browser (`localStorage` key `recipe-book`)
- `04-drawings.js` – the drawn food pictures
- `05-numbers.js`, `07-format.js` – fractions, times and labels
- `06-data-sync.js` – saved recipes, meal plan, shopping list and notes (see "Data" below)
- `08-search-books-shop.js` – search, recipe books, shopping aisles, ingredient swaps, list rows
- `09-screens.js` – Recipes, Books, Plan, Saved, Timers, What can I make?
- `10-recipe-cook.js` – recipe page, settings sheet, cook mode, voice control
- `11-timers.js` – timers
- `12-routing-events.js` – navigation, swipe rows, taps and keyboard

## Recipe format

Each recipe in `RECIPES`:

```js
{id, name, cuisine, origin, course, blurb, serves, unit?, time, tags,
 look:[kind, foodColour, garnishColours[], vesselColour],   // or art (Mom's sambar)
 groups:[[groupName, {key:[amount, unit, name, plural?]}]], // amount 0 = no amount shown
 steps:[[title, text with {key} placeholders, timerMinutes?]],
 tips:[...], src:[[siteName, url]], family?}
```

Units are `g`, `ml`, `tsp`, `tbsp` or empty (counted items). Cuisines: `family, south, north, asian, west, arabic, fusion`. Tags include `Gentle`, `Vegan`, `Vegetarian`, `Spicy`, `Weekend`.

## Data

Saved recipes, the meal plan, the shopping list and notes (cooked log, rating, note, photo id) live in four collections: `favs`, `plan` (one doc per day: `{ids:[...]}`), `shop` and `notes`.

- Inside Claude, these use the Claude artifact database, so everyone invited to the artifact shares them.
- On the web (GitHub Pages), they use **Supabase** once you sign in (Settings → Sync → email code). Changes are kept on the device while offline and sent when back online. Photos go to a private Supabase Storage bucket, one folder per household, and are cached on the device.
- Otherwise (opened as a file, or before signing in), they stay in the browser's own storage on each device. After signing in, Settings offers to copy them into the shared book.

### Supabase setup (once)

1. Create a free project at supabase.com.
2. SQL Editor: run `supabase/schema.sql`, then a filled-in copy of `supabase/add-household.sql` (don't commit the copy with real emails).
3. Authentication → Users → Add user → Create new user for each person (same email, any password, Auto Confirm ticked).
4. Authentication → Sign In / Providers: turn off "Allow new users to sign up".
5. Authentication → Emails → Magic Link template: add the code, e.g. `<p>Your sign-in code: <strong>{{ .Token }}</strong></p>`.
6. Put the Project URL and publishable key into `SB_URL` and `SB_KEY` at the top of the Supabase section in `src/06-data-sync.js`, then `sh build.sh`. Both are safe to publish; row-level security protects the data.

Free Supabase projects pause after a week without use; restore them from the dashboard. The app keeps working offline in the meantime.

## Plan

1. **Installable web app on GitHub Pages** (`bennetthenzeler.github.io/recipe-book`)
   - Add a web app manifest, app icons and a service worker so it installs to the home screen and works offline.
   - Replace the artifact database in `06-data-sync.js` with **Supabase** (free): email login for Bennett and Sarah, tables `favs`, `plan`, `shop`, `notes` with row-level security limited to a household, and Supabase Storage for photos.
   - One-time import of each device's local data into Supabase.
2. **iPhone and Android apps with Capacitor**
   - Wrap `public/` with Capacitor; build iOS in Xcode, Android in Android Studio.
   - Local notifications for timers (ring while locked), native camera for photos, keep screen awake.
   - Share privately: TestFlight on iPhone (Apple Developer Program), APK or Play internal testing on Android.
3. **Family later**: invite more emails to the household in Supabase and send them the link or TestFlight invite.

## Notes

- Methods are written in our own words; amounts are a middle ground between the listed sources.
- Keep chilli optional in gentle recipes; never put `{` or `}` in tips.
- Live version inside Claude: https://claude.ai/artifact/VBkYwm4gfG4C8QHN3ztZXF (artifact id e44028c7-360e-49a1-b811-2e4cc45e8162). It shares saved recipes, plan, shopping list, notes and photos through the Claude artifact database; this folder's copy does not.
