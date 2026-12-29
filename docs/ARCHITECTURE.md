# OfferLens architecture

## Runtime
OfferLens is a static, browser-only application. The UI, styles, sample offers and rule-based review logic are contained in `index.html`. There is no API server, user account, database or persistent storage.

## Review flow
1. The user pastes an offer and optional company, role and source details.
2. The client-side rule engine scans the supplied text for configured patterns.
3. Matching rules produce a finding with a severity, explanation and nearby evidence excerpt.
4. Positive details may also be noted, but they do not cancel risk signals.
5. The tool calculates a bounded review-priority indicator from the configured rule weights.
6. The UI presents questions the user can send to the recruiter.
7. The user can generate an editable clarification email, copy the summary or print the report.

## Signal categories
- Upfront fees and deposits
- Urgency and pressure tactics
- Unclear responsibilities
- Missing stipend or compensation details
- Requests for sensitive personal or financial information
- Broad guarantees
- Vague promotional claims
- Unpaid trials or work samples
- Informal communication channels
- Employment bonds and restrictive terms
- Positive indicators for stated terms and structured selection steps

## Trust and safety
The indicator is a review-priority score, not a probability of fraud. Text patterns can produce false positives and false negatives. OfferLens does not establish the identity of a recruiter or the legitimacy of an organisation. Users should verify independently before sharing sensitive information or making payments.

## Deployment
Because the project is static, it can be served from any static host. The Node development server is only for local preview; Vercel or GitHub Pages can host the root directory without a build command.
