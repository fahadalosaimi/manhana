# Manhana · منحنى [![tests](https://github.com/fahadalosaimi/manhana/actions/workflows/test.yml/badge.svg)](https://github.com/fahadalosaimi/manhana/actions/workflows/test.yml)

**[العربية](README.md)** · **Every bite has a curve**

![You type a meal in your own words; the AI reads it and the curve is recalculated](docs/screens/demo-en.gif)

An educational blood-sugar simulator for after meals, designed for Saudi users. You type your meal in your own dialect or say it out loud, and it draws the expected glucose curve for the next 4 hours, and shows what happens if you change the portion or walk after eating. A Ramadan mode draws a full fasting day.

Live: **https://manhana.netlify.app** · Built for the Nmakken AI Hackathon 2026.

> **Notice:** Manhana is an approximate educational tool, not a substitute for your doctor. It does not account for medicines or insulin, does not model low blood sugar, and gives no doses. Any treatment decision, especially about fasting, belongs with your doctor.

## Screenshots

| | Light | Dark |
|---|---|---|
| **Arabic · desktop** | ![Arabic, light, desktop](docs/screens/desktop-ar-light.jpg) | ![Arabic, dark, desktop](docs/screens/desktop-ar-dark.jpg) |
| **English · desktop** | ![English, light, desktop](docs/screens/desktop-en-light.jpg) | ![English, dark, desktop](docs/screens/desktop-en-dark.jpg) |

| Arabic light | Arabic dark | English light | English dark |
|---|---|---|---|
| <img src="docs/screens/phone-ar-light.jpg" width="200" alt="Arabic, light, phone"> | <img src="docs/screens/phone-ar-dark.jpg" width="200" alt="Arabic, dark, phone"> | <img src="docs/screens/phone-en-light.jpg" width="200" alt="English, light, phone"> | <img src="docs/screens/phone-en-dark.jpg" width="200" alt="English, dark, phone"> |

| Ramadan mode | "What could I eat instead?" |
|---|---|
| ![A Ramadan day: iftar and suhoor over 24 hours](docs/screens/desktop-ar-ramadan.jpg) | <img src="docs/screens/phone-ar-suggestions.jpg" width="260" alt="Suggested swaps, each with its own curve"> |

## Features

- Describe a meal in Saudi dialect or English; the AI turns it into carbohydrates and glycemic index. When the AI is not available, a local dictionary reads the common foods.
- An expected glucose curve for three profiles: healthy, prediabetes, type 2 diabetes, with body weight.
- "What if": half the portion, a walk after eating, Sukkari dates instead of others.
- "What could I eat instead?": swaps and tips, each one run through the same model and ranked by how much it lowers the peak; anything that does not lower it is not shown.
- Personal calibration from glucose-meter readings after one meal.
- Ramadan mode: a 24-hour curve from afternoon to afternoon, comparing a split iftar and walking during taraweeh.
- Arabic and English, light and dark, larger text, voice input and read-aloud, and respect for reduced motion.

## How it is calculated

### Food absorption (two compartments)

Each food $i$ enters as an amount of "effective glucose" (mg), added to the first compartment $Q_1$ at meal time:

```math
q = \sum_i 1000 \cdot c_i \cdot \frac{GI_i}{100}
```

$c_i$ is the carbohydrate in grams and $GI_i$ the glycemic index. The food then moves between two compartments and reaches the blood at rate $R_a$:

```math
\frac{dQ_1}{dt} = -\frac{Q_1}{t_{max}}, \qquad
\frac{dQ_2}{dt} = \frac{Q_1 - Q_2}{t_{max}}, \qquad
R_a = A_G \,\frac{Q_2}{t_{max}}
```

with $t_{max} = 40$ minutes and $A_G = 0.9$, the fraction that reaches the blood. The form of this model follows Hovorka et al. (2004).

### Glucose and insulin

```math
\frac{dG}{dt} = -\left(S_G + 0.01\,E + X\right) G + S_G\,G_b + \frac{R_a}{V}, \qquad V = 1.6\,W
```

```math
\frac{dX}{dt} = -p_2\,X + p_2\,S_I\,(I - I_b)
```

```math
\frac{dI}{dt} = -n\,(I - I_b) + \beta\,\max(G - G_b,\ 0)
```

- $G$ is blood glucose (mg/dL), $G_b$ the fasting value, $X$ the insulin action, $I$ insulin, and $E$ the walking effect (below).
- $V$ is the glucose distribution volume in decilitres and $W$ the body weight in kg (default 70).
- The $G$ and $X$ equations are the Bergman minimal model itself.
- **The $I$ equation is a modified, simplified version, not Bergman's original.** In the original, secretion grows with time ($`\gamma (G - h)^{+} t`$). Here insulin rises in fixed proportion $\beta$ to how far glucose is above fasting, and returns to its fasting value $I_b$. This form is simpler and was enough to tune the three profiles to the glucose tolerance test thresholds.
- Solved with Euler's method at a half-minute step, with a point every minute.

