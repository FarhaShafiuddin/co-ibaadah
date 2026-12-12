import { describe, expect, it } from "vitest";

import { formatClock, roomPhase, strivingLabel, summarizeStepAway } from "@/lib/sprint";

describe("step away / save progress", () => {
  it("logs the minutes actually completed and saves the rest to resume", () => {
    // 30-minute sprint, stepped away with 17:30 left.
    expect(summarizeStepAway(30 * 60, 17 * 60 + 30)).toEqual({
      minutesCompleted: 12,
      remainingSec: 17 * 60 + 30,
      remainingMinutes: 18,
    });
  });
});

describe("quiet room chat window", () => {
  it("opens chat for the first 2 minutes, locks it, then reopens for the last 2", () => {
    const total = 25 * 60;
    expect(roomPhase(total, total - 30)).toBe("check-in");
    expect(roomPhase(total, total - 120)).toBe("silent");
    expect(roomPhase(total, 121)).toBe("silent");
    expect(roomPhase(total, 120)).toBe("closing");
  });
});

describe("countdown display", () => {
  it("shows minutes and seconds", () => {
    expect(formatClock(15 * 60)).toBe("15:00");
    expect(formatClock(65)).toBe("01:05");
    expect(formatClock(0)).toBe("00:00");
  });
});

describe("top bar counter", () => {
  it("counts only the visitor until they enter a shared session", () => {
    expect(strivingLabel(false)).toBe("1 striving now (Open Demo)");
    expect(strivingLabel(true)).toBe("2 striving together");
  });
});
