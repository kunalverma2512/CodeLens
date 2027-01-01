/**
 * Pure time-aware greeting selector for the APEX Workspace empty stage.
 * Keeps copy calm, direct, and grounded — no exclamation spam or AI hype.
 */

export const GREETING_POOLS = {
  early_morning: [
    { withName: "Early start, {name}.", withoutName: "Early start." },
    { withName: "Good morning, {name}.", withoutName: "Good morning." },
    {
      withName: "Quiet morning, {name}. Good time to think.",
      withoutName: "Quiet morning. Good time to think.",
    },
    { withName: "Fresh slate, {name}.", withoutName: "Fresh slate." },
  ],
  morning: [
    { withName: "Good morning, {name}.", withoutName: "Good morning." },
    {
      withName: "Morning, {name}. What are we working on?",
      withoutName: "Morning. What are we working on?",
    },
    {
      withName: "Ready for an honest look, {name}?",
      withoutName: "Ready for an honest look?",
    },
    {
      withName: "Good morning, {name}. Let's check the signal.",
      withoutName: "Good morning. Let's check the signal.",
    },
  ],
  afternoon: [
    { withName: "Good afternoon, {name}.", withoutName: "Good afternoon." },
    {
      withName: "Afternoon, {name}. What's on the workbench?",
      withoutName: "Afternoon. What's on the workbench?",
    },
    { withName: "Midday check-in, {name}.", withoutName: "Midday check-in." },
    {
      withName: "Good afternoon, {name}. Ready to dig in?",
      withoutName: "Good afternoon. Ready to dig in?",
    },
  ],
  evening: [
    { withName: "Good evening, {name}.", withoutName: "Good evening." },
    {
      withName: "Evening, {name}. Reviewing today's work?",
      withoutName: "Evening. Reviewing today's work?",
    },
    {
      withName: "Good evening, {name}. Let's check the signal.",
      withoutName: "Good evening. Let's check the signal.",
    },
    {
      withName: "Winding down or one more push, {name}?",
      withoutName: "Winding down or one more push?",
    },
  ],
  late_night: [
    { withName: "Late session, {name}.", withoutName: "Late session." },
    {
      withName: "Quiet night, {name}. Good time to think clearly.",
      withoutName: "Quiet night. Good time to think clearly.",
    },
    { withName: "Still at it, {name}?", withoutName: "Still at it?" },
    {
      withName: "Burning the midnight oil, {name}?",
      withoutName: "Burning the midnight oil?",
    },
  ],
};

export const SUBTITLE_POOL = [
  "Ask about your Codeforces ratings, public GitHub work, or what to tackle next.",
  "Grounded in your live submissions, public repositories, and contest trajectory.",
  "Bring a tough problem, a repo question, or a plan you want stress-tested.",
  "Honest feedback drawn directly from the data you have connected.",
];

export function getTimePeriod(date = new Date()) {
  const hour = date instanceof Date ? date.getHours() : new Date(date).getHours();
  if (hour >= 5 && hour <= 8) return { key: "early_morning", label: "EARLY SESSION" };
  if (hour >= 9 && hour <= 11) return { key: "morning", label: "MORNING" };
  if (hour >= 12 && hour <= 16) return { key: "afternoon", label: "AFTERNOON" };
  if (hour >= 17 && hour <= 20) return { key: "evening", label: "EVENING" };
  return { key: "late_night", label: "LATE SESSION" };
}

export function formatSessionClock(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function pickApexGreeting({ name = "", date = new Date(), seed = 0 } = {}) {
  const period = getTimePeriod(date);
  const pool = GREETING_POOLS[period.key] || GREETING_POOLS.morning;
  const safeSeed = Number.isFinite(seed) ? Math.abs(Math.floor(seed)) : 0;
  const entry = pool[safeSeed % pool.length];
  const subtitle = SUBTITLE_POOL[safeSeed % SUBTITLE_POOL.length];

  const firstName =
    typeof name === "string" ? name.trim().split(/\s+/)[0] : "";

  const headline = firstName
    ? entry.withName.replace("{name}", firstName)
    : entry.withoutName;

  return {
    headline,
    subtitle,
    periodKey: period.key,
    periodLabel: period.label,
    clock: formatSessionClock(date),
  };
}
