const riskRules = [
  {
    id: "upfront_fee", title: "Payment requested to secure the opportunity", category: "Money",
    severity: "critical", weight: 38,
    pattern: /\b(refundable|non.?refundable|registration|application|onboarding|training|processing|security)\s+(fee|charge|deposit)\b|\b(pay|transfer|deposit|submit)\s+(?:an?\s+)?(?:amount|fee|deposit|payment)\b|\bfee\s+of\s*(?:₹|rs\.?|inr)?\s*[\d,]+/i,
    explanation: "A request to pay to obtain or secure a job or internship needs independent verification. Do not pay because a message creates urgency.",
    question: "Is any payment required at any stage? Please share the written policy and confirm it through the organisation’s independently located official contact details.",
    action: "Pause before sending money. Verify the opportunity through contact details you find independently, not only the details in the message."
  },
  {
    id: "sensitive_data", title: "Sensitive identity or financial information requested", category: "Personal data",
    severity: "critical", weight: 34,
    pattern: /\b(aadhaar|pan card|passport|government[- ]issued id|bank account|account number|debit card|credit card|cvv|otp|one[- ]time password|password)\b/i,
    explanation: "Identity, banking and authentication details can be misused. A recruiter should explain why any sensitive document is needed and provide a verified, secure channel.",
    question: "Why is this information needed at this stage, what exact data is required, and what secure official channel should be used?",
    action: "Never share an OTP, password, CVV or banking login. Confirm document requests directly with the organisation."
  },
  {
    id: "urgency", title: "Pressure to act immediately", category: "Pressure",
    severity: "high", weight: 17,
    pattern: /\b(today|immediately|right now|within\s+\d+\s+hours?|by tonight|urgent|last chance|limited slots?|reply\s+yes\s+now|act fast)\b/i,
    explanation: "Artificial urgency can reduce the time available to verify an employer and review written terms. A genuine opportunity should allow reasonable time for questions.",
    question: "Could you send the complete written offer and allow me reasonable time to review it before I confirm?",
    action: "Do not let a countdown replace normal verification. Ask for a written offer and time to review it."
  },
  {
    id: "vague_terms", title: "Important role details are deferred or unclear", category: "Offer clarity",
    severity: "high", weight: 19,
    pattern: /\b(more|full|complete|detailed)\s+(details|responsibilities|job description|terms)\b.{0,85}\b(after|once|upon|later|after selection|after payment|after registration)\b|\b(details|responsibilities|stipend|salary)\s+(will be|to be)\s+(shared|discussed|revealed)\s+(after|later|once)\b/i,
    explanation: "The actual duties, compensation or terms should be understood before you accept, pay, or share sensitive documents.",
    question: "Could you share the complete job description, deliverables, reporting manager, working hours and written terms before I proceed?",
    action: "Request a role description and a written offer before accepting."
  },
  {
    id: "guarantee", title: "Broad or guaranteed outcome claim", category: "Claims",
    severity: "medium", weight: 11,
    pattern: /\b(guaranteed|assured)\s+(job|placement|offer|income|salary|selection)|\b100\s*%\s+(placement|job|selection)|\bjob\s+guarantee\b/i,
    explanation: "Promises about guaranteed placement, employment or income should be backed by precise written conditions. Marketing language is not a contractual commitment.",
    question: "What exactly is guaranteed, what conditions apply, and where are those terms documented in writing?",
    action: "Ask for the guarantee conditions in the written agreement."
  },
  {
    id: "unpaid_work", title: "Unpaid productive work or trial mentioned", category: "Work terms",
    severity: "medium", weight: 13,
    pattern: /\b(unpaid|without pay|free trial|unpaid trial|probation without pay|work for free)\b/i,
    explanation: "Clarify whether this refers to a short assessment or ongoing productive work, and agree on scope, duration and compensation before starting.",
    question: "Is this a limited assessment task or productive work? What is its scope, duration and compensation?",
    action: "Get the task scope, deadline and compensation status in writing."
  },
  {
    id: "bond", title: "Bond, penalty or restrictive commitment", category: "Contract terms",
    severity: "medium", weight: 14,
    pattern: /\b(employment bond|service bond|training bond|bond period|penalty clause|liquidated damages|early exit penalty|exit penalty)\b/i,
    explanation: "A bond or penalty may create a significant obligation. Review the full agreement, amount, duration, repayment conditions and exit terms before signing.",
    question: "Could you share the complete bond or service agreement, including duration, penalty amount, repayment conditions and exit clauses?",
    action: "Do not rely on a verbal explanation. Review the complete agreement before signing."
  },
  {
    id: "personal_email", title: "Recruitment appears to use a personal email address", category: "Identity",
    severity: "low", weight: 7,
    pattern: /\b[a-z0-9._%+-]+@(gmail|yahoo|outlook|hotmail)\.(com|in|co\.in)\b/i,
    explanation: "A personal email address does not prove misconduct, but it is harder to connect to an organisation. Confirm the sender using contact information from the company's own website.",
    question: "Could you confirm this opportunity from your official company email address or through the HR contact listed on the organisation’s website?",
    action: "Find the company website yourself and contact the published HR address."
  },
  {
    id: "document_before_offer", title: "Documents requested before the role is explained", category: "Personal data",
    severity: "medium", weight: 12,
    pattern: /\b(send|share|upload|submit)\s+(your\s+)?(documents|certificates|marksheets|id proof|identity proof|aadhaar|pan card|passport|bank details|bank account)\b/i,
    explanation: "Some document checks are normal later in recruitment, but a broad request before the employer, role and purpose are clear deserves clarification.",
    question: "Which exact document is required, why is it needed at this stage, and how will it be securely handled?",
    action: "Share only the minimum necessary documents after independently confirming the employer and process."
  },
  {
    id: "unusual_contact", title: "Communication restricted to an informal channel", category: "Identity",
    severity: "low", weight: 6,
    pattern: /\b(whatsapp only|telegram only|message me only|no emails?|do not call the office|don't contact hr)\b/i,
    explanation: "An informal channel can be convenient, but refusing any independently verifiable company contact makes it harder to confirm the sender.",
    question: "Is there an official company email address or published HR contact where I can confirm the opportunity?",
    action: "Cross-check the sender using an official contact route found independently."
  }
];

function excerptAround(text, match) {
  const start = Math.max(0, match.index - 48);
  const end = Math.min(text.length, match.index + match[0].length + 65);
  const excerpt = text.slice(start, end).replace(/\s+/g, " ").trim();
  return (start > 0 ? "…" : "") + "“" + excerpt + "”" + (end < text.length ? "…" : "");
}

function isNegatedFee(text, matchIndex) {
  const before = text.slice(Math.max(0, matchIndex - 95), matchIndex);
  return /\b(no|without|zero|not required|not charge(?:d)?)\b(?:[^.!?;]{0,85})$/i.test(before);
}

function findAmount(text) {
  const labeled = text.match(/(?:stipend|salary|compensation|pay)\s*(?:is|of|:)?\s*((?:₹|INR|Rs\.?)\s*[\d,]+(?:\.\d+)?(?:\s*(?:per month|\/month|monthly|per annum|\/year|annually))?)/i);
  const fallback = text.match(/((?:₹|INR|Rs\.?)\s*[\d,]+(?:\.\d+)?(?:\s*(?:per month|\/month|monthly|per annum|\/year|annually))?)/i);
  const raw = (labeled && labeled[1]) || (fallback && fallback[1]);
  if (!raw) return null;
  const digits = raw.match(/[\d,]+(?:\.\d+)?/);
  return { amount: digits ? Number(digits[0].replace(/,/g, "")) : null, raw: raw.replace(/\s+/g, " ").trim() };
}

function extractFacts(text, meta = {}) {
  const amount = findAmount(text);
  const durationMatch = text.match(/\b(\d+(?:\.\d+)?)\s*(weeks?|months?|years?)\b/i);
  const hoursMatch = text.match(/\b(\d+(?:\.\d+)?)\s*(hours?|hrs?)\s*(?:per|a|\/)\s*(day|week)\b/i);
  const daysMatch = text.match(/\b(5|five|6|six)\s+days?\s+per\s+week\b/i) || text.match(/\b(monday\s+to\s+friday|monday\s+through\s+friday)\b/i);
  const paymentMatch = text.match(/\b(?:paid|payment|stipend|salary)\s+(?:is\s+|will be\s+|on\s+)?(monthly|weekly|fortnightly|biweekly|quarterly|annually|yearly|per month|per week)\b/i);
  const inferredPaymentSchedule = paymentMatch
    ? paymentMatch[1]
    : amount && /\b(per month|\/month|monthly)\b/i.test(amount.raw)
      ? "monthly"
      : amount && /\b(per annum|\/year|annually|yearly)\b/i.test(amount.raw)
        ? "annually"
        : "Not stated";
  const mode = /\b(remote|work from home|wfh|work from anywhere)\b/i.test(text)
    ? "Remote"
    : /\bhybrid\b/i.test(text)
      ? "Hybrid"
      : /\b(on[- ]?site|work from office|office[- ]based|in[- ]office)\b/i.test(text)
        ? "On-site"
        : "Not stated";
  const startMatch = text.match(/\b(?:joining|start|commencement)\s+(?:date\s+)?(?:is\s+|will be\s+|:?\s+)?((?:\d{1,2}[/-]\d{1,2}[/-]\d{2,4})|(?:\d{1,2}\s+(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s+\d{4})?)|(?:\d{4}-\d{2}-\d{2}))/i);
  const mentor = /\b(mentor|supervisor|reporting manager|reports to|team lead)\b/i.test(text);
  const responsibilities = /\b(responsibilities|deliverables|you will work(?: on| with)?|your role is to|job description|tasks include|you will be responsible|your duties include)\b/i.test(text);
  const agreement = /\b(offer letter|employment agreement|internship agreement|written contract|formal agreement)\b/i.test(text);
  const feeDenied = /\b(no|without|zero)\s+(?:any\s+)?(?:application|registration|onboarding|training|processing|security)?\s*(?:or\s+(?:application|registration|onboarding|training|processing|security)\s+)?fee\b/i.test(text);
  const hasInterview = /\b(interview|technical round|assessment round|selection process)\b/i.test(text);
  const locationMatch = text.match(/\b(?:at|in|based in|located in)\s+(?:our\s+)?([A-Z][A-Za-z]+(?:[ ,][A-Z][A-Za-z]+){0,2})\s+(?:office|location|site)\b/);
  const bondDuration = text.match(/\b(?:bond|service agreement|training bond)[^.]{0,70}?\b(?:period|duration|of)\s*(?:is|:)?\s*(\d+\s*(?:months?|years?))/i);
  const bondPenalty = text.match(/\b(?:exit penalty|penalty|liquidated damages)\s*(?:of|is|:)?\s*((?:₹|INR|Rs\.?)\s*[\d,]+(?:\.\d+)?)/i);
  const notice = text.match(/\bnotice period\s*(?:of|is|:)?\s*(\d+\s*(?:days?|weeks?|months?))/i);

  return {
    company: meta.company || "",
    role: meta.role || "",
    source: meta.source || "",
    recruiterEmail: meta.recruiterEmail || (text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || ""),
    companyWebsite: meta.companyWebsite || "",
    compensation: amount ? amount.raw : (/\b(unpaid|volunteer|no stipend)\b/i.test(text) ? "Unpaid / no stipend stated" : "Not stated"),
    paymentSchedule: inferredPaymentSchedule,
    duration: durationMatch ? durationMatch[1] + " " + durationMatch[2] : "Not stated",
    workMode: mode,
    officeLocation: locationMatch ? locationMatch[1] : "Not stated",
    workingHours: hoursMatch ? hoursMatch[1] + " " + hoursMatch[2] + " per " + hoursMatch[3] : "Not stated",
    workingDays: daysMatch ? (daysMatch[1] ? daysMatch[1].replace(/^five$/i, "5").replace(/^six$/i, "6") + " days per week" : "Monday to Friday") : "Not stated",
    startDate: startMatch ? startMatch[1] : "Not stated",
    mentor: mentor ? "Mentioned" : "Not stated",
    responsibilities: responsibilities ? "Described" : "Not stated",
    writtenAgreement: agreement ? "Mentioned" : "Not stated",
    interview: hasInterview ? "Mentioned" : "Not stated",
    bondTerms: bondDuration || bondPenalty ? [
      bondDuration ? "Bond: " + bondDuration[1] : "",
      bondPenalty ? "Penalty: " + bondPenalty[1] : ""
    ].filter(Boolean).join(" · ") : "Not stated",
    noticePeriod: notice ? notice[1] : "Not stated",
    explicitlyNoFee: feeDenied
  };
}

function analyseOffer(rawText, meta = {}) {
  const text = String(rawText || "").trim();
  const facts = extractFacts(text, meta);
  const risks = [];

  for (const rule of riskRules) {
    const match = text.match(rule.pattern);
    if (!match) continue;
    if (rule.id === "upfront_fee" && isNegatedFee(text, match.index)) continue;
    risks.push({
      id: rule.id,
      title: rule.title,
      category: rule.category,
      severity: rule.severity,
      weight: rule.weight,
      explanation: rule.explanation,
      question: rule.question,
      action: rule.action,
      evidence: excerptAround(text, match)
    });
  }

  const missingFields = [
    ["company", "Company / organisation", facts.company],
    ["role", "Role title", facts.role],
    ["compensation", "Stipend / salary", facts.compensation !== "Not stated" ? facts.compensation : ""],
    ["paymentSchedule", "Payment schedule", facts.paymentSchedule !== "Not stated" ? facts.paymentSchedule : ""],
    ["duration", "Duration", facts.duration !== "Not stated" ? facts.duration : ""],
    ["workMode", "Work arrangement", facts.workMode !== "Not stated" ? facts.workMode : ""],
    ["responsibilities", "Role responsibilities", facts.responsibilities !== "Not stated" ? facts.responsibilities : ""],
    ["workingHours", "Working hours", facts.workingHours !== "Not stated" ? facts.workingHours : ""],
    ["workingDays", "Working days", facts.workingDays !== "Not stated" ? facts.workingDays : ""],
    ["mentor", "Reporting manager / mentor", facts.mentor !== "Not stated" ? facts.mentor : ""],
    ["startDate", "Joining / start date", facts.startDate !== "Not stated" ? facts.startDate : ""],
    ["writtenAgreement", "Written agreement", facts.writtenAgreement !== "Not stated" ? facts.writtenAgreement : ""]
  ].filter(([, , value]) => !String(value || "").trim());

  const completeness = Math.round(((12 - missingFields.length) / 12) * 100);
  const riskScore = Math.min(100, risks.reduce((sum, item) => sum + item.weight, 0));
  const riskBand = riskScore >= 45 ? "high" : riskScore >= 20 ? "review" : "lower";

  const positives = [];
  if (facts.compensation !== "Not stated" && facts.compensation !== "Unpaid / no stipend stated") positives.push({ id: "compensation", title: "Compensation is stated", detail: facts.compensation });
  if (facts.duration !== "Not stated") positives.push({ id: "duration", title: "A duration is stated", detail: facts.duration });
  if (facts.workMode !== "Not stated") positives.push({ id: "work_mode", title: "Work arrangement is stated", detail: facts.workMode });
  if (facts.mentor === "Mentioned") positives.push({ id: "mentor", title: "A mentor or reporting contact is mentioned", detail: "A person or role is referenced in the message." });
  if (facts.interview === "Mentioned") positives.push({ id: "interview", title: "A selection step is described", detail: "An interview or assessment is mentioned." });
  if (facts.writtenAgreement === "Mentioned") positives.push({ id: "agreement", title: "Written terms are referenced", detail: "The message mentions a formal agreement or offer letter." });
  if (facts.explicitlyNoFee) positives.push({ id: "no_fee", title: "The message explicitly says no fee is required", detail: "Still verify any payment request through official channels." });

  const suggestedQuestions = risks.map(item => item.question);
  if (missingFields.some(([key]) => key === "compensation")) suggestedQuestions.push("Could you confirm whether the role is paid, the exact stipend or salary, and the payment schedule?");
  if (missingFields.some(([key]) => key === "paymentSchedule")) suggestedQuestions.push("When is compensation paid, and what is the payment cycle?");
  if (missingFields.some(([key]) => key === "duration")) suggestedQuestions.push("What is the expected start date and total duration of the internship or role?");
  if (missingFields.some(([key]) => key === "workMode")) suggestedQuestions.push("Is this role remote, hybrid or on-site, and where would the work take place?");
  if (missingFields.some(([key]) => key === "responsibilities")) suggestedQuestions.push("Could you share the role description, expected deliverables and day-to-day responsibilities?");
  if (missingFields.some(([key]) => key === "workingHours" || key === "workingDays")) suggestedQuestions.push("What are the expected working days and hours each week?");
  if (missingFields.some(([key]) => key === "mentor")) suggestedQuestions.push("Who would be my reporting manager or mentor?");
  if (missingFields.some(([key]) => key === "startDate")) suggestedQuestions.push("What is the confirmed joining or start date?");
  if (missingFields.some(([key]) => key === "writtenAgreement")) suggestedQuestions.push("Will I receive a written offer or internship agreement before joining?");
  const uniqueQuestions = [...new Set(suggestedQuestions)].slice(0, 10);

  return {
    facts,
    risks,
    positives,
    missingFields: missingFields.map(([key, label]) => ({ key, label })),
    completeness,
    riskScore,
    riskBand,
    suggestedQuestions: uniqueQuestions,
    analysedAt: new Date().toISOString(),
    disclaimer: "This is a text-based screening aid, not a probability of fraud or a company authenticity check. Confirm the organisation and terms independently."
  };
}

export { analyseOffer, extractFacts, riskRules };
