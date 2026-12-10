# CalDoc

**48 clinical calculators across 14 specialties, in one fast app for iOS, Android and the web.**

Live (web): [caldoc-six.vercel.app](https://caldoc-six.vercel.app)

Doctors reach for calculators all day: CHA₂DS₂-VASc before anticoagulation, CURB-65 for pneumonia, MELD for liver disease, eGFR before dosing. CalDoc keeps them in one place, checks the inputs, and returns the result with a plain interpretation, colour-coded by severity.

> **For clinicians, as a decision aid.** Results support clinical judgement and do not replace it. Always check the formula and reference for the calculator you use.

## Calculators

| Specialty | Calculators |
| --- | ---: |
| Cardiology | 9 |
| Respiratory | 7 |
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

- its **input fields** (number, select, radio, checkbox or date), with units and ranges;
- a **validate** function that catches missing or implausible values before calculating;
- a **calculate** function that returns the result, an interpretation and a status (`success`, `warning` or `danger`) that sets the result's colour;
- the **formula** and **references** it is based on.

One shared screen (`app/calculator/[id].tsx`, at `/calculator/<id>`) renders every calculator from its configuration, using only React Native components, so the same code runs on iOS, Android and the web. To add a calculator, add its file, register it in `calculators/index.ts` and list it in `data/calculations.ts`. Users can switch units where it matters (for example, eGFR) and save favourites for quick access.

## Tech stack

- React Native with Expo and Expo Router (file-based routing)
- TypeScript
- AsyncStorage for saved favourites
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
- `tests/registry.test.ts` checks that every listed calculator is registered and has well-formed fields.
- `tests/form.test.ts` covers validation messages, result formatting and date handling (including due dates across time zones).
- `tests/screens/` renders the real app through Expo Router, once as iOS and once as Android: it opens every calculator, fills it in through the form controls and checks the result on screen, and covers search, favourites, old links and error messages. Each calculator needs a sample in `tests/screens/sampleInputs.ts`.

The web build is not rendered in Jest (React Native Web does not run reliably under its test renderer); check it in a browser with `npm run build`.
