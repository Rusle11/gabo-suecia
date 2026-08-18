// ============================================================
// countdown.js — ticks the days/hours/minutes/seconds display.
// ============================================================

// EDIT ME: the date Gabo leaves for Sweden. Uses the visitor's
// local timezone; add an explicit offset (e.g. "-05:00") if you
// want everyone to count down to the same instant regardless of
// where they're viewing from.
const TARGET_DATE = new Date("2026-08-28T05:00:00");

const UNITS_IN_MS = {
  days: 1000 * 60 * 60 * 24,
  hours: 1000 * 60 * 60,
  minutes: 1000 * 60,
  seconds: 1000,
};

function pad(number) {
  return String(number).padStart(2, "0");
}

function computeRemaining(targetDate, now) {
  const diff = targetDate.getTime() - now.getTime();
  if (diff <= 0) {
    return null;
  }
  return {
    days: Math.floor(diff / UNITS_IN_MS.days),
    hours: Math.floor((diff % UNITS_IN_MS.days) / UNITS_IN_MS.hours),
    minutes: Math.floor((diff % UNITS_IN_MS.hours) / UNITS_IN_MS.minutes),
    seconds: Math.floor((diff % UNITS_IN_MS.minutes) / UNITS_IN_MS.seconds),
  };
}

function initCountdown() {
  const root = document.getElementById("countdown");
  if (!root) return;

  const valueEls = {
    days: root.querySelector('[data-unit="days"]'),
    hours: root.querySelector('[data-unit="hours"]'),
    minutes: root.querySelector('[data-unit="minutes"]'),
    seconds: root.querySelector('[data-unit="seconds"]'),
  };
  const doneMessage = document.getElementById("countdown-done");

  function tick() {
    const remaining = computeRemaining(TARGET_DATE, new Date());

    if (!remaining) {
      root.classList.add("countdown--done");
      Object.values(valueEls).forEach((el) => el && (el.textContent = "00"));
      if (doneMessage) doneMessage.hidden = false;
      clearInterval(intervalId);
      return;
    }

    valueEls.days.textContent = pad(remaining.days);
    valueEls.hours.textContent = pad(remaining.hours);
    valueEls.minutes.textContent = pad(remaining.minutes);
    valueEls.seconds.textContent = pad(remaining.seconds);
  }

  tick();
  const intervalId = setInterval(tick, 1000);
}

document.addEventListener("DOMContentLoaded", initCountdown);
