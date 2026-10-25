// ============================================================
// clocks.js — live real-time clocks for Chile & Sweden
// ============================================================

function initClocks() {
  const chileEl = document.getElementById("clock-chile");
  const swedenEl = document.getElementById("clock-sweden");

  if (!chileEl && !swedenEl) return;

  const chileFormatter = new Intl.DateTimeFormat("es-CL", {
    timeZone: "America/Santiago",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const swedenFormatter = new Intl.DateTimeFormat("es-CL", {
    timeZone: "Europe/Stockholm",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  function tick() {
    const now = new Date();
    if (chileEl) {
      chileEl.textContent = chileFormatter.format(now);
    }
    if (swedenEl) {
      swedenEl.textContent = swedenFormatter.format(now);
    }
  }

  tick();
  setInterval(tick, 1000);
}

document.addEventListener("DOMContentLoaded", initClocks);
