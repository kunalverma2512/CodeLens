import { describe, it, expect } from "vitest";
import {
  getTimePeriod,
  formatSessionClock,
  pickApexGreeting,
  GREETING_POOLS,
  SUBTITLE_POOL,
} from "./apexGreetings";

describe("apexGreetings", () => {
  it("classifies all five time-of-day periods accurately", () => {
    expect(getTimePeriod(new Date(2027, 0, 1, 5, 0))).toEqual({
      key: "early_morning",
      label: "EARLY SESSION",
    });
    expect(getTimePeriod(new Date(2027, 0, 1, 8, 59))).toEqual({
      key: "early_morning",
      label: "EARLY SESSION",
    });
    expect(getTimePeriod(new Date(2027, 0, 1, 9, 0))).toEqual({
      key: "morning",
      label: "MORNING",
    });
    expect(getTimePeriod(new Date(2027, 0, 1, 11, 59))).toEqual({
      key: "morning",
      label: "MORNING",
    });
    expect(getTimePeriod(new Date(2027, 0, 1, 12, 0))).toEqual({
      key: "afternoon",
      label: "AFTERNOON",
    });
    expect(getTimePeriod(new Date(2027, 0, 1, 16, 59))).toEqual({
      key: "afternoon",
      label: "AFTERNOON",
    });
    expect(getTimePeriod(new Date(2027, 0, 1, 17, 0))).toEqual({
      key: "evening",
      label: "EVENING",
    });
    expect(getTimePeriod(new Date(2027, 0, 1, 20, 59))).toEqual({
      key: "evening",
      label: "EVENING",
    });
    expect(getTimePeriod(new Date(2027, 0, 1, 21, 0))).toEqual({
      key: "late_night",
      label: "LATE SESSION",
    });
    expect(getTimePeriod(new Date(2027, 0, 1, 3, 30))).toEqual({
      key: "late_night",
      label: "LATE SESSION",
    });
  });

  it("formats zero-padded 24-hour session clock strings", () => {
    expect(formatSessionClock(new Date(2027, 0, 1, 6, 4))).toBe("06:04");
    expect(formatSessionClock(new Date(2027, 0, 1, 23, 36))).toBe("23:36");
  });

  it("interpolates only the first name when provided", () => {
    const result = pickApexGreeting({
      name: "Kunal Verma",
      date: new Date(2027, 0, 1, 10, 15),
      seed: 0,
    });
    expect(result.headline).toBe("Good morning, Kunal.");
    expect(result.periodKey).toBe("morning");
    expect(result.periodLabel).toBe("MORNING");
    expect(result.clock).toBe("10:15");
    expect(SUBTITLE_POOL).toContain(result.subtitle);
  });

  it("falls back cleanly when name is blank or whitespace", () => {
    const result = pickApexGreeting({
      name: "   ",
      date: new Date(2027, 0, 1, 23, 36),
      seed: 1,
    });
    expect(result.headline).toBe(GREETING_POOLS.late_night[1].withoutName);
    expect(result.headline).not.toContain("{name}");
    expect(result.periodLabel).toBe("LATE SESSION");
  });

  it("cycles through pool entries deterministically for different seeds", () => {
    const date = new Date(2027, 0, 1, 18, 10);
    const seen = new Set();
    for (let i = 0; i < GREETING_POOLS.evening.length; i += 1) {
      seen.add(pickApexGreeting({ name: "Tanisha", date, seed: i }).headline);
    }
    expect(seen.size).toBe(GREETING_POOLS.evening.length);
  });
});
