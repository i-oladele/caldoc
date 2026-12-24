# CalDoc

**147 clinical calculators across 16 specialties, in one fast app for iOS, Android and the web.**

A portfolio project. The web app is the published version; the iOS and Android apps are built from the same code.

Doctors reach for calculators all day: CHA₂DS₂-VASc before anticoagulation, CURB-65 for pneumonia, MELD for liver disease, eGFR before dosing. CalDoc keeps them in one place, checks the inputs, and returns the result with a plain interpretation, colour-coded by severity. Lab values can be entered in SI or conventional units (µmol/L or mg/dL, mmol/L or mg/dL, kPa or mmHg), and the app remembers the choice.

> **For clinicians, as a decision aid.** Results support clinical judgement and do not replace it. Always check the formula and reference for the calculator you use.

## Calculators

| Specialty | Calculators |
| --- | ---: |
| Paediatrics | 20 |
| Cardiology | 15 |
| Infectious disease | 15 |
| Respiratory | 14 |
| Obstetrics | 13 |
| Metabolism | 11 |
| Haematology | 10 |
| Surgery | 9 |
| Hepatology | 8 |
| Nephrology | 7 |
| Critical care | 6 |
| General, neurology, pharmacology | 5 each |
| Mental health | 3 |
| Gastroenterology | 1 |

They include CHA₂DS₂-VASc, corrected QT, SOFA, NEWS2, CURB-65, Wells (DVT and PE), Child-Pugh and MELD-Na, eGFR (CKD-EPI 2021), creatinine clearance, anion gap, Glasgow Coma Scale, APGAR and gestational age.

Many were chosen for practice in Nigeria: malaria treatment doses (artesunate, artemether-lumefantrine, quinine), severe malaria criteria and parasite count, haemoglobin genotype inheritance and hydroxyurea dosing for sickle cell disease, malnutrition feeds and MUAC, rehydration plans, tetanus severity, birth weight from tape measurements, pre-eclampsia risk, and scores that need no scan or laboratory, such as Siriraj (stroke) and Kampala (trauma).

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

## Accounts and feedback (switched off)

The published app has no server, so optional accounts and in-app feedback are built and tested but switched off by `ACCOUNTS_AND_FEEDBACK` in `constants/features.ts`. An account keeps favourites and preferred units in step across devices (`components/AccountSync.tsx`) and puts the user's specialty first on the home screen.

The app talks to a server only through the `Backend` interface in `services/backend/types.ts`; `services/backend/local.ts` is an on-device stand-in used by the tests. To switch the features on, implement `Backend` for a real service (with `connected: true`), export it from `services/backend/index.ts` and set the flag to `true`.

## Held-back calculators

Two calculators are held back until they have been checked against their primary sources: APACHE II and P50 (`calculators/critical-care/apache-ii.ts`, `calculators/respiratory/p50.ts`).

## Tech stack

- React Native with Expo and Expo Router (file-based routing)
- TypeScript
- AsyncStorage for favourites, recent calculators and unit choices on the device
- Web build hosted on Cloudflare (Workers static assets, configured in `wrangler.jsonc`)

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

To deploy on every push instead, connect the GitHub repository in the Cloudflare dashboard (Workers & Pages → Create → Import a repository). Use `npm run build` as the build command and `npx wrangler deploy` as the deploy command.

## Tests

```bash
npm test
```

- `tests/calculators.test.ts` checks the calculators against hand-worked reference cases from the published formulas. Add a reference case whenever you add or change a calculator.
- `tests/registry.test.ts` checks that every calculator file is registered or deliberately held back, and that every number field has limits.
- `tests/form.test.ts` covers number parsing, field checks, unit conversion, result formatting and date handling (including due dates across time zones).
- `tests/search.test.ts` covers search ranking and synonyms; `tests/backend.test.ts` covers the on-device stand-in backend.
- `tests/screens/` renders the real app through Expo Router, once as iOS and once as Android: it opens every calculator, fills it in through the form controls and checks the result on screen, and covers search, the menu, favourites and recent calculators, accounts (sign-up, sign-in, sync, deletion), feedback, old links and error messages. Each calculator needs a sample in `tests/screens/sampleInputs.ts`.

The web build is not rendered in Jest (React Native Web does not run reliably under its test renderer); check it in a browser with `npm run build`.

GitHub Actions (`.github/workflows/ci.yml`) runs the type check, lint, tests and web build on every push to `main` and on pull requests.

## Status

CalDoc is a portfolio project, not a certified medical device. Its formulas are tested against worked examples from the published sources, but have not been independently reviewed by clinicians. The web app is the published version; the iOS and Android builds share its code and pass the same screen tests, but have not been released.
