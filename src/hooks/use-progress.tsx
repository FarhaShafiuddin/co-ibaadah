import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { PRAYER_WINDOWS, type RoomPref } from "@/lib/content";

export type ResumeSprint = {
  remainingSec: number;
  goal: string;
  intention: string;
  pref: RoomPref;
  tag: string;
};
export type Profile = { name: string; city: string; window: string };

type State = {
  date: string;
  minutes: number;
  honored: number;
  pledged: boolean;
  resume: ResumeSprint | null;
  favorites: string[];
  profile: Profile;
};

type ProgressContext = {
  state: State;
  addMinutes: (minutes: number) => void;
  honorIntention: () => void;
  setPledged: () => void;
  setResume: (resume: ResumeSprint | null) => void;
  toggleFavorite: (id: string) => void;
  setProfile: (profile: Profile) => void;
};

const KEY = "coibaadah:v1";
const INITIAL: State = {
  date: "",
  minutes: 0,
  honored: 0,
  pledged: false,
  resume: null,
  favorites: [],
  profile: { name: "", city: "", window: PRAYER_WINDOWS[4] },
};

function load(): State {
  const today = new Date().toDateString();
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (typeof parsed !== "object" || parsed === null) return { ...INITIAL, date: today };
    const saved = { ...INITIAL, ...(parsed as Partial<State>) };
    // "Today" counters start fresh each day; the pledge, favorites and resume card stay.
    return saved.date === today ? saved : { ...saved, date: today, minutes: 0, honored: 0 };
  } catch {
    return { ...INITIAL, date: today };
  }
}

const Ctx = createContext<ProgressContext | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(INITIAL);
  const [ready, setReady] = useState(false);

  // Device storage is read after hydration so the server and first client render match.
  useEffect(() => {
    setState(load());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Storage unavailable (private mode): progress simply lasts for this visit.
    }
  }, [state, ready]);

  const value = useMemo<ProgressContext>(
    () => ({
      state,
      addMinutes: (minutes) =>
        setState((s) => ({ ...s, minutes: s.minutes + Math.max(0, Math.round(minutes)) })),
      honorIntention: () => setState((s) => ({ ...s, honored: s.honored + 1 })),
      setPledged: () => setState((s) => ({ ...s, pledged: true })),
      setResume: (resume) => setState((s) => ({ ...s, resume })),
      toggleFavorite: (id) =>
        setState((s) => ({
          ...s,
          favorites: s.favorites.includes(id)
            ? s.favorites.filter((f) => f !== id)
            : [...s.favorites, id],
        })),
      setProfile: (profile) => setState((s) => ({ ...s, profile })),
    }),
    [state],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useProgress(): ProgressContext {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useProgress must be used inside ProgressProvider");
  return ctx;
}
