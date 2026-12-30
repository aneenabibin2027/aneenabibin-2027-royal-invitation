/* A calendar-aware, local-clock timeline. All event boundaries use India time. */
(function () {
  "use strict";

  const HOUR = 3600000;
  const DAY = 24 * HOUR;
  const IST = 5.5 * HOUR;
  const BETROTHAL = Date.parse("2027-01-09T11:00:00+05:30");
  const WEDDING = Date.parse("2027-01-17T12:05:00+05:30");
  const BASE_YEAR = 2027;
  const milestones = [
    [1, "First anniversary"], [5, "5th anniversary"], [10, "10th anniversary"],
    [15, "15th anniversary"], [20, "20th anniversary"], [25, "Silver jubilee"],
    [30, "Pearl anniversary"], [40, "Ruby jubilee"], [50, "Golden jubilee"],
    [60, "Diamond jubilee"], [75, "Platinum jubilee"], [100, "Centenary"]
  ];
  const istDate = (ms) => new Date(ms + IST);
  function atIndiaTime(year, month, day, hour = 0, minute = 0) {
    return Date.UTC(year, month - 1, day, hour, minute) - IST;
  }

  function ordinal(n) {
    const tail = n % 100;
    return n + ((tail >= 11 && tail <= 13) ? "th" : ({ 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th"));
  }
  function anniversaryName(years) {
    return milestones.find(entry => entry[0] === years)?.[1] || ordinal(years) + " anniversary";
  }
  function nextMilestone(years) {
    return milestones.find(entry => entry[0] > years) || [Math.floor(years / 25) * 25 + 25, ordinal(Math.floor(years / 25) * 25 + 25) + " anniversary"];
  }
  function duration(ms, roundUp) {
    let s = Math.max(0, (roundUp ? Math.ceil : Math.floor)(ms / 1000));
    const days = Math.floor(s / 86400); s %= 86400;
    const hours = Math.floor(s / 3600); s %= 3600;
    const minutes = Math.floor(s / 60);
    return { Days: days, Hours: hours, Minutes: minutes, Seconds: s % 60 };
  }
  function monthBoundary(months) {
    // Jan 17 never overflows a calendar month, including February.
    return atIndiaTime(BASE_YEAR + Math.floor(months / 12), months % 12 + 1, 17, 12, 5);
  }
  function marriedDuration(now) {
    const current = istDate(now);
    let wholeMonths = (current.getUTCFullYear() - BASE_YEAR) * 12 + current.getUTCMonth();
    if (monthBoundary(wholeMonths) > now) wholeMonths--;
    wholeMonths = Math.max(0, wholeMonths);
    return { Years: Math.floor(wholeMonths / 12), Months: wholeMonths % 12, ...duration(now - monthBoundary(wholeMonths), false) };
  }
  function getClockState(now) {
    const current = istDate(now);
    const year = current.getUTCFullYear();
    const jan = current.getUTCMonth() === 0;
    const day = current.getUTCDate();
    if (now < BETROTHAL) {
      return {
        phase: "betrothal", kicker: "Our journey begins", title: "Until the betrothal",
        date: "9 January 2027 · 11:00 AM IST", units: duration(BETROTHAL - now, true),
        nextLabel: "Next celebration", nextValue: "Wedding · 17 January 2027",
        greeting: "", celebration: ""
      };
    }
    if (now < WEDDING) {
      const today = year === BASE_YEAR && jan && day === 9;
      return {
        phase: "wedding", kicker: "One step closer to forever", title: "Until the wedding",
        date: "17 January 2027 · 12:05 PM IST", units: duration(WEDDING - now, true),
        nextLabel: "Betrothal", nextValue: "9 January 2027 · Celebrated",
        greeting: today ? "Celebrating the betrothal of Aneena & Bibin!" : "",
        celebration: today ? "betrothal-day" : ""
      };
    }
    const anniversaryDay = jan && day === 17;
    const yearsToday = year - BASE_YEAR;
    const weddingDay = anniversaryDay && yearsToday === 0;
    const anniversary = anniversaryDay && yearsToday > 0;
    const anniversaryPassed = !jan || day >= 17;
    // Anniversary celebrations start at midnight IST on their calendar date.
    const nextYear = anniversaryPassed ? year + 1 : year;
    const nextDate = atIndiaTime(nextYear, 1, 17);
    const milestone = nextMilestone(Math.max(0, (anniversaryPassed ? year : year - 1) - BASE_YEAR));
    return {
      phase: "married", kicker: "A lifetime of love", title: "Together since our wedding",
      date: "17 January 2027 · 12:05 PM IST", units: marriedDuration(now),
      nextLabel: "Next anniversary · 17 January " + nextYear,
      nextValue: formatCompact(duration(nextDate - now, true)),
      jubilee: milestone[1] + " · 17 Jan " + (BASE_YEAR + milestone[0]),
      greeting: weddingDay ? "Happy wedding day, Aneena & Bibin!" : anniversary ? "Happy " + anniversaryName(yearsToday).toLowerCase() + ", Aneena & Bibin!" : "",
      celebration: weddingDay ? "wedding-day" : anniversary ? "anniversary-" + year : ""
    };
  }
  function formatCompact(value) {
    return value.Days + "d " + pad(value.Hours) + "h " + pad(value.Minutes) + "m " + pad(value.Seconds) + "s";
  }
  const pad = n => String(n).padStart(2, "0");

  // The pure calculation can also be checked without a browser.
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { getClockState, atIndiaTime, marriedDuration, anniversaryName, nextMilestone, BETROTHAL, WEDDING };
  }
  if (typeof document === "undefined") return;

  const clock = document.getElementById("royal-clock");
  if (!clock) return;
  const title = document.getElementById("clock-title");
  const kicker = document.getElementById("clock-kicker");
  const date = document.getElementById("clock-date");
  const grid = document.getElementById("clock-units");
  const greeting = document.getElementById("clock-greeting");
  const nextLabel = document.getElementById("clock-next-label");
  const nextValue = document.getElementById("clock-next-value");
  const jubilee = document.getElementById("clock-jubilee");
  const tiles = new Map();
  let phase = "";
  let celebrated = "";
  let timeout;
  const noMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  function setText(el, value) {
    if (el.textContent !== value) el.textContent = value;
  }
  function buildTiles(names) {
    grid.replaceChildren();
    tiles.clear();
    for (const name of names) {
      const tile = document.createElement("div");
      tile.className = "clock-tile";
      const digit = document.createElement("span");
      digit.className = "clock-digit";
      const label = document.createElement("span");
      label.className = "clock-unit-label";
      label.textContent = name;
      tile.append(digit, label);
      grid.append(tile);
      tiles.set(name, digit);
    }
  }
  function celebrate(key) {
    if (!key || key === celebrated) return;
    celebrated = key;
    // Keep the greeting visible all day; animate once on every page visit.
    if (!noMotion.matches) {
      window.dispatchEvent(new CustomEvent("royal-celebration"));
      clock.classList.add("clock-celebrating");
    }
  }
  function update() {
    clearTimeout(timeout);
    const now = Date.now();
    const state = getClockState(now);
    if (phase !== state.phase) {
      phase = state.phase;
      clock.dataset.phase = phase;
      buildTiles(Object.keys(state.units));
      grid.setAttribute("aria-label", phase === "married" ? "Time since the wedding" : "Time remaining");
    }
    setText(title, state.title);
    setText(kicker, state.kicker);
    setText(date, state.date);
    for (const [name, value] of Object.entries(state.units)) {
      const digit = tiles.get(name);
      const next = pad(value);
      if (digit.textContent !== next) {
        digit.textContent = next;
        if (!noMotion.matches && typeof digit.animate === "function") {
          digit.animate([{ opacity: .65, transform: "translateY(-2px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 230, easing: "ease-out" });
        }
      }
    }
    greeting.hidden = !state.greeting;
    setText(greeting, state.greeting);
    clock.classList.toggle("clock-festive", Boolean(state.greeting));
    if (!state.greeting) clock.classList.remove("clock-celebrating");
    setText(nextLabel, state.nextLabel);
    setText(nextValue, state.nextValue);
    jubilee.hidden = !state.jubilee;
    setText(jubilee, state.jubilee || "");
    clock.hidden = false;
    celebrate(state.celebration);
    // Derive the display from the actual clock, not a drifting decrement.
    timeout = setTimeout(update, Math.max(30, 1000 - (Date.now() % 1000) + 5));
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) update();
  });
  window.addEventListener("pageshow", update);
  update();
})();