### Walking

```math
\frac{dE}{dt} = \frac{u - E}{\tau}, \qquad
\tau = \begin{cases} 8 & u > E \\ 30 & u \le E \end{cases}
```

$u$ is the walking intensity: 1 while walking after a meal, 0.6 for walking during taraweeh, and zero otherwise. So the effect builds up over about 8 minutes from the start of the walk and fades over about 30 minutes after it. Walking adds $`0.01 E`$ to glucose effectiveness.

### Profiles

| | $G_b$ | $S_G$ | $p_2$ | $S_I$ | $I_b$ | $n$ | $\beta$ |
|---|---|---|---|---|---|---|---|
| Healthy | 90 | 0.022 | 0.035 | 8×10⁻⁴ | 8 | 0.12 | 0.13 |
| Prediabetes | 108 | 0.016 | 0.025 | 3×10⁻⁴ | 12 | 0.10 | 0.06 |
| Type 2 diabetes | 140 | 0.012 | 0.020 | 1.5×10⁻⁴ | 14 | 0.09 | 0.035 |

Tuned at 70 kg so that the 2-hour value after 75 g of glucose falls in its diagnostic range: under 140, 140–199, and 200 or more. The model's values are **101, 161 and 287**, and they are fixed in the tests.

### Calibration

From glucose-meter readings after one meal (fasting, 30, 60, 120, 180 minutes), the model tries $21 \times 21$ combinations of multipliers for insulin sensitivity and secretion:

```math
m_1,\ m_2 \in \left\{\, 0.25 \cdot 16^{\,i/20} \ :\ i = 0, 1, \dots, 20 \,\right\}
```

That is, from a quarter of the value to four times it. $m_1$ multiplies insulin sensitivity $S_I$ and $m_2$ multiplies secretion $\beta$. It also tries the fasting glucose from the reading and from the profile, and keeps the combination with the lowest mean absolute difference from the readings. The search includes the starting point, so the result is never worse than the uncalibrated curve.

## Model limits

Plainly, this is what it does not do:

- **It has not been validated against real continuous glucose monitor (CGM) readings.** The only tuning is the 2-hour value of the 75 g glucose tolerance test for the three profiles. The shape of the curve after ordinary meals, the time of the peak and the decline have not been compared with measurements from real people.
- **It does not include medicines or injected insulin.** So it cannot predict **low blood sugar**, which is the main risk during fasting for people on some diabetes medicines or insulin.
- **Calibration cannot separate insulin sensitivity from secretion.** One meal of readings is enough to fit the shape of your curve, but different combinations of the two give almost the same curve. That is why the multipliers are never shown as medical numbers.
- **Food is two numbers only:** carbohydrate and glycemic index. Fat, protein, fibre, the order of eating and the way food is cooked all slow absorption, and the model does not account for them.
- **Date glycemic index values come from published studies**, but varieties without a study (such as Galaxy) use the 55.2 average, and other foods are estimates. All are labelled on the page.
- **The three profiles are averages** tuned to the glucose tolerance test, not measurements of any one person. Bodies vary with sleep, stress, illness, the menstrual cycle and more.
- **It does not cover** type 1 diabetes, pregnancy or children.
- **Walking** is a simplified effect (higher glucose effectiveness), not a full model of muscle uptake.
- **The AI proposes, the model calculates:** every number from the AI is clamped to sensible limits, and every suggestion is re-simulated with the model and dropped if it does not lower the peak.

## Sources

- Bergman minimal model: Bergman RN, Ider YZ, Bowden CR, Cobelli C. *Quantitative estimation of insulin sensitivity.* Am J Physiol. 1979;236(6):E667–77. https://doi.org/10.1152/ajpendo.1979.236.6.E667 · https://pubmed.ncbi.nlm.nih.gov/443421/
- Food absorption and glucose distribution volume: Hovorka R, et al. *Nonlinear model predictive control of glucose concentration in subjects with type 1 diabetes.* Physiol Meas. 2004;25(4):905–20. https://doi.org/10.1088/0967-3334/25/4/010
- Glucose tolerance test thresholds (140 and 200): American Diabetes Association, diagnosis criteria. https://diabetes.org/about-diabetes/diagnosis
- Date glycemic index (main source): AlGeffari MA, et al. *Glycemic indices, glycemic load and glycemic response for seventeen varieties of dates grown in Saudi Arabia.* Ann Saudi Med. 2016. https://pubmed.ncbi.nlm.nih.gov/27920411/
- Emirati varieties (Khalas, Fara'd, Lulu, Dabbas, Bo Ma'an): Alkaabi JM, et al. *Glycemic indices of five varieties of dates in healthy and diabetic subjects.* Nutr J. 2011;10:59. https://pubmed.ncbi.nlm.nih.gov/21619670/
- Barhi: Miller CJ, Dunn EV, Hashim IB. *Glycemic index of 3 varieties of dates.* Saudi Med J. 2002;23(5):536–8. https://pubmed.ncbi.nlm.nih.gov/12070575/
- Fasting risk assessment (linked from the page): the IDF-DAR calculator. https://www.mdcalc.com/calc/10522/international-diabetes-federation-diabetes-ramadan-alliance-idf-dar-fasting-risk-assessment

