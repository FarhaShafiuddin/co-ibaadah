import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import type { ProfileGender } from "@/lib/content";

export type ResumeSprint = {
  remainingSec: number;
  goal: string;
  intention: string;
  tag: string;
};
// Room preference is never stored: it is chosen fresh before every session.
export type Profile = { name: string; city: string; lifeStage: string; gender: ProfileGender };

type State = {
  date: string;
  minutes: number;
  honored: number;
  pledged: boolean;
  onboardingDismissed: boolean;
  resume: ResumeSprint | null;
  favorites: string[];
  profile: Profile;
};

type ProgressContext = {
  state: State;
  ready: boolean;
  addMinutes: (minutes: number) => void;
  honorIntention: () => void;
  setPledged: () => void;
  dismissOnboarding: () => void;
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
  onboardingDismissed: false,
  resume: null,
  favorites: [],
  profile: { name: "", city: "", lifeStage: "", gender: "" },
};

function load(): State {
  const today = new Date().toDateString();
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (typeof parsed !== "object" || parsed === null) return { ...INITIAL, date: today };
    const stored = parsed as Partial<State> & { profile?: Partial<Record<keyof Profile, unknown>> };
    const text = (value: unknown) => (typeof value === "string" ? value : "");
    const rawGender = stored.profile?.gender;
    const gender: ProfileGender = rawGender === "Female" || rawGender === "Male" ? rawGender : "";
    const saved: State = {
      ...INITIAL,
      ...stored,
      profile: {
        name: text(stored.profile?.name),
        city: text(stored.profile?.city),
        lifeStage: text(stored.profile?.lifeStage),
        gender,
      },
    };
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
      ready,
      addMinutes: (minutes) =>
        setState((s) => ({ ...s, minutes: s.minutes + Math.max(0, Math.round(minutes)) })),
      honorIntention: () => setState((s) => ({ ...s, honored: s.honored + 1 })),
      setPledged: () => setState((s) => ({ ...s, pledged: true })),
      dismissOnboarding: () => setState((s) => ({ ...s, onboardingDismissed: true })),
      setResume: (resume) => setState((s) => ({ ...s, resume })),
      toggleFavorite: (id) =>
        setState((s) => ({
          ...s,
          favorites: s.favorites.includes(id)
            ? s.favorites.filter((f) => f !== id)
            : [...s.favorites, id],
        })),
      setProfile: (profile) => setState((s) => ({ ...s, profile, onboardingDismissed: true })),
    }),
    [state, ready],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useProgress(): ProgressContext {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useProgress must be used inside ProgressProvider");
  return ctx;
}
