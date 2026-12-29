# OfferLens

**Read the offer. Own the decision.**

OfferLens is a privacy-conscious student offer-review workspace. It helps a student inspect an internship or job message, understand what the offer actually states, notice wording that deserves a second look, prepare recruiter questions and compare saved opportunities.

The current release is a browser-based MVP. It does not require an account, backend, API key or runtime package dependency.

## Product features

### 1. Offer intake
- Enter company, role, recruiter email, company website, source channel and opportunity type.
- Paste a complete offer, recruiter message or job description.
- Import a plain-text `.txt` file (up to 1 MB).
- Start with four guided scenarios: upfront fee, clearer offer, vague details, or bond and penalty.

### 2. Evidence-led review
- Screens for upfront fees, sensitive identity or financial data requests, urgency, deferred role details, broad guarantees, unpaid work, bonds, personal email addresses, early document requests and restricted contact channels.
- Shows the matching wording excerpt, why it deserves attention and a practical next step.
- Keeps a **text risk-priority score** separate from **offer completeness**. Neither score is a probability of fraud.
- Extracts terms including compensation, payment cycle, duration, work arrangement, office location, work hours and days, joining date, manager, agreement, bond and notice terms.
- Lists positive details detected and important terms still missing.

### 3. Decision support
- Generates recruiter questions based on detected signals and missing terms.
- Drafts an editable clarification email.
- Includes a six-item independent verification checklist.
- Saves reviews locally in the current browser.
- Reopens and deletes saved reviews.
- Compares two saved offers side by side.
- Copies a review summary or questions.
- Exports a review as JSON and prints / saves a report as PDF.

### 4. Installable shell
- Responsive desktop and mobile layouts.
- PWA manifest and service worker cache the application shell for repeat visits and offline use after the first successful load.
- No user account or remote database is involved.

## Run locally

### Requirements
- Node.js 20 or newer.
- No runtime npm dependencies.

Start the static development server:

```bash
npm run dev
```

Open http://localhost:4173.

You can also open `index.html` directly, but module loading and service-worker installation work best through localhost or an HTTPS host.

### Run automated checks

```bash
npm test
```

The test suite covers the analysis engine, extracted offer facts, negated fee wording, saved-review storage, app structure and mobile / print styling. GitHub Actions also checks the local web server.

## Project structure

```text
offerlens/
├── index.html
├── styles.css
├── manifest.webmanifest
├── sw.js
├── favicon.svg
├── package.json
├── vercel.json
├── src/
│   ├── engine.js
│   ├── main.js
│   └── storage.js
├── scripts/
│   └── serve.mjs
├── tests/
│   ├── engine.test.mjs
│   ├── smoke.test.mjs
│   └── storage.test.mjs
└── docs/
    ├── ARCHITECTURE.md
    ├── RISK_MODEL.md
    └── USER_GUIDE.md
```

## Deploy

This is a static website; there is no production build step.

- **Vercel:** import this repository, use the `Other` framework preset, leave the build command empty, and set the output directory to the repository root.
- **GitHub Pages:** in repository Settings → Pages, choose the `main` branch and root folder.
- **Embarko:** upload the static app files or follow the platform's current GitHub import workflow. The live project URL is created by the hosting platform after deployment; it is not the GitHub URL.

## Privacy and limitations

The analysis runs in the browser. Pasted offer text is not sent to an OfferLens backend because this prototype has no backend. Saved reviews use the browser's local storage on the device and browser profile where they were created. Clearing browser site data may remove them. The app shell may request Google Fonts for typography when online.

OfferLens uses transparent, rule-based text patterns. It does **not** authenticate companies, verify recruiter identity, check corporate registries, inspect email headers, browse the web, determine legal enforceability, or decide whether an offer is fraudulent. Rules can miss signals or flag innocent wording. The risk score is a weighted review-priority index, not a statistical likelihood.

A flagged phrase is a reason to ask questions and verify independently, not proof of wrongdoing. A low score is not a guarantee of legitimacy. Never share an OTP, password, CVV or banking login. Do not pay a recruiter based only on a message. Find official contact details independently and review written terms before signing.

## Technology

- HTML5, CSS and vanilla JavaScript ES modules
- Node.js built-in HTTP server and test runner
- Browser local storage
- Service worker and web app manifest
- GitHub Actions CI

## Current scope

This is a competition MVP. It has no sign-in, sync across devices, cloud database, live company/recruiter verification API, OCR/PDF extraction, or hosted AI model. Text files are supported for import; for PDFs and DOCX files, copy the relevant text into the review form.
