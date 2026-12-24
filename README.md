# CalDoc

**150 clinical calculators across 16 specialties, in one fast app for iOS, Android and the web.**

[![Watch the 15-second CalDoc film](promo/caldoc-thumbnail.png)](promo/caldoc-film.mp4)

*Click the picture for the 15-second film (with sound). It was drawn, ray traced and scored in code: see [`promo/`](promo/README.md).*

A portfolio project. The web app is the published version; the iOS and Android apps are built from the same code.

Doctors reach for calculators all day: CHA₂DS₂-VASc before anticoagulation, CURB-65 for pneumonia, MELD for liver disease, eGFR before dosing. CalDoc keeps them in one place, checks the inputs, and returns the result with a plain interpretation, colour-coded by severity. Lab values can be entered in SI or conventional units (µmol/L or mg/dL, mmol/L or mg/dL, kPa or mmHg), and the app remembers the choice.

> **For clinicians, as a decision aid.** Results support clinical judgement and do not replace it. Always check the formula and reference for the calculator you use.

## Calculators

| Specialty | Calculators |
| --- | ---: |
| Paediatrics | 20 |
| Cardiology | 15 |
| Infectious disease | 16 |
| Respiratory | 14 |
| Obstetrics | 13 |
| Metabolism | 11 |
| Haematology | 10 |
| Surgery | 9 |
| Hepatology | 8 |
| Nephrology | 7 |
| Critical care, pharmacology | 6 each |
| General, neurology | 5 each |
| Mental health | 3 |
| Gastroenterology | 2 |

They include CHA₂DS₂-VASc, corrected QT, SOFA, NEWS2, CURB-65, Wells (DVT and PE), Child-Pugh and MELD-Na, eGFR (CKD-EPI 2021), creatinine clearance, anion gap, Glasgow Coma Scale, APGAR and gestational age.

Many were chosen for practice in Nigeria: malaria treatment doses (artesunate, artemether-lumefantrine, quinine), severe malaria criteria and parasite count, haemoglobin genotype inheritance and hydroxyurea dosing for sickle cell disease, malnutrition feeds and MUAC, rehydration plans, tetanus severity, rabies immunoglobulin, birth weight from tape measurements, pre-eclampsia risk, and scores that need no scan or laboratory, such as Siriraj (stroke) and Kampala (trauma).

## How it works

Each calculator is a single configuration file in `calculators/<specialty>/` that declares:

- its **input fields** (number, select, radio, checkbox or date). Number fields give a plausible `min` and `max`, and either one `unit` or a list of `units` the user can choose between (shared lists are in `calculators/units.ts`);
- an optional **validate** function for checks that involve more than one field (for example, diastolic below systolic);
- a **calculate** function that returns the result, an interpretation and a status (`success`, `warning` or `danger`) that sets the result's colour;
- the **formula** and **references** it is based on.

`calculators/form.ts` checks every field before a calculator sees it: required fields are filled in, numbers are numbers (a decimal comma is accepted, but an ambiguous thousands separator such as `1,200` is refused) and within the field's limits, and values entered in another unit are converted to the base unit the formula uses.

One shared screen (`app/calculator/[id].tsx`, at `/calculator/<id>`) renders every calculator from its configuration, using only React Native components, so the same code runs on iOS, Android and the web. To add a calculator, add its file in the folder for its specialty and register it in `calculators/index.ts`; the home list is built from the registry. `calculators/fields.ts` has short helpers for common fields, and `calculators/score.ts` builds a complete points-based score from its items and bands. Give each new calculator worked examples in `tests/workedExamples.ts`: they check the formula and are entered through the real form on screen. Users can save favourites for quick access.

## Finding calculators

The home screen is a search: nothing is listed until you type or pick a specialty. Search matches names, conditions and everyday words ("kidney", "sepsis", "atrial fibrillation"), puts the best matches first, and Enter opens the top one. Before searching, the home screen offers favourites, recently used and commonly used calculators. There is no top bar: a sidebar on the left holds the logo, a New search button, the user's favourite and recent calculators, and a link to About. It is always shown on wide screens; on phones it opens from a menu button. Icons are from Phosphor (`components/icons.ts`).

## Feedback

People can request a calculator, rate CalDoc from 1 to 5 stars, or report a problem on the Feedback page (`app/feedback.tsx`). It is linked from the sidebar, the home screen, every calculator, and any search that finds nothing, which fills in what was searched for.

