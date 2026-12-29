# OfferLens

**Read the offer before you say yes.**

OfferLens is a browser-based prototype that helps students review internship and job-offer messages, notice unclear or potentially concerning wording, and prepare specific questions before accepting an opportunity.

It is designed as a lightweight, privacy-conscious first-pass review tool. All analysis happens in the browser; the prototype does not upload the pasted offer to a server.

## What the prototype does

- Reviews pasted internship offers, recruiter messages and job descriptions.
- Flags wording patterns such as upfront fees, pressure tactics, vague responsibilities, missing compensation terms, early requests for sensitive information, broad guarantees, unpaid trials, informal contact channels and restrictive bonds.
- Shows the evidence excerpt that triggered each signal and explains why it may deserve attention.
- Recognises some positive details, such as clear duration, compensation, mentorship and a structured interview step.
- Produces a review-priority indicator, not a fraud probability or authenticity verdict.
- Suggests practical questions to ask the recruiter.
- Drafts an editable clarification email.
- Copies a plain-text review summary and supports printing / saving the report as PDF.
- Includes three sample scenarios: upfront-fee request, clearer offer and vague offer.
- Adapts to mobile and desktop screen sizes.

## Run locally

### Requirements
- Node.js 20 or newer (for the included development server and tests).
- No runtime npm dependencies.

### Start the development server

```bash
npm run dev
```

Open http://localhost:4173.

You can also open `index.html` directly in a modern browser, or use Python:

```bash
python3 -m http.server 8000
```

### Run the checks

```bash
npm test
```

The smoke tests validate the HTML structure, inline JavaScript syntax, UI element references, demo scenarios and key user flows.

## Project structure

```text
offerlens/
├── index.html
├── package.json
├── vercel.json
├── README.md
├── .gitignore
├── docs/
│   └── ARCHITECTURE.md
├── scripts/
│   └── serve.mjs
└── tests/
    └── smoke.test.mjs
```

## Deploy

This is a static website with no build step or backend requirement.

- **Vercel:** import this GitHub repository, choose the `Other` framework preset, leave the build command empty and use the repository root as the output directory. The included `vercel.json` adds basic response headers.
- **GitHub Pages:** open repository Settings → Pages, choose deployment from the `main` branch and the root folder, then save.

## Privacy and limitations

OfferLens performs lightweight, rule-based text screening. It does **not** authenticate an organisation, verify a recruiter, query company registries, inspect email headers, browse the web, or determine whether an opportunity is fraudulent. The indicator is a review-priority score derived from detected wording patterns; it is not a statistical probability.

A flagged phrase is a reason to ask questions and verify independently, not proof of wrongdoing. A low-priority result is not a guarantee of legitimacy. Do not share passwords, OTPs, banking credentials or identity documents based only on a message. Verify contact details through a source you find independently.

## Technology

- HTML5
- CSS
- Vanilla JavaScript
- Node.js built-in modules for the local development server and smoke tests

## Status

Competition prototype / MVP. No account system, database, external verification API or AI model is connected.
