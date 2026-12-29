const STORAGE_KEY = "offerlens.reviews.v1";

function readAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 40)));
    return true;
  } catch {
    return false;
  }
}

function listReviews() {
  return readAll().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function saveReview(review) {
  const items = readAll();
  const index = items.findIndex(item => item.id === review.id);
  if (index >= 0) items[index] = review;
  else items.unshift(review);
  return writeAll(items);
}

function deleteReview(id) {
  return writeAll(readAll().filter(item => item.id !== id));
}

function findReview(id) {
  return readAll().find(item => item.id === id) || null;
}

export { listReviews, saveReview, deleteReview, findReview };
