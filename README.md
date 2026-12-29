# OfferLens

**Read the offer before you say yes.**

OfferLens is a browser-based screening aid that helps students review internship and job-offer messages, spot potentially concerning wording, and prepare useful clarification questions before accepting an opportunity.

## Features

- Flags wording such as upfront fees, artificial urgency, vague responsibilities, missing compensation terms, early requests for sensitive information, broad guarantees, unpaid trials, informal contact channels, and restrictive bonds.
- Shows the exact excerpt that triggered each signal.
- Produces a review-priority indicator and questions to ask the recruiter.
- Drafts a professional clarification email.
- Copies a text summary and supports printing or saving a report as PDF.
- Includes three sample scenarios to make the workflow easy to test.
- Responsive layout for desktop and mobile.
- Analyses pasted text locally in the browser; it does not send that text to a backend.

## Run locally

No build step or dependencies are required. Clone this repository and open `index.html` in a modern browser.

For local development, run `python -m http.server 8000` and open http://localhost:8000.

## Important limitations

OfferLens performs a lightweight, rule-based text review. It does **not** authenticate companies, verify recruiter identities, browse external registries, or determine whether an opportunity is fraudulent. A flagged phrase is a reason to ask questions and verify independently, not proof of wrongdoing. A low-priority result is not a guarantee of legitimacy.

## Tech

- HTML
- CSS
- Vanilla JavaScript
