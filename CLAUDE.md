# Manhana (منحنى) — project notes for Claude

Educational blood-sugar simulator for Saudi users. The user types or says a meal in Saudi dialect;
the app draws the expected glucose curve for 4 hours, offers "what if" changes, AI swaps and tips,
personal calibration from meter readings, and a 24-hour Ramadan mode.
Built for the Nmakken AI Hackathon 2026 (submission due 5 Dec 2026, 11:59 pm KSA); also meant to
stand as a portfolio project, so code quality matters, not only the demo.

Live: https://manhana.netlify.app · Repo: https://github.com/fahadalosaimi/manhana

## Layout

- `index.html` — the whole front end (HTML, CSS, JS in one file, ~900 lines). No build step.
- `netlify/functions/ai.mjs` — AI endpoint at `/api/ai`. Holds `ANTHROPIC_API_KEY` (Netlify env,
  marked secret). Accepts only named tasks (`parse`, `suggest`) with length-limited data, builds
  the prompt server-side, returns only validated JSON. GET returns `{ok: bool}`.
- `netlify.toml` — publish `.`, functions dir, security headers (CSP etc.), blocks `/research/*`.
- `fonts/` — SaudiWeb Bold (الخط السعودي) and Alnaseeb (حرف النسيب), free from the Saudi Ministry
  of Culture (engage.moc.gov.sa/fonts). Body text uses IBM Plex Sans Arabic for readability.
- `brand/index.html` — the visual identity board (logo, palette, type, voice, UI pieces).
- `research/model.js` — older reference copy of the model (out of date: walking effect 0.02 here,
  0.01 in `index.html`). `research/ai.test.mjs` — tests for the function with the API mocked.

## Run and test

- Open `index.html` in a browser, or `netlify dev` for the function too.
- `node research/ai.test.mjs` — function tests (must pass).
- In the page, AI runs through Claude's `sample` capability when hosted as a Claude artifact,
  through `/api/ai` on the public site, and falls back to a local food dictionary otherwise.
  Mic and read-aloud use Claude capabilities in artifacts and the Web Speech API elsewhere.

## The model

Two-compartment gut absorption (TMAX 40 min, bioavailability 0.9) + Bergman minimal model with
glucose-driven insulin secretion. Effective glucose per food = carbs × GI / 100.
Distribution volume = 1.6 dL/kg × weight (default 70 kg). Walking adds 0.01 × E to glucose
effectiveness, E ramping up during the walk and decaying after (time constants 8 and 30 min).
Profiles (healthy / pre / t2d) are tuned so the 2-hour value after 75 g glucose falls in its
clinical range: <140, 140–199, ≥200. Checked values: 101, 161, 287.
Calibration grid-searches 21×21 multipliers of insulin sensitivity and secretion (and fasting
baseline) and never ends worse than the starting curve. One meal of readings cannot separate
sensitivity from secretion, so those numbers are never shown as medical values.

## Rules that must hold

- Never give medicine, insulin or supplement doses. Treatment decisions, especially fasting,
  go to the doctor. Hypoglycaemia is not modelled (no medicines in the model); say so.
- Every number has an honest source. Date GI values: Qassim University 2016 (Saudi), UAE
  University 2011, UAE study 2002 — each linked in the page. Varieties without a study (e.g.
  Galaxy/جالكسي) use the 55.2 average and are labelled. Other foods are estimates and labelled.
- AI suggestions are proposals; each is re-simulated with the model and dropped if it does not
  lower the peak.
- UI copy is natural white Saudi dialect, clear for old and young. English is a full second
  language (`L.en`), LTR. Keep both in sync when adding strings.
- Values from AI, users or storage are text, never markup: use `esc()` or `textContent`.
- Motion is off under `prefers-reduced-motion`. Theme toggle uses the page's own
  `data-mn-theme` attribute and explicit palettes (not `light-dark()`), because the Claude host
  forces `color-scheme`.

## Visual identity

Mark: date-brown rounded tile, honey glucose curve, light peak dot, Sadu triangles.
Tagline: «كل لقمة لها منحنى» / "Every bite has a curve".
Palette: تمر #5a2d13, عسل #e5a92f, رمل #f5e8d4, سدو #c0303f (alerts above 180 only),
نخل #137a68 (your curve, good results), ليل #0e1430 (Ramadan).
Intro: the mark builds itself then flies into the nav logo; once per visit, skippable,
replays on nav-logo click.

## Open work (in order)

1. Split `index.html` into `css/`, `js/model.js`, `js/ui.js`, `js/ai.js` etc.; make the model a
   single module used by both the page and the tests; delete the stale `research/model.js` copy.
2. GitHub Actions running the tests on every push.
3. README: screenshots, licence, the equations.
4. Demo script and pitch; testing with 3+ real people of different ages.
5. Small: on the public site the status line says "Done" even when the meal was read by the local
   dictionary (`index.html` ~line 583 overwrites `stLocal` whenever `sampleFn` is null). The
   table label is correct.

## Deploy notes

- Netlify secrets scanning fails the build (exit code 2) if a secret env var's value appears in
  any repo file. Deploys 0e91548..d52e648 failed because `ANTHROPIC_API_KEY`'s stored value was
  not a real key and matched every line naming the variable. Fixed 29 Nov 2026 by re-entering
  the real key; first good deploy 8253aed. Don't turn scanning off to get a deploy through.
- The Anthropic account has no credit yet, so `POST /api/ai` returns 502 on the live site and
  the page falls back to the local dictionary. That is expected until credit is added.

## Working with the owner

Fahad, final-year CS (AI track) at Shaqra University. Knows Python/FastAPI, React, SQL.
Replies in Saudi Arabic; be direct, no flattery, flag weaknesses and unverified claims.
