// ============================================================
// comments.js — the guestbook.
//
// Comments are read/written through a small "store" with two
// methods: list() and add(comment) — see firebase-store.js and
// local-store.js. Loaded as a module (index.html uses
// <script type="module">) so it can import one.
// ============================================================

import { firebaseStore as store } from "./firebase-store.js";
// import { localStore as store } from "./local-store.js";

const RELATIVE_UNITS = [
  { limit: 60, divisor: 1, unit: "second" },
  { limit: 3600, divisor: 60, unit: "minute" },
  { limit: 86400, divisor: 3600, unit: "hour" },
  { limit: 2592000, divisor: 86400, unit: "day" },
  { limit: Infinity, divisor: 2592000, unit: "month" },
];

function formatRelativeTime(timestamp) {
  const seconds = Math.max(0, (Date.now() - timestamp) / 1000);
  if (seconds < 10) return "justo ahora";

  const { divisor, unit } = RELATIVE_UNITS.find((u) => seconds < u.limit);
  const value = Math.floor(seconds / divisor);
  const formatter = new Intl.RelativeTimeFormat("es", { numeric: "auto" });
  return formatter.format(-value, unit);
}

function renderComment(comment) {
  const item = document.createElement("li");
  item.className = "comment-card";

  const meta = document.createElement("div");
  meta.className = "comment-card__meta";

  const name = document.createElement("span");
  name.className = "comment-card__name";
  name.textContent = comment.name;

  const time = document.createElement("time");
  time.className = "comment-card__time";
  time.dateTime = new Date(comment.createdAt).toISOString();
  time.textContent = formatRelativeTime(comment.createdAt);

  meta.append(name, time);

  const message = document.createElement("p");
  message.className = "comment-card__message";
  message.textContent = comment.message;

  item.append(meta, message);
  return item;
}

async function renderCommentList(listEl, emptyEl) {
  const comments = await store.list();
  listEl.replaceChildren(...comments.map(renderComment));
  emptyEl.hidden = comments.length > 0;
}

function initComments() {
  const form = document.getElementById("comment-form");
  const listEl = document.getElementById("comment-list");
  const emptyEl = document.getElementById("comment-empty");
  const errorEl = document.getElementById("comment-error");
  if (!form || !listEl || !emptyEl) return;

  renderCommentList(listEl, emptyEl);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorEl.textContent = "";

    const name = form.elements.name.value.trim();
    const message = form.elements.message.value.trim();

    if (!name || !message) {
      errorEl.textContent = "Escribe tu nombre y un mensaje antes de enviar.";
      return;
    }

    await store.add({
      name: name.slice(0, 40),
      message: message.slice(0, 400),
      createdAt: Date.now(),
    });

    form.reset();
    await renderCommentList(listEl, emptyEl);
    form.elements.name.focus();
  });
}

document.addEventListener("DOMContentLoaded", initComments);
