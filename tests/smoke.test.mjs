import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const app = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");
const manifest = await readFile(new URL("../manifest.webmanifest", import.meta.url), "utf8");
const serviceWorker = await readFile(new URL("../sw.js", import.meta.url), "utf8");
const htmlIds = new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]));
const referencedIds = new Set([...app.matchAll(/\$\(["']([^"']+)["']\)/g)].map(match => match[1]));

test("the app shell loads the modular stylesheet and application entry point", () => {
  assert.match(html, /href=["']\.\/styles\.css["']/);
  assert.match(html, /type=["']module["'] src=["']\.\/src\/main\.js["']/);
  assert.match(html, /<title>OfferLens/i);
});

test("all direct app DOM references resolve to an HTML element", () => {
  assert.deepEqual([...referencedIds].filter(id => !htmlIds.has(id)), []);
});

test("the workspace, saved reviews and comparison views are present", () => {
  for (const id of ["workspace-view", "saved-view", "compare-view", "saved-grid", "compare-result"]) {
    assert.ok(htmlIds.has(id), "missing feature view or element: " + id);
  }
});

test("the app exposes evidence, checklist, question and export controls", () => {
  for (const id of ["risk-list", "facts-grid", "verification-checklist", "question-list", "export-json", "print-report", "draft-email"]) {
    assert.ok(htmlIds.has(id), "missing working feature control: " + id);
  }
});

test("styles include responsive layouts and print output support", () => {
  assert.match(css, /@media\(max-width:620px\)/);
  assert.match(css, /@media print/);
});

test("the app includes an installable manifest and offline shell cache", () => {
  const data = JSON.parse(manifest);
  assert.equal(data.name.startsWith("OfferLens"), true);
  assert.match(html, /rel=["']manifest["']/);
  assert.match(html, /rel=["']icon["']/);
  assert.match(serviceWorker, /addAll\(APP_SHELL\)/);
  assert.match(serviceWorker, /caches\.match/);
});
