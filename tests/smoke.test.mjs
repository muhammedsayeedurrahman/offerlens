import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const ids = new Set([...html.matchAll(/\\bid=["']([^"']+)["']/g)].map((match) => match[1]));
const scripts = [...html.matchAll(/<script\\b[^>]*>([\\s\\S]*?)<\\/script>/gi)].map((match) => match[1]);
const applicationScript = scripts.join("\\n");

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
    [...applicationScript.matchAll(/\\$\\((['"])([^'"]+)\\1\\)/g)].map((match) => match[2])
  );
  const missing = [...references].filter((id) => !ids.has(id));
  assert.deepEqual(missing, []);
});

test("all three guided demo scenarios are available", () => {
  for (const scenario of ["fee", "clear", "vague"]) {
    assert.match(html, new RegExp(`data-example=["']${scenario}["']`));
  }
});

test("review, email, copy and report actions are present", () => {
  for (const id of ["analyse", "clear", "emailbtn", "copybtn", "printbtn"]) {
    assert.ok(ids.has(id), `missing expected control: ${id}`);
  }
});

test("the interface explains the limits of its review", () => {
  assert.match(html, /not a probability of fraud|not a scam verdict/i);
  assert.match(html, /verify independently/i);
});