It is sent to `/api/feedback`, a small Cloudflare Worker (`worker/index.ts`) that saves it in a Cloudflare D1 database. No name, email or internet address is stored, and each address can send 5 messages a minute. The form and the server share one set of rules (`services/feedbackRules.ts`). `npm run feedback` lists the latest 100.

To run it locally with a local database:

```bash
npm run build
npx wrangler d1 migrations apply caldoc-feedback --local
npx wrangler dev
```

## The web app

- **Offline:** `public/sw.js` keeps a copy of the app in the browser after the first visit, so it opens without a connection and can be installed. With a connection the page always comes from the network, so corrections arrive the next time it is opened.
- **Build:** `npm run build` runs `expo export` and then `scripts/finish-web-build.js`, which lists the files to keep offline, loads the fonts early, and gives each calculator its own page file so a shared link shows its name.
- **Page template:** `public/index.html` holds the loading screen and the link preview (`public/preview.png`).

## Appearance and accessibility

- Light and dark colours are in `constants/colors.ts` and follow the device unless changed on the About page (`context/ThemeContext.tsx`). `tests/colors.test.ts` checks their contrast.
- `components/ui/webProps.ts` adds what React Native Web leaves out: selected and checked states for screen readers, and the arrow and Space keys for options, tabs and checkboxes.

## Accounts (switched off)

Optional accounts are built and tested, but switched off by `ACCOUNTS` in `constants/features.ts` because they need a server that CalDoc does not have yet. An account keeps favourites and preferred units in step across devices (`components/AccountSync.tsx`) and puts the user's specialty first on the home screen.

Accounts use only the `Backend` interface in `services/backend/types.ts`; `services/backend/local.ts` is an on-device stand-in used by the tests. To switch them on, implement `Backend` for a real service (with `connected: true`), export it from `services/backend/index.ts` and set the flag to `true`.

## Held-back calculators

Two calculators are held back until they have been checked against their primary sources: APACHE II and P50 (`calculators/critical-care/apache-ii.ts`, `calculators/respiratory/p50.ts`).

## Tech stack

- React Native with Expo and Expo Router (file-based routing)
- TypeScript
- AsyncStorage for favourites, recent calculators and unit choices on the device
- Web build hosted on Cloudflare (Workers static assets, with a D1 database for feedback, configured in `wrangler.jsonc`)

## Running it locally

```bash
npm install
npx expo start
```

Then open it in Expo Go, an iOS simulator, an Android emulator or the browser.

## Publishing the web app

The web app is hosted on Cloudflare. `npm run build` exports it to `dist/`, and `wrangler.jsonc` serves that folder as a single-page app, so links such as `/calculator/bmi` open the right screen.

```bash
npx wrangler login   # once, in the browser
npm run deploy       # build, then upload to Cloudflare
```

After adding a file to `worker/migrations`, run `npx wrangler d1 migrations apply caldoc-feedback --remote` before deploying.

To deploy on every push instead, connect the GitHub repository in the Cloudflare dashboard (Workers & Pages → Create → Import a repository). Use `npm run build` as the build command and `npx wrangler deploy` as the deploy command.

## Tests

```bash
npm test
```

- `tests/calculators.test.ts` checks the calculators against hand-worked reference cases from the published formulas. Add a reference case whenever you add or change a calculator.
- `tests/registry.test.ts` checks that every calculator file is registered or deliberately held back, and that every number field has limits.
- `tests/form.test.ts` covers number parsing, field checks, unit conversion, result formatting and date handling (including due dates across time zones).
- `tests/search.test.ts` covers search ranking, synonyms and spelling mistakes; `tests/resultText.test.ts` covers results copied as text; `tests/backend.test.ts` covers the on-device stand-in backend.
- `tests/screens/` renders the real app through Expo Router, once as iOS and once as Android: it opens every calculator, fills it in through the form controls and checks the result on screen, and covers search, the menu, favourites and recent calculators, accounts (sign-up, sign-in, sync, deletion), feedback, old links and error messages. Each calculator needs a sample in `tests/screens/sampleInputs.ts`.

The web build is not rendered in Jest (React Native Web does not run reliably under its test renderer); check it in a browser with `npm run build`.

GitHub Actions (`.github/workflows/ci.yml`) runs the type check, lint, tests and web build on every push to `main` and on pull requests.

## Status

CalDoc is a portfolio project, not a certified medical device. Its formulas are tested against worked examples from the published sources, but have not been independently reviewed by clinicians. The web app is the published version; the iOS and Android builds share its code and pass the same screen tests, but have not been released.
