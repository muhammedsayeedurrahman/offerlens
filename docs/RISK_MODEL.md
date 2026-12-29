# OfferLens text-risk and completeness model

## What the two scores mean

OfferLens displays two independent measurements:

1. **Text risk priority (0–100):** sum of configured weights for warning patterns matched in the supplied text, capped at 100.
2. **Offer completeness (0–100%):** proportion of 12 core offer fields detected or supplied in the intake metadata.

Neither metric is a probability of fraud, an authenticity score, an employer rating or a recommendation to accept or reject an offer.

## Risk bands

- **0–19 — Fewer text signals:** fewer configured warning patterns were matched.
- **20–44 — Needs review:** one or more patterns deserve clarification.
- **45–100 — High review priority:** several or high-weight patterns warrant pausing and verifying.

A high score means review the evidence and verify independently. A low score means only that the configured patterns did not find much in the text.

## Configured patterns

| Pattern | Weight | Purpose |
|---|---:|---|
| Upfront payment to secure the opportunity | 38 | Highlights a request for a registration, onboarding, training or similar fee |
| Sensitive identity or financial information | 34 | Highlights requests for Aadhaar, PAN, passport, bank details, OTPs or passwords |
| Pressure to act immediately | 17 | Highlights urgency and short deadlines |
| Important role details deferred | 19 | Highlights terms that are promised only after registration, payment or selection |
| Broad guaranteed outcome claims | 11 | Highlights guaranteed job, placement, income or selection promises |
| Unpaid work or trial | 13 | Prompts clarification about scope, duration and compensation |
| Bond or penalty | 14 | Prompts a review of the full bond, penalty and exit terms |
| Personal email in recruitment context | 7 | Encourages independent confirmation; it is not proof of misconduct |
| Documents requested before role is explained | 12 | Prompts questions about why documents are needed and how they are handled |
| Communication restricted to an informal channel | 6 | Encourages confirmation through a published company contact |

The weights are heuristic design choices for prioritising review, not empirically calibrated coefficients. Multiple patterns can be triggered by one sentence. A special negative-context check suppresses an upfront-fee match when the message says that no fee is required, but text rules cannot understand every possible form of negation or context.

## Completeness fields

The completeness score checks whether these 12 items appear in the supplied message or intake context:

- Company / organisation
- Role title
- Stipend / salary
- Payment schedule
- Duration
- Work arrangement
- Role responsibilities
- Working hours
- Working days
- Reporting manager / mentor
- Joining / start date
- Written agreement

A missing field is a prompt to ask a question. It is not automatically a warning sign.

## Extracted facts

The engine looks for common natural-language forms of money amounts, duration, mode, work hours, working days, start dates, office location, mentor, responsibilities, agreement, bond and notice terms. Extraction is approximate and should be checked against the source text.

## Known limitations

- Regex rules are language- and wording-dependent.
- The engine currently focuses on English text and common Indian currency notation.
- It does not query company registries or employer websites.
- It cannot establish whether a message is genuine.
- It does not replace legal, financial or career advice.