## Running it

```
npm start
```

Serves `public/` on your machine. Or use `netlify dev` to run the AI function with it. Opening `index.html` straight from disk does not work, because browsers block modules on `file://`. Without an API key, the site works with the local dictionary and the built-in suggestions.

## Tests

```
npm test
```

They run automatically on every push through GitHub Actions:

- The AI function, with the API mocked.
- The model: 144 cases compared exactly with fixed values, the 101/161/287 values, and that calibration never makes things worse.
- Translation: Arabic and English have the same keys.

## Deploying

On Netlify:

1. Add new site → Import from Git → choose the repository. Settings come from `netlify.toml` (the published folder is `public/`).
2. In Site configuration → Environment variables, add `ANTHROPIC_API_KEY` and mark it as secret.
3. Optional: `AI_MODEL` to change the model (default `claude-haiku-5-5`).

Netlify scans for secrets at build time: if the stored key's value appears in any file, the build fails. That is intended; do not turn it off.

## Security

- The API key lives only in Netlify's environment variables and never reaches the browser or the repository.
- The function does not accept free text: the browser sends a task name (`parse` or `suggest`) and length-limited data, and the function builds the prompt itself.
- Responses are shape-checked: only JSON with the expected fields leaves the function, and numbers are clamped to their limits.
- A connection timeout, and error messages without details.
- **The request limit is approximate:** 10 requests per minute per IP address, kept in the function's memory. Netlify runs more than one instance of the function, and each has its own memory that starts empty when it restarts, so the real limit can be higher. It only slows down simple abuse.
- Security headers in `netlify.toml` (Content-Security-Policy and others). The page requests nothing from any other site: fonts, scripts and images all come from the same origin, and the CSP blocks anything else.
- **The real protection against a large bill is the monthly spending limit** in the Anthropic console. Set it before deploying with a funded key.

## Structure

```
public/                     the site (Netlify publishes only this folder)
  index.html  404.html      the page and the error page
  css/main.css  css/fonts.css   styles, and every font definition
  js/model.js               the model (no DOM; used by the page and the tests)
  js/*.js                   the rest of the interface; main.js is the entry point
  og.png  icons/            link-preview image and icons
  fonts/  brand/            fonts and the identity board
netlify/functions/ai.mjs    the AI function (holds the key)
netlify.toml                deploy settings and security headers
tests/                      function, model and translation tests
docs/screens/               images for this file
```

## Next steps

- **An installable web app that works offline (PWA):** add it to the home screen, with the model and dictionary working without a connection. The model already runs in the browser, so what remains is a manifest and a service worker.
- **A fallback AI provider:** if Claude does not respond or the credit runs out, the function tries a second provider with the same tasks and the same shape checks, before falling back to the local dictionary.
- **Health Connect (Android) and Apple Health (iPhone):** pull glucose-meter or CGM readings in for calibration instead of typing them. This needs a native app (or a wrapper such as Capacitor), because a browser cannot read from them directly, and it needs the user's explicit consent for each data type.

## How it was built

Built with the help of **Claude** and **Claude Code** from Anthropic: writing, review, tests and measurement were done in sessions with Claude Code, and every change reached `main` through a pull request describing what changed and how it was checked. Decisions and every merge were approved by the developer.

Full change history: [the pull requests](https://github.com/fahadalosaimi/manhana/pulls?q=is%3Apr).

## Developer

**Fahad Alosaimi** (فهد العصيمي), computer science student (AI track) at Shaqra University.

- LinkedIn: https://www.linkedin.com/in/falosaimi
- Email: [fahadsosaimi2@gmail.com](mailto:fahadsosaimi2@gmail.com)

## Licence

**The code** is under the MIT licence; see [LICENSE](LICENSE).

**Not covered by the licence:** the fonts in `public/fonts/`:

- **SaudiWeb Bold** and **Alnaseeb** are fonts of the Saudi Ministry of Culture, free from its font platform: https://engage.moc.gov.sa/fonts. The Ministry keeps its rights, and the platform publishes no licence text, so they do not come with the code's licence. To use them in your own project, download them from the platform itself.
- **IBM Plex Sans Arabic** and **Readex Pro** are kept in the repository (the same woff2 subsets that Google Fonts serves) under the SIL Open Font License 1.1, with the licence texts beside them: `public/fonts/OFL-IBMPlexSansArabic.txt` and `public/fonts/OFL-ReadexPro.txt`.
