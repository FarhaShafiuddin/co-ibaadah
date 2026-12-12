import { useEffect, useRef, useState } from "react";
import { Heart, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useCountdown, useTimeouts } from "@/hooks/use-countdown";
import { usePrayerCountdown } from "@/hooks/use-prayer-countdown";
import { useProgress } from "@/hooks/use-progress";
import {
  BUDDY_DUA_REQUESTS,
  GREETINGS,
  PULSES,
  SIMULATED_PULSES,
  TIRED_PULSE,
  buddyIntention,
  pronoun,
  type Person,
} from "@/lib/content";
import { formatClock, summarizeStepAway, type StepAwaySummary } from "@/lib/sprint";
import { cn } from "@/lib/utils";

import type { BuddySetupValues } from "./buddy-setup";
import { BigTimer, NiyyahHonored, Panel, ProfileCard, SafeInput, SessionControls } from "./shared";

export type BuddySessionData = {
  setup: BuddySetupValues;
  buddy: Person;
  startSec: number;
  resumed: boolean;
};

type Stage = "warmup" | "active" | "honored" | "closing";
type FeedItem = { id: number; from: "you" | "buddy" | "system"; text: string };

export function BuddySession({ session, onExit }: { session: BuddySessionData; onExit: () => void }) {
  const { setup, buddy, startSec } = session;
  const { state, addMinutes, honorIntention, setResume, toggleFavorite } = useProgress();
  const [stage, setStage] = useState<Stage>(session.resumed ? "active" : "warmup");
  const warmup = useCountdown(60, stage === "warmup");
  const timer = useCountdown(startSec, stage === "active");
  const later = useTimeouts();
  const prayer = usePrayerCountdown();

  const [greeting, setGreeting] = useState<string | null>(null);
  const [buddyGreeting, setBuddyGreeting] = useState<string | null>(null);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const nextId = useRef(1);
  const [simIndex, setSimIndex] = useState(0);
  const [buddyTired, setBuddyTired] = useState(false);
  const [boost, setBoost] = useState<string | null>(null);
  const [summary, setSummary] = useState<StepAwaySummary | null>(null);
  const [myDua, setMyDua] = useState<string | null>(null);
  const [buddyAmeen, setBuddyAmeen] = useState(false);
  const [saidAmeen, setSaidAmeen] = useState(false);

  const me: Person = {
    name: state.profile.name.trim() || "You",
    city: state.profile.city.trim() || "Location not set",
    window: prayer.status === "ready" || prayer.status === "empty" ? prayer.text : prayer.short,
    tag: setup.tag,
  };
  const theirIntention = buddyIntention(setup.goal);
  const buddyId = `${buddy.name}-${buddy.city}`;
  const isFavorite = state.favorites.includes(buddyId);
  const buddyDua =
    BUDDY_DUA_REQUESTS[buddy.name.length % BUDDY_DUA_REQUESTS.length] ?? BUDDY_DUA_REQUESTS[0];

  const push = (from: FeedItem["from"], text: string) => {
    const id = nextId.current++;
    setFeed((items) => [{ id, from, text }, ...items].slice(0, 12));
  };

  useEffect(() => {
    if (stage === "warmup" && warmup.remaining === 0) setStage("active");
  }, [stage, warmup.remaining]);

  useEffect(() => {
    if (stage === "active" && timer.remaining === 0) {
      addMinutes(startSec / 60);
      honorIntention();
      setStage("closing");
    }
  }, [stage, timer.remaining, startSec, addMinutes, honorIntention]);

  const greet = (text: string) => {
    setGreeting(text);
    const reply = GREETINGS.find((g) => g !== text) ?? GREETINGS[0];
    later(() => setBuddyGreeting(reply), 1200);
  };

  const sendPulse = (text: string) => {
    push("you", text);
    if (text === TIRED_PULSE) {
      later(() => {
        const message = `${buddy.name} sent a prayer for your strength`;
        setBoost(message);
        push("buddy", `${message} 🤲`);
        later(() => setBoost(null), 7000);
      }, 1500);
    }
  };

  const simulateBuddy = () => {
    const text = SIMULATED_PULSES[simIndex % SIMULATED_PULSES.length] ?? SIMULATED_PULSES[0];
    setSimIndex((i) => i + 1);
    push("buddy", text);
    if (text === TIRED_PULSE) setBuddyTired(true);
  };

  const sendBoost = () => {
    setBuddyTired(false);
    push("you", `You sent a prayer for ${buddy.name}'s strength 🤲`);
    later(() => push("system", `${buddy.name} felt your dua boost and is back to it 💛`), 1200);
  };

  const stepAway = () => {
    const result = summarizeStepAway(startSec, timer.remaining);
    addMinutes(result.minutesCompleted);
    honorIntention();
    setResume(
      result.remainingSec > 0
        ? {
            remainingSec: result.remainingSec,
            goal: setup.goal,
            intention: setup.intention,
            tag: setup.tag,
          }
        : null,
    );
    setSummary(result);
    setStage("honored");
  };

  const leave = () => {
    if (stage === "active") addMinutes(summarizeStepAway(startSec, timer.remaining).minutesCompleted);
    onExit();
  };

  if (stage === "honored" && summary) {
    return (
      <NiyyahHonored
        minutesCompleted={summary.minutesCompleted}
        remainingMinutes={summary.remainingMinutes}
        intention={setup.intention}
        notice={`${buddy.name} was gently told: “Stepped away for life/prayer—may Allah accept ${pronoun(setup.pref)} intention 🤲”`}
        onDone={onExit}
      />
    );
  }

  if (stage === "warmup") {
    return (
      <div className="space-y-5">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-deep">
            Salaam & Intention warm-up
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-primary sm:text-4xl">
            You're matched with {buddy.name}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Sprint begins in{" "}
            <span role="timer" className="font-semibold tabular-nums text-foreground">
              {formatClock(warmup.remaining)}
            </span>{" "}
            · {setup.duration} min · {setup.goal} · {setup.pref}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <ProfileCard person={me} intention={setup.intention} lifeStage={state.profile.lifeStage} you />
          <ProfileCard person={buddy} intention={theirIntention} />
        </div>

        <Panel>
          <h3 className="font-display text-lg font-semibold text-primary">Send a warm greeting</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {GREETINGS.map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={greeting === g}
                onClick={() => greet(g)}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                  greeting === g
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input bg-background hover:bg-accent",
                )}
              >
                {g}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="mt-3 space-y-1 text-sm">
            {greeting ? <p className="text-muted-foreground">You: {greeting}</p> : null}
            {buddyGreeting ? (
              <p className="font-medium text-primary">
                {buddy.name}: {buddyGreeting}
              </p>
            ) : null}
          </div>
          <Button
            size="lg"
            onClick={() => setStage("active")}
            className="mt-5 h-12 bg-gold text-base text-gold-foreground hover:bg-gold/90"
          >
            Start Sprint Now
          </Button>
        </Panel>

        <SessionControls onLeave={leave} />
      </div>
    );
  }

  if (stage === "closing") {
    return (
      <div className="space-y-5">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-deep">
            Closing dua & gratitude
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-primary sm:text-4xl">
            Alhamdulillah—sprint complete 🌙
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { who: me.name, intention: setup.intention },
            { who: buddy.name, intention: theirIntention },
          ].map((c) => (
            <div key={c.who} className="rounded-2xl bg-primary p-5 text-primary-foreground shadow-soft">
              <p className="flex items-center gap-2 font-display text-lg font-semibold">
                <Sparkles className="size-4 text-gold" aria-hidden /> {c.who}
              </p>
              <p className="mt-1 text-sm text-gold">
                {Math.round(startSec / 60)} min · {setup.goal}
              </p>
              <p className="mt-3 text-sm leading-relaxed">“{c.intention}” — intention honored ✓</p>
            </div>
          ))}
        </div>

        <Panel>
          <h3 className="font-display text-lg font-semibold text-primary">Specific dua exchange</h3>
          <div className="mt-3 rounded-xl bg-muted p-4">
            <p className="text-sm">
              <span className="font-semibold">{buddy.name} asks: </span>
              {buddyDua}
            </p>
            <Button
              aria-pressed={saidAmeen}
              onClick={() => setSaidAmeen(true)}
              className={cn(
                "mt-3",
                saidAmeen
                  ? "bg-gold text-gold-foreground hover:bg-gold"
                  : "bg-primary text-primary-foreground",
              )}
            >
              Said Ameen for You 🤲
            </Button>
            {saidAmeen ? (
              <p className="mt-2 text-xs text-muted-foreground">{buddy.name} knows you said Ameen.</p>
            ) : null}
          </div>

          <div className="mt-4">
            <p className="mb-2 text-sm font-semibold">Your dua request for {buddy.name}</p>
            {myDua ? (
              <div aria-live="polite" className="rounded-xl bg-muted p-4 text-sm">
                <p>
                  <span className="font-semibold">You asked: </span>
                  {myDua}
                </p>
                <p className="mt-2 font-medium text-primary">
                  {buddyAmeen ? `${buddy.name}: Said Ameen for You 🤲` : `Sending to ${buddy.name}…`}
                </p>
              </div>
            ) : (
              <SafeInput
                label="Your dua request"
                placeholder="e.g. Please make dua for my mother's health"
                maxLength={100}
                buttonLabel="Share dua"
                onSend={(text) => {
                  setMyDua(text);
                  later(() => setBuddyAmeen(true), 1500);
                }}
              />
            )}
          </div>
        </Panel>

        <Panel className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <div className="min-w-0">
            <label htmlFor="favorite-buddy" className="flex items-center gap-2 font-semibold">
              <Heart className={cn("size-4 shrink-0", isFavorite && "fill-gold text-gold-deep")} aria-hidden />
              Favorite Buddy
            </label>
            <p className="mt-1 text-sm text-muted-foreground">
              Prioritizes {buddy.name} in future matches. No contact details are ever shared.
            </p>
          </div>
          <Switch
            id="favorite-buddy"
            checked={isFavorite}
            onCheckedChange={() => toggleFavorite(buddyId)}
          />
        </Panel>

        <div className="flex flex-wrap gap-2">
          <Button size="lg" onClick={onExit}>
            Back to dashboard
          </Button>
        </div>
        <SessionControls onLeave={onExit} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <BigTimer remaining={timer.remaining} total={startSec} label={`Silent sprint with ${buddy.name}`} />

      {boost ? (
        <p
          role="status"
          className="glow-gold rounded-2xl bg-gold px-5 py-4 text-center font-display text-lg font-semibold text-gold-foreground"
        >
          🤲 {boost}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { who: `${me.name} (you)`, intention: setup.intention },
          { who: buddy.name, intention: theirIntention },
        ].map((c) => (
          <Panel key={c.who} className="p-4 sm:p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-deep">{c.who}</p>
            <p className="mt-1 leading-relaxed">“{c.intention}”</p>
          </Panel>
        ))}
      </div>

      <Panel>
        <h3 className="font-display text-lg font-semibold text-primary">Live human pulse</h3>
        <p className="text-sm text-muted-foreground">One tap lets {buddy.name} know where you are—no typing.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {PULSES.map((p) => (
            <Button
              key={p}
              variant="outline"
              onClick={() => sendPulse(p)}
              className="h-auto justify-start whitespace-normal py-2.5 text-left"
            >
              {p}
            </Button>
          ))}
        </div>

        {buddyTired ? (
          <div className="mt-4 rounded-xl bg-accent p-4">
            <p className="text-sm font-medium text-accent-foreground">{buddy.name} is feeling tired.</p>
            <Button
              onClick={sendBoost}
              className="glow-gold mt-2 bg-gold text-gold-foreground hover:bg-gold/90"
            >
              Send Dua Boost 🤲
            </Button>
          </div>
        ) : null}

        <ul aria-live="polite" aria-label="Pulse updates" className="mt-4 space-y-2">
          {feed.length === 0 ? (
            <li className="text-sm text-muted-foreground">Pulses from you and {buddy.name} appear here.</li>
          ) : (
            feed.map((item) => (
              <li
                key={item.id}
                className={cn(
                  "rounded-xl px-3 py-2 text-sm",
                  item.from === "you" ? "bg-primary text-primary-foreground" : "bg-muted",
                )}
              >
                <span className="font-semibold">
                  {item.from === "you" ? "You" : item.from === "buddy" ? buddy.name : "Update"}:{" "}
                </span>
                {item.text}
              </li>
            ))
          )}
        </ul>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
          <Button variant="secondary" onClick={simulateBuddy}>
            Simulate Buddy Pulse
          </Button>
          <Button variant="ghost" onClick={() => timer.setRemaining(Math.min(5, timer.remaining))}>
            Demo: jump to final 5 seconds
          </Button>
        </div>
      </Panel>

      <SessionControls stepAwayLabel="Life Called / Save Progress" onStepAway={stepAway} onLeave={leave} />
    </div>
  );
}
