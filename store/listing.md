# CalDoc store listing

Text to paste into App Store Connect and the Google Play Console. Character limits are noted; every entry fits. Anything in [square brackets] is still to be decided.

The privacy answers assume accounts are connected to a server. If CalDoc launches without them, see "If accounts are left out" at the end.

## Names

| Field | Text | Limit |
| --- | --- | --- |
| App name (both stores) | CalDoc: Clinical Calculators | 30 |
| Subtitle (Apple) | Medical scores and formulas | 30 |
| Short description (Google) | 150 clinical calculators with formulas, references, SI and US units. | 80 |

## Promotional text (Apple, 170 characters, can be changed without a new release)

Find any clinical calculator in seconds: eGFR, CHA₂DS₂-VASc, CURB-65, SOFA, MELD and more. Each shows its formula and references, in SI or US units.

## Description (both stores, 4,000 characters)

CalDoc puts 150 clinical calculators in one fast, simple app for doctors, nurses, pharmacists and students.

FIND IT FAST
Search by name, condition or everyday word: "kidney" finds eGFR and creatinine clearance, "sepsis" finds SOFA, "atrial fibrillation" finds CHA₂DS₂-VASc. Filter by specialty, keep favourites, and pick up recent calculators from the sidebar.

CHECKED AGAINST THE SOURCES
Every calculator shows the formula it uses and the published references behind it, so you can check how a result was reached. Each result comes with a short interpretation, colour-coded by severity.

YOUR UNITS
Enter lab values in the units your laboratory reports: µmol/L or mg/dL, mmol/L or mg/dL, g/L or g/dL, kPa or mmHg. CalDoc remembers your choice and applies published SI cut-offs where a score defines them.

SAFE INPUT
Every value is checked against plausible limits for its unit, and ambiguous entries such as "1,200" are queried rather than guessed, so a wrong unit or a misplaced comma doesn't silently change a result.

CALCULATORS INCLUDE
Infectious disease: severe malaria, artesunate, artemether-lumefantrine and quinine doses, parasite count, rehydration, TB screen, tetanus, rabies immunoglobulin, Jones and Duke criteria
Cardiology: CHA₂DS₂-VASc, HAS-BLED, HEART, TIMI, Framingham, QTc, MAP, BP grade, LV mass
Critical care: SOFA, NEWS2, shock index, lactate clearance, allowable blood loss
Nephrology: eGFR (CKD-EPI 2021), creatinine clearance, CKD and AKI stage, Kt/V, FENa
Hepatology: Child-Pugh, MELD-Na, FIB-4, APRI, SAAG, Maddrey, acetylcysteine
Respiratory: CURB-65, Wells PE, PERC, A–a gradient, P/F ratio, peak flow, oxygen cylinder time
Metabolism: anion gap, Winter's formula, corrected calcium and sodium, free water deficit, FINDRISC
Haematology: genotype inheritance, hydroxyurea, red cell indices, iron deficit, Wells DVT
Paediatrics: APGAR, MUAC, therapeutic feeds, maintenance fluids, transfusion, Ballard, exchange transfusion
Obstetrics: due date, Bishop, fetal weight (Hadlock, Johnson, Dare), Robson, miniPIERS
Neurology: GCS, NIHSS, Siriraj, ABCD², ICH score
Surgery: Alvarado, Parkland, Kampala, Mannheim, RCRI, IPSS, SINBAD
Mental health: PHQ-9, GAD-7, AUDIT-C
Pharmacology: infusion and drip rates, dose by weight, dilution, steroid conversion
And more: BMI, BSA, waist ratios, ideal body weight, Glasgow-Blatchford, BISAP

PRIVATE BY DESIGN
Values you enter into calculators stay on your device. No adverts, no tracking. An optional free account keeps your favourites and preferred units in step across your phone and the web.

FOR HEALTHCARE PROFESSIONALS
CalDoc is a decision aid. It supports, and does not replace, clinical judgement, local guidelines and senior advice.

## Keywords (Apple, 100 characters, comma-separated, no spaces)

medical,calculator,clinical,score,egfr,chadsvasc,curb65,sofa,meld,gcs,qtc,doctor,nurse,icu,pharmacy

## Categories and ratings

- Apple: primary category **Medical**, secondary **Reference**.
- Google: category **Medical**. Target audience: **18 and over**. Complete the **Health apps declaration** (clinical reference and decision support for healthcare professionals).
- Age rating questionnaires: answer **Medical/Treatment Information: Frequent/Intense**. Everything else (violence, gambling, user-to-user communication and so on): **None**. On Apple this gives a 17+ rating, which is usual for clinical apps.

## URLs

- Support URL: [website]/about
- Marketing URL (optional): [website]
- Privacy policy URL: [website]/about (a formal policy is needed before a store release)

The website must be live, with the privacy policy final (no draft notice), before you submit.

## Notes for Apple's reviewers

CalDoc is a clinical reference for healthcare professionals: 150 calculators based on published scoring systems and equations. Every calculator works without an account. Its Info tab shows the formula and the published references, and every result carries a decision-aid disclaimer, which is also shown and accepted on first launch (App Review Guideline 1.4.1).

Accounts are optional and only sync favourites and preferred units. To review them, use: [demo account email] / [demo account password]. Users can delete their account in the app (Account, then Delete account).

Calculator inputs are processed only on the device. The app has no adverts, tracking or in-app purchases.

## Apple App Privacy answers

Tracking: **No**. CalDoc does not track users.

Data collected, all **linked to the user** and **not used for tracking**:

| Data type | Purpose | Notes |
| --- | --- | --- |
| Contact info: Name | App functionality | Account profile, optional |
| Contact info: Email address | App functionality, customer support | Account sign-in; optional email in feedback |
| Identifiers: User ID | App functionality | Account ID |
| User content: Customer support | Customer support, product personalisation (no) | Feedback messages |
| User content: Other user content | App functionality | Role, specialty, favourites, preferred units |

Not collected: health data (calculator inputs never leave the device), location, contacts, browsing or search history, usage data, diagnostics, purchases, financial info.

## Google Play Data safety answers

- Does the app collect or share user data? **Yes, collects; does not share.**
- Is all data encrypted in transit? **Yes.**
- Can users request deletion? **Yes**: in the app (Account, then Delete account), or by email to [contact email].
- Data collected (all optional):
  - Personal info: **Name**, **Email address**, purpose: account management; email also developer communications (replies to feedback).
  - Personal info: **User IDs**, purpose: account management.
  - App info and performance: **None**.
  - Messages / other user-generated content: **Other user-generated content** (feedback, role, specialty, favourites), purpose: app functionality.
- Not collected: health and fitness (calculator inputs stay on the device), location, financial info, contacts, app activity, device IDs.

## Screenshots

To be captured from the preview builds once CalDoc runs on real devices. Required sizes:

- iPhone 6.9" (1320 × 2868 px). Apple scales these down for smaller iPhones.
- iPad 13" (2064 × 2752 px). Required because CalDoc supports iPad.
- Android phone (at least 1080 px on the short side), plus a 1024 × 500 px feature graphic for Google Play.

Suggested set: the home screen search; results as you type ("kidney"); eGFR with a result in µmol/L; SOFA with its organ breakdown; the Info tab with formula and references; the sidebar with favourites and recent calculators.

## If accounts are left out

Feedback works without an account and stores no name, email or identifier, so the only data collected is what people choose to write.

- Apple App Privacy: **User content: Customer support**, for app functionality, **not linked to the user** and not used for tracking. Nothing else.
- Google Data safety: **Other user-generated content**, optional, for app functionality. Nothing else.
- Remove the account sentences from the description and review notes.
