# CalDoc

**50 clinical calculators across 14 specialties, in one fast app for iOS, Android and the web.**

Live (web): [caldoc-six.vercel.app](https://caldoc-six.vercel.app)

Doctors reach for calculators all day: CHA₂DS₂-VASc before anticoagulation, CURB-65 for pneumonia, MELD for liver disease, eGFR before dosing. CalDoc keeps them in one place, checks the inputs, and returns the result with a plain interpretation, colour-coded by severity.

> **For clinicians, as a decision aid.** Results support clinical judgement and do not replace it. Always check the formula and reference for the calculator you use.

## Calculators

| Specialty | Calculators |
| --- | ---: |
| Cardiology | 9 |
| Respiratory | 7 |
| Critical care | 5 |
| Metabolism | 5 |
| General | 4 |
| Nephrology | 4 |
| Paediatrics | 4 |
| Hepatology | 3 |
| Pharmacology | 3 |
| Haematology | 2 |
| Gastroenterology, neurology, obstetrics, surgery | 1 each |

They include CHA₂DS₂-VASc, Framingham and Reynolds risk, corrected QT, SOFA and APACHE II, CURB-65, Wells (DVT), Child-Pugh and MELD, eGFR, creatinine clearance and FENa, anion gap and corrected calcium, Glasgow Coma Scale (adult and paediatric), APGAR, gestational age, paediatric and weight-based infusion dosing, and the Alvarado score.

## How it works

Each calculator is a single configuration file in `app/calculator/config/categories/<specialty>/` that declares:

- its **input fields** (number, select, radio, checkbox or date), with units and ranges;
- a **validate** function that catches missing or implausible values before calculating;
- a **calculate** function that returns the result, an interpretation and a status (`success`, `warning` or `danger`) that sets the result's colour;
- the **formula** and **references** it is based on.

One shared form and result screen render every calculator from its configuration, so adding a calculator means adding one file. Users can switch units where it matters (for example, eGFR) and save favourites for quick access.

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
