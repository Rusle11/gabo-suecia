// ============================================================
// main.js — page-wide wiring: scroll reveal and the hero's
// scroll-down cue. Countdown and comments live in their own
// modules (countdown.js, comments.js).
// ============================================================

function initScrollReveal() {
  const targets = document.querySelectorAll(".reveal");
  if (!targets.length) return;

  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  targets.forEach((el) => observer.observe(el));
}

function initScrollCue() {
  const cue = document.getElementById("scroll-cue");
  if (!cue) return;
  cue.addEventListener("click", () => {
    const next = document.getElementById("sweden");
    if (next) next.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initScrollReveal();
  initScrollCue();
});
