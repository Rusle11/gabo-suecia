// ============================================================
// local-store.js — comments saved only in this browser's
// localStorage (not shared between visitors). Swap the import in
// comments.js for firebase-store.js to share comments instead.
// ============================================================

const STORAGE_KEY = "gabo-suecia:comments";

function getAll() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

export const localStore = {
  async list() {
    return getAll().sort((a, b) => b.createdAt - a.createdAt);
  },
  async add(comment) {
    const comments = getAll();
    comments.push(comment);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(comments));
    return comment;
  },
};
