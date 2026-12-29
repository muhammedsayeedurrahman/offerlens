import test from "node:test";
import assert from "node:assert/strict";

const store = new Map();
globalThis.localStorage = {
  getItem(key) { return store.has(key) ? store.get(key) : null; },
  setItem(key, value) { store.set(key, String(value)); },
  removeItem(key) { store.delete(key); }
};

const { listReviews, saveReview, deleteReview, findReview } = await import("../src/storage.js");

test("review library saves and retrieves a review in browser storage", () => {
  const review = { id: "review-a", createdAt: "2026-12-01T10:00:00.000Z", meta: { company: "Example" } };
  assert.equal(saveReview(review), true);
  assert.equal(findReview("review-a").meta.company, "Example");
  assert.equal(listReviews().length, 1);
});

test("saving an existing review updates it instead of duplicating it", () => {
  saveReview({ id: "review-a", createdAt: "2026-12-01T10:00:00.000Z", meta: { company: "Updated" } });
  assert.equal(listReviews().length, 1);
  assert.equal(findReview("review-a").meta.company, "Updated");
});

test("saved review can be deleted", () => {
  assert.equal(deleteReview("review-a"), true);
  assert.equal(findReview("review-a"), null);
  assert.equal(listReviews().length, 0);
});
