# CalDoc

**47 clinical calculators across 14 specialties, in one fast app for iOS, Android and the web.**

Live (web): [caldoc-six.vercel.app](https://caldoc-six.vercel.app)

Doctors reach for calculators all day: CHA₂DS₂-VASc before anticoagulation, CURB-65 for pneumonia, MELD for liver disease, eGFR before dosing. CalDoc keeps them in one place, checks the inputs, and returns the result with a plain interpretation, colour-coded by severity. Lab values can be entered in SI or conventional units (µmol/L or mg/dL, mmol/L or mg/dL, kPa or mmHg), and the app remembers the choice.

> **For clinicians, as a decision aid.** Results support clinical judgement and do not replace it. Always check the formula and reference for the calculator you use.

## Calculators

| Specialty | Calculators |
| --- | ---: |
| Cardiology | 9 |
| Respiratory | 6 |
| Critical care | 4 |
| Metabolism | 5 |
| General | 4 |
| Nephrology | 4 |
| Paediatrics | 4 |
| Pharmacology | 3 |
| Hepatology | 2 |
| Haematology | 2 |
| Gastroenterology, neurology, obstetrics, surgery | 1 each |

They include CHA₂DS₂-VASc, Framingham and Reynolds risk, corrected QT, SOFA, CURB-65, Wells (DVT), Child-Pugh and MELD-Na, eGFR (CKD-EPI 2021), creatinine clearance and FENa, anion gap and corrected calcium, Glasgow Coma Scale (adult and paediatric), APGAR, gestational age, paediatric and weight-based infusion dosing, and the Alvarado score.

## How it works

Each calculator is a single configuration file in `calculators/<specialty>/` that declares:

- its **input fields** (number, select, radio, checkbox or date). Number fields give a plausible `min` and `max`, and either one `unit` or a list of `units` the user can choose between (shared lists are in `calculators/units.ts`);
- an optional **validate** function for checks that involve more than one field (for example, diastolic below systolic);
- a **calculate** function that returns the result, an interpretation and a status (`success`, `warning` or `danger`) that sets the result's colour;
- the **formula** and **references** it is based on.

`calculators/form.ts` checks every field before a calculator sees it: required fields are filled in, numbers are numbers (a decimal comma is accepted, but an ambiguous thousands separator such as `1,200` is refused) and within the field's limits, and values entered in another unit are converted to the base unit the formula uses.

One shared screen (`app/calculator/[id].tsx`, at `/calculator/<id>`) renders every calculator from its configuration, using only React Native components, so the same code runs on iOS, Android and the web. To add a calculator, add its file in the folder for its specialty and register it in `calculators/index.ts`; the home list is built from the registry. Users can save favourites for quick access.

## Finding calculators

The home screen is a search: nothing is listed until you type or pick a specialty. Search matches names, conditions and everyday words ("kidney", "sepsis", "atrial fibrillation"), puts the best matches first, and Enter opens the top one. Before searching, the home screen offers your specialty (if you have an account), favourites, recently used and commonly used calculators. There is no top bar: a sidebar on the left holds the logo, a New search button, the user's favourite and recent calculators, and links to Feedback, About and the account. It is always shown on wide screens; on phones it opens from a menu button. Icons are from Phosphor (`components/icons.ts`).

## Accounts and feedback

Accounts are optional. An account keeps a user's favourites and preferred units in step across devices (`components/AccountSync.tsx`) and holds a profile (name, role, specialty) that personalises the home screen. Users can delete their account in the app, as the app stores require. Anyone can send feedback from the Feedback page or the "Report a problem" link on every calculator, which attaches the calculator.

The app talks to a server only through the `Backend` interface in `services/backend/types.ts`. Until a real service is connected, `services/backend/local.ts` stands in: accounts and feedback work but stay on the device (passwords are stored only as salted hashes), and the account and feedback screens say so. To connect Supabase, Firebase or another service, implement `Backend` with `connected: true` and export it from `services/backend/index.ts`.

## Held-back calculators

Two calculators are held back until they have been checked against their primary sources: APACHE II and P50 (`calculators/critical-care/apache-ii.ts`, `calculators/respiratory/p50.ts`).

## Tech stack

- React Native with Expo and Expo Router (file-based routing)
- TypeScript
- AsyncStorage for favourites, recent calculators and unit choices on the device
- A pluggable backend for accounts and feedback (`services/backend/`), with an on-device stand-in until a server is connected
- Web build deployed on Vercel

## Running it locally

```bash
npm install
npx expo start
```

Then open it in Expo Go, an iOS simulator, an Android emulator or the browser.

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

## Before launch

- [ ] Connect a real backend for accounts and feedback (`services/backend/`), with password reset and email confirmation, or hide accounts and feedback for launch.
- [ ] Fill in `constants/legal.ts` (publisher, contact email, governing law, providers) and have the privacy policy and terms reviewed. The pages show a draft notice until then.
- [ ] Get regulatory advice on whether CalDoc is a medical device in each launch country (Nigeria, UK, EU, US).
- [ ] Have a clinician review every calculator.
- [ ] Put the website live on its own domain, with support and privacy email addresses.
- [ ] Build with EAS and test on real iPhones, iPads and Android phones.
- [ ] Create the Apple Developer and Google Play Console accounts and fill in the listings from `store/listing.md`, including screenshots from the device builds.
