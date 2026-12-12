import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { useProgress } from "@/hooks/use-progress";
import { PRAYER_PROMPT, fetchPrayerTimes, formatCountdown, minutesOfDayIn, nextPrayer } from "@/lib/prayer";

export type PrayerCountdown = {
  status: "empty" | "loading" | "ready" | "unknown" | "offline";
  /** Full sentence for the profile card. */
  text: string;
  /** Compact version for the top bar. */
  short: string;
};

/** Live countdown to the next prayer for the saved city or town. */
export function usePrayerCountdown(): PrayerCountdown {
  const { state } = useProgress();
  const city = state.profile.city.trim();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  const query = useQuery({
    queryKey: ["prayer-times", city.toLowerCase(), now?.toDateString() ?? ""],
    queryFn: () => fetchPrayerTimes(city),
    enabled: city !== "" && now !== null,
    staleTime: 60 * 60 * 1000,
    retry: false,
  });

  if (city === "") return { status: "empty", text: PRAYER_PROMPT, short: PRAYER_PROMPT };
  if (query.isError) {
    return {
      status: "offline",
      text: "Prayer times can't be reached right now. They'll appear here once you're back online.",
      short: "Prayer times unavailable right now",
    };
  }
  if (query.data === null) {
    return {
      status: "unknown",
      text: `We couldn't find prayer times for “${city}”. Try the nearest larger town or add a state or country, e.g., Chicago, IL.`,
      short: "Location not recognized — tap to update",
    };
  }
  if (!query.data || !now) {
    return { status: "loading", text: "Finding prayer times…", short: "Finding prayer times…" };
  }
  const next = nextPrayer(query.data.times, minutesOfDayIn(query.data.timezone, now));
  const text = `${next.name} in ${formatCountdown(next.minutes)}`;
  return { status: "ready", text, short: text };
}
