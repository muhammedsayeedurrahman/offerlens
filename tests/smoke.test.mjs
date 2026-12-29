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
  assert.ok(applicationScript.trim().length > 0);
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
    assert.ok(html.includes('data-example="' + scenario + '"'));
  }
});

test("review, email, copy and report actions are present", () => {
  for (const id of ["analyse", "clear", "emailbtn", "printbtn", "copybtn"]) {
    assert.ok(ids.has(id), "missing expected control: " + id);
  }
});

test("the interface explains that text screening is not verification", () => {
  assert.match(html, /not a probability of fraud|not a scam verdict/i);
  assert.match(html, /verify independently/i);
});

const rulesStart = applicationScript.indexOf("const rules=[");
const rulesEnd = applicationScript.indexOf("function excerpt", rulesStart);
const engineEnd = applicationScript.indexOf("function toast", rulesEnd);
assert.ok(rulesStart >= 0 && rulesEnd > rulesStart && engineEnd > rulesEnd, "could not locate review engine");
const engineSource = applicationScript.slice(rulesStart, engineEnd);
const engine = { result: null };
vm.runInNewContext(engineSource + "\nresult = { analyse };", engine);

test("upfront-fee language is escalated with evidence and questions", () => {
  const sample = "Pay a refundable onboarding fee of ₹1,499 by tonight to confirm your internship. Stipend details will be shared after registration.";
  const result = engine.result.analyse(sample);
  assert.equal(result.band, "high");
  assert.ok(result.found.some((risk) => risk.name === "Upfront payment requested"));
  assert.ok(result.found.some((risk) => risk.name === "Pressure or unusually short deadline"));
  assert.ok(result.found.every((risk) => risk.q && risk.why && risk.excerpt));
});

test("an explicit no-fee statement is not misclassified as an upfront payment", () => {
  const sample = "The Data Analyst Intern role runs for 12 weeks. The stipend is ₹12,000 per month. There is no application or onboarding fee. Please attend an interview.";
  const result = engine.result.analyse(sample);
  assert.equal(result.band, "low");
  assert.equal(result.found.some((risk) => risk.name === "Upfront payment requested"), false);
});

test("sensitive-data and vague-opportunity wording is identified", () => {
  const sample = "This exciting opportunity has great rewards. Share your government ID today. Details about the work, duration and stipend will be shared after selection.";
  const result = engine.result.analyse(sample);
  assert.ok(result.found.some((risk) => risk.name === "Sensitive personal information requested early"));
  assert.ok(result.found.some((risk) => risk.name === "Vague opportunity details"));
  assert.ok(result.found.some((risk) => risk.name === "Pressure or unusually short deadline"));
});
