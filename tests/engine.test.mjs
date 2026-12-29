import test from "node:test";
import assert from "node:assert/strict";
import { analyseOffer, extractFacts } from "../src/engine.js";

const clearOffer = "The internship runs for 12 weeks. The stipend is ₹12,000 per month, paid monthly. You will work on SQL reporting and dashboard QA. Your mentor is the Analytics Lead. The role is remote. There is no application or onboarding fee. A formal internship agreement will be provided after the interview.";

test("upfront payment and urgent deadline are highlighted with evidence", () => {
  const result = analyseOffer("Data Analyst Intern", { company: "Sample Labs", role: "Intern" });
  assert.equal(result.risks.length, 0);
  const risky = analyseOffer("Pay a refundable onboarding fee of ₹1,499 by tonight to secure your internship.");
  assert.ok(risky.risks.some(item => item.id === "upfront_fee"));
  assert.ok(risky.risks.some(item => item.id === "urgency"));
  assert.equal(risky.riskBand, "high");
  assert.ok(risky.risks.every(item => item.evidence && item.question && item.action));
});

test("explicitly stated no-fee terms are not flagged as an upfront payment", () => {
  const result = analyseOffer("There is no application or onboarding fee. The internship is remote.");
  assert.equal(result.risks.some(item => item.id === "upfront_fee"), false);
  assert.ok(result.positives.some(item => item.id === "no_fee"));
});

test("sensitive identity and financial data requests are flagged", () => {
  const result = analyseOffer("Please send your Aadhaar, PAN card and bank account number before we share the offer letter.");
  assert.ok(result.risks.some(item => item.id === "sensitive_data"));
  assert.ok(result.risks.some(item => item.id === "document_before_offer"));
});

test("bond and penalty clauses are identified", () => {
  const result = analyseOffer("The training bond period is 24 months and an early exit penalty may apply.");
  assert.ok(result.risks.some(item => item.id === "bond"));
});

test("offer facts are extracted from natural-language text", () => {
  const facts = extractFacts("The salary is ₹22,000 per month. The internship lasts 12 weeks. This is a hybrid role with 8 hours per day. Joining date is 15 January 2027. Your mentor will be the Analytics Lead. A formal agreement will be issued.", {
    company: "Example Co", role: "Data Analyst Intern"
  });
  assert.equal(facts.company, "Example Co");
  assert.equal(facts.compensation, "₹22,000 per month");
  assert.equal(facts.duration, "12 weeks");
  assert.equal(facts.workMode, "Hybrid");
  assert.equal(facts.workingHours, "8 hours per day");
  assert.equal(facts.paymentSchedule, "monthly");
  assert.equal(facts.startDate, "15 January 2027");
  assert.equal(facts.mentor, "Mentioned");
});

test("risk priority and offer completeness are separate measurements", () => {
  const detailed = analyseOffer(clearOffer, { company: "Cedar Analytics", role: "Data Analyst Intern" });
  const minimal = analyseOffer("You are selected. Please confirm immediately.", { company: "Unknown Co", role: "Intern" });
  assert.equal(detailed.riskScore, 0);
  assert.ok(detailed.completeness > minimal.completeness);
  assert.ok(minimal.risks.some(item => item.id === "urgency"));
});

test("clarifying questions are deduplicated and include missing key terms", () => {
  const result = analyseOffer("We are pleased to offer you a position. More details will be shared after registration.", {
    company: "A Company", role: "Intern"
  });
  assert.ok(result.suggestedQuestions.length > 0);
  assert.equal(new Set(result.suggestedQuestions).size, result.suggestedQuestions.length);
  assert.ok(result.missingFields.some(item => item.key === "compensation"));
});
