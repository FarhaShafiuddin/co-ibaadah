import { useEffect, useState, type FormEvent } from "react";
import { Clock, Lock, MapPin, Pencil, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePrayerCountdown } from "@/hooks/use-prayer-countdown";
import { useProgress } from "@/hooks/use-progress";
import {
  DURATIONS,
  GENDERS,
  GENDER_REQUIRED_HINT,
  GOALS,
  ROOM_PREFS,
  SEASON_TAGS,
  roomAccess,
  type RoomPref,
} from "@/lib/content";
import { checkMessage } from "@/lib/safety";
import { cn } from "@/lib/utils";

import { ProfileDialog } from "./profile-dialog";
import { Panel } from "./shared";

export type BuddySetupValues = {
  duration: number;
  goal: string;
  pref: RoomPref;
  tag: string;
  intention: string;
};

function Chips<T extends string | number>({
  legend,
  options,
  value,
  onChange,
  suffix = "",
}: {
  legend: string;
  options: readonly T[];
  value: T | null;
  onChange: (value: T) => void;
  suffix?: string | undefined;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-foreground">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
              value === option
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input bg-background text-foreground hover:bg-accent",
            )}
          >
            {option}
            {suffix}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function BuddySetup({ onFind }: { onFind: (values: BuddySetupValues) => void }) {
  const { state, ready, setProfile, dismissOnboarding } = useProgress();
  const { profile } = state;
  const prayer = usePrayerCountdown();
  const hasSavedProfile = Boolean(
    profile.name.trim() || profile.city.trim() || profile.lifeStage.trim() || profile.gender !== "",
  );
  const showProfileCallout = ready && !state.onboardingDismissed && !hasSavedProfile;
  const [duration, setDuration] = useState<number>(30);
  const [goal, setGoal] = useState<string>(GOALS[0]);
  // Never pre-selected or remembered: the room is an intentional choice every session.
  const [pref, setPref] = useState<RoomPref | null>(null);
  const [tag, setTag] = useState<string>(SEASON_TAGS[0]);
  const [intention, setIntention] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (pref && !roomAccess(pref, profile.gender).allowed) {
      setPref(null);
    }
  }, [pref, profile.gender]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!intention.trim()) {
      setError("Add a short intention so your buddy knows what you're striving for.");
      return;
    }
    if (!pref) {
      setError("Choose a room preference for this session.");
      return;
    }
    const access = roomAccess(pref, profile.gender);
    if (!access.allowed) {
      setError(access.reason);
      return;
    }
    const fields: [string, string][] = [
      ["Session intention", intention],
      ["First name", profile.name],
      ["City / Town", profile.city],
    ];
    for (const [label, text] of fields) {
      const result = checkMessage(text, 120);
      if (!result.ok) {
        setError(`${label}: ${result.reason}`);
        return;
      }
    }
    setError(null);
    onFind({ duration, goal, pref, tag, intention: intention.trim() });
  };

  return (
    <Panel>
      <h2 className="font-display text-2xl font-semibold text-primary">Set up your silent sprint</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        You'll be paired with one buddy. No open chat—just presence, intentions and gentle pulses.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-6">
        <Chips legend="Duration" options={DURATIONS} value={duration} onChange={setDuration} suffix=" min" />
        <Chips legend="Worship goal" options={GOALS} value={goal} onChange={setGoal} />
        <fieldset>
          <legend className="text-sm font-semibold text-foreground">
            Room preference (choose each session)
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {ROOM_PREFS.map((option) => {
              const access = roomAccess(option, profile.gender);
              const disabled = !access.allowed;
              const disabledLabel = !access.allowed && profile.gender !== "" ? access.reason : option;
              return (
                <button
                  key={option}
                  type="button"
                  disabled={disabled}
                  title={disabled ? access.reason : undefined}
                  aria-pressed={pref === option}
                  onClick={() => {
                    if (!disabled) setPref(option);
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                    disabled
                      ? "cursor-not-allowed border-border bg-muted text-muted-foreground opacity-70"
                      : pref === option
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input bg-background text-foreground hover:bg-accent",
                  )}
                >
                  {disabled ? <Lock className="size-3.5 shrink-0" aria-hidden /> : null}
                  <span>{disabled ? disabledLabel : option}</span>
                </button>
              );
            })}
          </div>
          {profile.gender === "" ? (
            <p className="mt-2 text-xs text-muted-foreground">{GENDER_REQUIRED_HINT}</p>
          ) : null}
        </fieldset>
        <Chips legend="Current energy / season" options={SEASON_TAGS} value={tag} onChange={setTag} />

        <div className="space-y-2">
          <Label htmlFor="intention" className="text-sm font-semibold">
            Session intention
          </Label>
          <Input
            id="intention"
            value={intention}
            maxLength={120}
            placeholder="e.g. Complete 5 pages of Surah Al-Baqarah"
            onChange={(e) => setIntention(e.target.value)}
            className="h-11 bg-background"
          />
        </div>

        <div className="relative z-30 overflow-visible">
          {showProfileCallout ? (
            <div className="mb-2.5 flex justify-end overflow-visible">
              <div
                role="note"
                aria-label="Getting started"
                className="relative z-30 flex max-w-full items-center justify-between gap-2.5 rounded-xl border border-[#D4AF37] bg-primary px-3.5 py-2 text-xs text-primary-foreground shadow-md motion-safe:transition-opacity motion-safe:duration-200 motion-reduce:transition-none"
              >
                <span className="leading-snug">
                  Start here: Set up your profile, then choose a session below.
                </span>
                <button
                  type="button"
                  onClick={dismissOnboarding}
                  className="shrink-0 rounded-md border border-gold/70 bg-gold/15 px-2 py-0.5 text-[11px] font-semibold text-gold transition-colors hover:bg-gold hover:text-gold-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-gold motion-reduce:transition-none"
                >
                  Got it
                </button>
                <span
                  aria-hidden
                  className="pointer-events-none absolute -bottom-1.5 right-6 size-3 rotate-45 border-b border-r border-[#D4AF37] bg-primary"
                />
              </div>
            </div>
          ) : null}
          <section
            aria-label="Your Human Profile Card"
            className={cn(
              "relative rounded-xl bg-muted p-4 motion-safe:transition-shadow",
              showProfileCallout && "ring-2 ring-[#D4AF37]/70",
            )}
          >
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold">Your Human Profile Card</p>
              <p className="text-xs text-muted-foreground">
                Saved on this device. Only your first name, city and life stage are ever shown.
              </p>
            </div>
            <ProfileDialog>
              <button
                type="button"
                className="inline-flex shrink-0 items-center gap-1 rounded-md text-xs font-medium text-muted-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Pencil className="size-3" aria-hidden /> Edit Profile
              </button>
            </ProfileDialog>
          </div>
          <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div className="min-w-0">
              <dt className="text-xs text-muted-foreground">First name</dt>
              <dd className="truncate font-medium">{profile.name || "Not added yet"}</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-muted-foreground">Gender</dt>
              <dd className="mt-1">
                <div className="inline-flex gap-1.5" role="group" aria-label="Gender">
                  {GENDERS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={profile.gender === option}
                      onClick={() => setProfile({ ...profile, gender: option })}
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                        profile.gender === option
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-input bg-background text-foreground hover:bg-accent",
                      )}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-muted-foreground">City / Town</dt>
              <dd className="flex items-center gap-1 font-medium">
                <MapPin className="size-3.5 shrink-0 text-gold-deep" aria-hidden />
                <span className="truncate">{profile.city || "Not added yet"}</span>
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-muted-foreground">Life stage</dt>
              <dd className="truncate font-medium">{profile.lifeStage || "Not added yet"}</dd>
            </div>
          </dl>
          <div aria-live="polite" className="mt-3">
            {prayer.status === "ready" ? (
              <p className="inline-flex items-center gap-2 rounded-full bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground">
                <Clock className="size-4 shrink-0 text-gold" aria-hidden />
                <span className="tabular-nums">{prayer.text}</span>
              </p>
            ) : prayer.status === "loading" ? (
              <p className="text-sm text-muted-foreground">{prayer.text}</p>
            ) : (
              <ProfileDialog>
                <button
                  type="button"
                  className="flex w-full items-start gap-2 rounded-lg border border-dashed border-gold bg-background px-3 py-2 text-left text-sm font-medium text-foreground hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Clock className="mt-0.5 size-4 shrink-0 text-gold-deep" aria-hidden />
                  <span>{prayer.text}</span>
                </button>
              </ProfileDialog>
            )}
          </div>
          </section>
        </div>

        {error ? (
          <p role="alert" className="rounded-lg bg-accent px-3 py-2 text-sm font-medium text-accent-foreground">
            {error}
          </p>
        ) : null}

        <Button type="submit" size="lg" className="h-12 w-full text-base sm:w-auto">
          <Search aria-hidden /> Find Buddy
        </Button>
      </form>
    </Panel>
  );
}
