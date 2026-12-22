# Recipe book – rules for Claude

A recipe book web app for Bennett and Sarah (family joins later). See README.md for the full description, recipe format and plan.

- Live version (Claude artifact): https://claude.ai/artifact/VBkYwm4gfG4C8QHN3ztZXF (artifact id e44028c7-360e-49a1-b811-2e4cc45e8162). Its saved recipes, plan, shopping list, notes and photos live in the artifact database (collections `favs`, `plan`, `shop`, `notes`); that is the data to import into Supabase later. Don't republish the artifact unless Bennett asks.
- Code: https://github.com/BennettHenzeler/recipe-book (branch `main`, local copy in `~/Projects/recipe-book`, kept out of iCloud Drive on purpose).

## Building
- Edit the pieces in `src/`, never `public/index.html` directly.
- After any edit, run `sh build.sh`. It joins `src/*` in name order into `public/index.html`.
- `src/01-head.html` holds the page head, all CSS, icons and layout. One `<script>` block starts in `03-setup.js` and ends in `12-routing-events.js` (`}</script></body></html>`). A new file sorted after `12-` would land after `</html>`, so put new code inside an existing piece.
- Commit the rebuilt `public/index.html` together with the `src/` change.

## Keep as is
- Keep the look and features exactly as they are unless Bennett asks for a change.
- Never change an existing recipe `id`; add new recipes to the end of `RECIPES`.
- Never put `{` or `}` in recipe tips; `{key}` placeholders are only for steps.
- Keep chilli optional in gentle recipes.
- Methods stay in our own words; amounts are a middle ground between the listed sources.

## Recipe format (in `src/02-recipes.js.html`)
`{id, name, cuisine, origin, course, blurb, serves, unit?, time, tags, look:[kind, foodColour, garnishColours[], vesselColour] (or art), groups:[[groupName,{key:[amount, unit, name, plural?]}]], steps:[[title, text with {key}, timerMinutes?]], tips:[...], src:[[siteName,url]], family?}`
- Units: `g`, `ml`, `tsp`, `tbsp` or empty (counted). Amount 0 = no amount shown.
- Cuisines: `family, south, north, asian, west, arabic, fusion`. Tags include `Gentle`, `Vegan`, `Vegetarian`, `Spicy`, `Weekend`.

## Data
- Settings live in `localStorage` key `recipe-book`.
- Shared data is four collections: `favs`, `plan` (one doc per day `{ids:[...]}`), `shop`, `notes` (handled in `src/06-data-sync.js`).
- Inside Claude these use the artifact database (unchanged; keep that path working). On the web (`top1`: http(s), top-level, no `window.claude`) with `SB_URL` set, they use Supabase after an emailed-code sign-in; otherwise local storage.
- Supabase code is the block at the top of `src/06-data-sync.js`. It plugs into the same `db`/`assets` interface as the artifact: `sbDB` queues writes in localStorage `recipe-book-sb` (`{hh, email, d, q}`) and `flush()` sends them; `pull()` reloads all four tables; realtime updates arrive via `listen()`. Photos are ids `sb:<household>/<uuid>.jpg` in the private `photos` bucket, cached in the `recipe-photos` cache.
- Supabase project: `xswdjyzsbqypkateusvh` (dashboard https://supabase.com/dashboard/project/xswdjyzsbqypkateusvh). Sign-ups are off; users are added under Authentication → Users and in `members`. Email goes through custom SMTP (Gmail app password), which is also what unlocks editing the email templates. The Magic Link template carries `{{ .Token }}` because the app signs in with a typed code.
- Database: `supabase/schema.sql` (tables, row-level security by household email, storage policies). Households/members are added in the SQL Editor (`supabase/add-household.sql` is a template; never commit real emails).
- `public/vendor/supabase.js` is supabase-js 2.121.0 (UMD). To update: download from npm, check the integrity hash, replace the file, bump `VERSION` in `sw.js`.
- Testing without a real project: `tools/probe.swift` loads a URL in headless WebKit and runs a JS snippet (`swiftc -O tools/probe.swift -o /tmp/probe`, then `probe URL SECONDS 'js body with return'`; prints the result and page errors). `tools/mock.py PORT` stands in for Supabase (auth code, members, the four tables, storage). Serve a copy of `public/` with `SB_URL` pointed at the mock; never commit that copy.

## Web app / hosting
- Target: GitHub Pages at https://bennetthenzeler.github.io/recipe-book/ (served from `public/` by `.github/workflows/pages.yml`).
- All paths must be relative (`./…`), because the site lives under `/recipe-book/`.
- `public/sw.js` makes the app work offline: it fetches every file fresh when online (3 s limit) and falls back to the saved copy. When you add a file that `public/` serves, add it to `ASSETS` in `sw.js` and bump `VERSION`.
- The service worker registers only on http(s) and not inside a frame, so `file://` and the Claude artifact are unaffected. To test install/offline locally: `cd public && python3 -m http.server 8765`, then open http://localhost:8765/.
- Icons live in `public/icons/` (drawn from the app's bowl illustration on the accent colour). `icon.svg` is the source; the PNGs were made from it with `sips -s format png -z SIZE SIZE icon.svg --out …`.
- Ask Bennett before creating GitHub repositories, pushing, or publishing anything.

## Plan (from README)
1. Installable web app on GitHub Pages; then Supabase (email login, household RLS, Storage for photos) replacing the artifact database; one-time import of local data.
2. iPhone/Android via Capacitor (local notifications for timers, camera, keep awake; TestFlight / APK).
3. Family: invite more emails to the household.
