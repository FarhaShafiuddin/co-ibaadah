import { describe, expect, it } from "vitest";

import { formatCountdown, nextPrayer, parseClock, type PrayerTimes } from "@/lib/prayer";

const at = (clock: string) => parseClock(clock) ?? 0;
const times: PrayerTimes = {
  Fajr: at("05:45"),
  Dhuhr: at("11:44"),
  Asr: at("14:02"),
  Maghrib: at("16:20"),
  Isha: at("17:43"),
};
const label = (clock: string) => {
  const next = nextPrayer(times, at(clock));
  return `${next.name} in ${formatCountdown(next.minutes)}`;
};

describe("live prayer countdown", () => {
  it("counts down to the next upcoming prayer", () => {
    expect(label("04:03")).toBe("Fajr in 1h 42m");
    expect(label("15:52")).toBe("Maghrib in 28m");
  });

  it("moves on once a prayer time has arrived", () => {
    expect(label("16:20")).toBe("Isha in 1h 23m");
  });

  it("points to tomorrow's Fajr after Isha", () => {
    expect(label("22:00")).toBe("Fajr in 7h 45m");
  });

  it("reads service times that carry a timezone suffix", () => {
    expect(parseClock("05:45 (CST)")).toBe(345);
    expect(parseClock("soon")).toBeNull();
  });
});
