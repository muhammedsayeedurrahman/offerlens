# OfferLens architecture

## System overview

OfferLens is a static, modular browser application. The app is split into a semantic HTML shell, responsive stylesheet, client-side analysis engine, UI controller, local review storage and offline application shell.

- `index.html`: application layout and accessible form controls.
- `styles.css`: responsive dark editorial interface and print stylesheet.
- `src/engine.js`: deterministic text analysis and offer-term extraction.
- `src/main.js`: view state, rendering, file import, comparison, export and interactions.
- `src/storage.js`: local saved-review CRUD.
- `sw.js` and `manifest.webmanifest`: cacheable PWA shell.
- `scripts/serve.mjs`: zero-dependency local static server.

## Main review workflow

1. The user enters offer context and pastes the offer text, or imports a plain-text file.
2. `analyseOffer` scans the text against a set of named patterns.
3. Each matched pattern returns a severity, weight, explanation, evidence excerpt, suggested recruiter question and next action.
4. The engine extracts facts such as compensation, payment schedule, duration, work mode, location, working hours/days, joining date, mentor, written agreement, bond and notice terms.
5. It separately calculates a weighted text-risk priority and a completeness score based on whether core terms were found.
6. The UI presents evidence, positive details, missing details, recruiter questions and a manual verification checklist.
7. The user may save the review locally, reopen or delete it, compare it with another saved review, draft a recruiter email, copy the summary, export JSON or print a PDF.

## Local data model

A saved review contains an ID, creation time, intake metadata, original text, analysis output and manual checklist values. It is stored in the browser's `localStorage` under a versioned key. No server-side storage is used.

## Offline behaviour

The service worker caches the application shell on the first successful visit. It serves cached same-origin assets when available. Third-party fonts are not part of the offline cache. Service workers require localhost or HTTPS.

## Security and trust boundaries

- Dynamic text inserted into HTML is escaped by the UI renderer.
- The review text is not sent to a network endpoint.
- There are no authentication tokens, secrets or API keys in the repository.
- The local development server serves files from the project root and rejects path traversal.
- The PWA cache is a cache of app assets, not user offer data.

## Deployment

The project is static and can be deployed from the repository root. Vercel or GitHub Pages can serve it without a build command. The Node server is for local preview and smoke checking.

## Explicit non-goals

The prototype does not authenticate an employer, validate email-domain ownership, check company registrations, browse job portals, parse PDF/DOCX attachments, provide legal advice, or calculate a statistical fraud probability.
