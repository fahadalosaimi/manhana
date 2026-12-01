# Manhana (منحنى) — project notes for Claude

Educational blood-sugar simulator for Saudi users. The user types or says a meal in Saudi dialect;
the app draws the expected glucose curve for 4 hours, offers "what if" changes, AI swaps and tips,
personal calibration from meter readings, and a 24-hour Ramadan mode.
Built for the Nmakken AI Hackathon 2026; also meant to stand as a portfolio project, so code
quality matters, not only the demo.
- Submission date: **not set yet**; Nmakken will send the dates. Do not assume a deadline.
- The owner wants the work finished on 1 Dec 2026, not left for the deadline.
- What gets submitted: **two files, a PowerPoint deck and a video.**

Live: https://manhana.netlify.app · Repo: https://github.com/fahadalosaimi/manhana

## Layout

- `public/` — the site (Netlify publishes only this folder). No build step.
  - `index.html` — markup, plus the tiny inline intro guard that must run before first paint.
  - `css/main.css` — all styles.
  - `js/` — ES modules. `model.js` is pure (no DOM, no storage) and is what the tests import.
    `state.js` holds the shared state in one `app` object. `i18n.js` (strings `L.ar`/`L.en`),
    `foods.js` (date studies, food table, local parser), `ai.js`, `chart.js`, `meal.js`,
    `suggest.js`, `ramadan.js`, `settings.js`, `intro.js`, `nav.js`, `capabilities.js`.
    Modules only declare; `main.js` restores settings and wires everything in a fixed order.
  - `fonts/` — SaudiWeb Bold (الخط السعودي) and Alnaseeb (حرف النسيب), free from the Saudi
    Ministry of Culture (engage.moc.gov.sa/fonts). Body text uses IBM Plex Sans Arabic.
  - `brand/index.html` — the visual identity board (logo, palette, type, voice, UI pieces).
- `netlify/functions/ai.mjs` — AI endpoint at `/api/ai`. Holds `ANTHROPIC_API_KEY` (Netlify env,
  marked secret). Accepts only named tasks (`parse`, `suggest`) with length-limited data, builds
  the prompt server-side, returns only validated JSON. GET returns `{ok: bool}`.
- `netlify.toml` — publish `public`, functions dir, security headers (CSP etc.).
- `tests/` — `npm test` (node --test): function tests with the API mocked, model tests against
  golden values from the pre-split page (`tests/golden/model.json`, exact match), ar/en key parity.
- `.github/workflows/test.yml` — runs `npm test` on every push and pull request.

## Run and test

- `npm start` (serves `public/`) or `netlify dev` for the function too. Opening the file directly
  (`file://`) does not work any more: browsers block ES modules there.
- `npm test` — must pass before every push.
- As a Claude artifact: publish `public/index.html` with `css/`, `js/` and `fonts/` as supporting
  files and capabilities `sample`, `dictation`, `tts`. ES modules load there (checked 30 Nov 2026).
- Changing the model on purpose changes the golden values: regenerate `tests/golden/model.json`
  in the same commit and say why in the message.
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

1. The two submission files: a PowerPoint deck and a demo video (write the video script first).
2. Testing with 3+ real people of different ages (owner's phone checklist).

Done: README with equations, sources, limits and licence (#4); Ramadan status line (#3);
AI tested live with five Saudi-dialect meals and `suggest` fixed (#7); README GIFs re-recorded
with the AI reading the meal, `docs/screens/demo-ar.gif` and `demo-en.gif` (#8).

## Deploy notes

- Netlify secrets scanning fails the build (exit code 2) if a secret env var's value appears in
  any repo file. Deploys 0e91548..d52e648 failed because `ANTHROPIC_API_KEY`'s stored value was
  not a real key and matched every line naming the variable. Fixed 29 Nov 2026 by re-entering
  the real key; first good deploy 8253aed. Don't turn scanning off to get a deploy through.
- The Anthropic account has credit since 1 Dec 2026; `/api/ai` works on the live site. If it
  returns 502 again, check the credit first; the page falls back to the local dictionary.
- `claude-haiku-5-5` thinks by default and thinking counts against `max_tokens`; that cut the
  `suggest` JSON off and returned no suggestions (#7). Keep `thinking: {type: "disabled"}`.
- Number inputs show digits in the browser's own locale, not the page's `lang` (an Arabic-locale
  browser shows ٧٠ on the English page). Record English screenshots with `--lang=en-US`.

## Working with the owner

Fahad, final-year CS (AI track) at Shaqra University. Knows Python/FastAPI, React, SQL.
Replies in Saudi Arabic; be direct, no flattery, flag weaknesses and unverified claims.
- **Always reply to Fahad in Arabic (natural white Saudi dialect)**: answers, summaries, tables,
  questions and progress notes. File paths, commands and code stay as they are inside the Arabic
  text; code, commit messages and PR descriptions stay in English unless he asks otherwise.
