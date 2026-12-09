import { useState, type FormEvent } from "react";
import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useProgress } from "@/hooks/use-progress";
import {
  DURATIONS,
  GOALS,
  PRAYER_WINDOWS,
  ROOM_PREFS,
  SEASON_TAGS,
  type RoomPref,
} from "@/lib/content";
import { checkMessage } from "@/lib/safety";
import { cn } from "@/lib/utils";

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
  value: T;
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
  const { state, setProfile } = useProgress();
  const { profile } = state;
  const [duration, setDuration] = useState<number>(30);
  const [goal, setGoal] = useState<string>(GOALS[0]);
  const [pref, setPref] = useState<RoomPref>(ROOM_PREFS[0]);
  const [tag, setTag] = useState<string>(SEASON_TAGS[0]);
  const [intention, setIntention] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!intention.trim()) {
      setError("Add a short intention so your buddy knows what you're striving for.");
      return;
    }
    const fields: [string, string][] = [
      ["Session intention", intention],
      ["First name", profile.name],
      ["City", profile.city],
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
        <Chips legend="Room preference" options={ROOM_PREFS} value={pref} onChange={setPref} />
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

        <fieldset className="rounded-xl bg-muted p-4">
          <legend className="sr-only">Your profile card</legend>
          <p className="text-sm font-semibold">Your profile card</p>
          <p className="text-xs text-muted-foreground">
            Only your first name, city and prayer window are ever shown.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="first-name">First name</Label>
              <Input
                id="first-name"
                value={profile.name}
                maxLength={24}
                placeholder="First name"
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="bg-background"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={profile.city}
                maxLength={32}
                placeholder="City"
                onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                className="bg-background"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prayer-window">Local prayer window</Label>
              <select
                id="prayer-window"
                value={profile.window}
                onChange={(e) => setProfile({ ...profile, window: e.target.value })}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
              >
                {PRAYER_WINDOWS.map((w) => (
                  <option key={w}>{w}</option>
                ))}
              </select>
            </div>
          </div>
        </fieldset>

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
