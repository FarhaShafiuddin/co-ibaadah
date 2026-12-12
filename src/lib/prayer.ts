import { z } from "zod";

// Live prayer countdown: pure time maths plus the one call to the free Aladhan service.
export const PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
export type PrayerName = (typeof PRAYERS)[number];
export type PrayerTimes = Record<PrayerName, number>;
export type PrayerDay = { times: PrayerTimes; timezone: string };

export const PRAYER_PROMPT = "Enter your city or town for live prayer countdown";
export const LOCATION_PLACEHOLDER = "e.g., Chicago, IL or London, UK";

const DAY_MIN = 24 * 60;

/** "05:45" or "05:45 (CST)" -> minutes since midnight. */
export function parseClock(text: string): number | null {
  const match = /^(\d{1,2}):(\d{2})/.exec(text.trim());
  if (!match) return null;
  const minutes = Number(match[1]) * 60 + Number(match[2]);
  return minutes < DAY_MIN ? minutes : null;
}

/** The next prayer still ahead today, or tomorrow's Fajr once Isha has passed. */
export function nextPrayer(times: PrayerTimes, nowMinutes: number): { name: PrayerName; minutes: number } {
  for (const name of PRAYERS) {
    if (times[name] > nowMinutes) return { name, minutes: Math.ceil(times[name] - nowMinutes) };
  }
  return { name: "Fajr", minutes: Math.ceil(times.Fajr + DAY_MIN - nowMinutes) };
}

export function formatCountdown(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

/** Minutes since midnight in the prayer location's own timezone. */
export function minutesOfDayIn(timezone: string, at: Date): number {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).formatToParts(at);
    const read = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
    return read("hour") * 60 + read("minute") + read("second") / 60;
  } catch {
    return at.getHours() * 60 + at.getMinutes() + at.getSeconds() / 60;
  }
}

const responseSchema = z.object({
  data: z.object({
    timings: z.record(z.string(), z.string()),
    meta: z.object({ timezone: z.string() }),
  }),
});

/** Returns null when the place isn't recognized; throws only when the service can't be reached. */
export async function fetchPrayerTimes(location: string): Promise<PrayerDay | null> {
  const res = await fetch(
    `https://api.aladhan.com/v1/timingsByAddress?address=${encodeURIComponent(location)}&method=2`,
  );
  if (!res.ok) return null;
  const parsed = responseSchema.safeParse(await res.json());
  if (!parsed.success) return null;
  const { timings, meta } = parsed.data.data;
  const read = (name: PrayerName) => parseClock(timings[name] ?? "");
  const [fajr, dhuhr, asr, maghrib, isha] = [read("Fajr"), read("Dhuhr"), read("Asr"), read("Maghrib"), read("Isha")];
  if (fajr === null || dhuhr === null || asr === null || maghrib === null || isha === null) return null;
  return {
    times: { Fajr: fajr, Dhuhr: dhuhr, Asr: asr, Maghrib: maghrib, Isha: isha },
    timezone: meta.timezone,
  };
}
