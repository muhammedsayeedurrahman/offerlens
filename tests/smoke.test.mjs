import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const ids = new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]));
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((match) => match[1]);
const applicationScript = scripts.join("\n");

test("page includes responsive metadata and the OfferLens title", () => {
  assert.match(html, /<html lang=["']en["']/i);
  assert.match(html, /name=["']viewport["']/i);
  assert.match(html, /<title>OfferLens/i);
});

test("inline application JavaScript parses without syntax errors", () => {
  assert.ok(applicationScript.trim().length > 0, "expected an inline application script");
  assert.doesNotThrow(() => new vm.Script(applicationScript, { filename: "index.html" }));
});

test("all JavaScript references to UI IDs exist in the document", () => {
  const references = new Set(
    [...applicationScript.matchAll(/\$\((['"])([^'"]+)\1\)/g)].map((match) => match[2])
  );
  assert.deepEqual([...references].filter((id) => !ids.has(id)), []);
});

test("all three guided demo scenarios are available", () => {
  for (const scenario of ["fee", "clear", "vague"]) {
    assert.match(html, new RegExp("data-example=[\\"']" + scenario + "[\\"']"));
  }
});

test("review, email, copy and report actions are present", () => {
  for (const id of ["analyse", "clear", "emailBtn", "copyBtn", "printBtn"]) {
    assert.ok(ids.has(id), "missing expected control: " + id);
  }
});

test("the interface explains the limits of its review", () => {
  assert.match(html, /not a probability of fraud|not a scam verdict/i);
  assert.match(html, /verify independently/i);
});

const rulesStart = applicationScript.indexOf("const rules=[");
const rulesEnd = applicationScript.indexOf("function matchingExcerpt", rulesStart);
const excerptStart = rulesEnd;
const excerptEnd = applicationScript.indexOf("function showReview", excerptStart);
assert.ok(rulesStart >= 0 && rulesEnd > rulesStart && excerptEnd > excerptStart, "could not locate review engine");
const engineSource = applicationScript.slice(rulesStart, excerptEnd);
const engine = { result: null };
vm.runInNewContext(engineSource + "\nresult = { analyze, examples };", engine);

test("upfront-fee scenario is escalated and explains the evidence", () => {
  const sample = "Pay a refundable onboarding fee of ₹1,499 by tonight to confirm your internship. Stipend details will be shared after registration.";
  const result = engine.result.analyze(sample);
  assert.equal(result.band, "high");
  assert.ok(result.risks.some((risk) => risk.id === "upfront"));
  assert.ok(result.risks.some((risk) => risk.id === "rush"));
  assert.ok(result.risks.every((risk) => risk.question && risk.why && risk.excerpt));
});

test("clearer offer language is not automatically treated as suspicious", () => {
  const sample = "The Data Analyst Intern role runs for 12 weeks. The stipend is ₹12,000 per month. You will report to your mentor. There is no application fee. Please attend a 30-minute interview.";
  const result = engine.result.analyze(sample);
  assert.equal(result.band, "low");
  assert.equal(result.risks.length, 0);
  assert.ok(result.positive.some((item) => item.id === "positive_terms"));
  assert.ok(result.positive.some((item) => item.id === "positive_interview"));
});

test("sensitive-data and vague-opportunity signals are identified", () => {
  const sample = "This exciting opportunity has great rewards. Share your government ID today. Details about the work and stipend will be shared after selection.";
  const result = engine.result.analyze(sample);
  assert.ok(result.risks.some((risk) => risk.id === "docs"));
  assert.ok(result.risks.some((risk) => risk.id === "vague"));
  assert.ok(result.risks.some((risk) => risk.id === "missing_role" || risk.id === "missing_stipend"));
});
