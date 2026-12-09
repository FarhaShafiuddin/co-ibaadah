import { useEffect, useRef, useState } from "react";
import { BookOpen, Bot, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCountdown, useTimeouts } from "@/hooks/use-countdown";
import { useProgress } from "@/hooks/use-progress";
import { CIRCLES, CIRCLE_SEC, MAX_CIRCLE_SIZE, TABLE_ROLES, type Circle } from "@/lib/content";
import { summarizeStepAway, type StepAwaySummary } from "@/lib/sprint";
import { cn } from "@/lib/utils";

import { BigTimer, ChatPanel, NiyyahHonored, Panel, SessionControls, Tag, type ChatMessage } from "./shared";

export function CirclesGrid({ onJoin }: { onJoin: (circle: Circle) => void }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {CIRCLES.map((circle) => (
        <article key={circle.id} className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex flex-wrap gap-2">
            <Tag>
              <Users className="size-3" aria-hidden /> {circle.members.length}/{MAX_CIRCLE_SIZE} seats
            </Tag>
            <Tag>30 min</Tag>
          </div>
          <h3 className="mt-3 font-display text-xl font-semibold text-primary">{circle.topic}</h3>
          <p className="mt-2 grow text-sm leading-relaxed text-muted-foreground">{circle.blurb}</p>
          <Button
            onClick={() => onJoin(circle)}
            aria-label={`Join Circle: ${circle.topic}`}
            className="mt-5 self-start"
          >
            Join Circle
          </Button>
        </article>
      ))}
    </div>
  );
}

type Stage = "active" | "honored" | "done";

export function CircleSession({ circle, onExit }: { circle: Circle; onExit: () => void }) {
  const { addMinutes, honorIntention, setResume } = useProgress();
  const [stage, setStage] = useState<Stage>("active");
  const timer = useCountdown(CIRCLE_SEC, stage === "active");
  const later = useTimeouts();
  const [promptIndex, setPromptIndex] = useState(0);
  const [roles, setRoles] = useState<Record<string, string | null>>({
    Timekeeper: null,
    "Reflection Reader": circle.members[0] ?? null,
    "Dua Closer": null,
  });
  const [summary, setSummary] = useState<StepAwaySummary | null>(null);
  const nextId = useRef(2);
  const replyIndex = useRef(0);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      from: circle.members[0] ?? "Khadija",
      text: "Assalamu alaikum! I'll read the snippet aloud in my head first 🌙",
    },
  ]);

  const prompt = circle.prompts[promptIndex % circle.prompts.length] ?? "";

  useEffect(() => {
    if (stage === "active" && timer.remaining === 0) {
      addMinutes(CIRCLE_SEC / 60);
      honorIntention();
      setStage("done");
    }
  }, [stage, timer.remaining, addMinutes, honorIntention]);

  const send = (text: string) => {
    const id = nextId.current;
    nextId.current += 2;
    setMessages((m) => [...m, { id, from: "You", text }]);
    const i = replyIndex.current++;
    const from = circle.members[(i + 1) % circle.members.length] ?? "Yasmin";
    const reply = circle.replies[i % circle.replies.length] ?? "Jazakum Allahu khayran.";
    later(() => setMessages((m) => [...m, { id: id + 1, from, text: reply }]), 2000);
  };

  const toggleRole = (role: string) =>
    setRoles((r) => {
      const holder = r[role] ?? null;
      if (holder && holder !== "You") return r;
      return { ...r, [role]: holder === "You" ? null : "You" };
    });

  const stepAway = () => {
    const result = summarizeStepAway(CIRCLE_SEC, timer.remaining);
    addMinutes(result.minutesCompleted);
    honorIntention();
    setResume(
      result.remainingSec > 0
        ? {
            remainingSec: result.remainingSec,
            goal: circle.topic,
            intention: circle.topic,
            pref: "General Community",
            tag: "Stepped away from a circle",
          }
        : null,
    );
    setSummary(result);
    setStage("honored");
  };

  const leave = () => {
    if (stage === "active") addMinutes(summarizeStepAway(CIRCLE_SEC, timer.remaining).minutesCompleted);
    onExit();
  };

  if (stage === "honored" && summary) {
    return (
      <NiyyahHonored
        minutesCompleted={summary.minutesCompleted}
        remainingMinutes={summary.remainingMinutes}
        intention={circle.topic}
        notice="The circle was gently told you stepped away for life/prayer—may Allah accept your intention 🤲"
        onDone={onExit}
      />
    );
  }

  if (stage === "done") {
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-primary p-8 text-center text-primary-foreground shadow-soft">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Circle complete</p>
        <h2 className="mt-3 font-display text-3xl font-semibold">Jazakum Allahu khayran 🌙</h2>
        <p className="mt-3 text-primary-foreground/90">May what was shared in “{circle.topic}” stay with you.</p>
        <Button onClick={onExit} className="mt-6 bg-gold text-gold-foreground hover:bg-gold/90">
          Back to dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-display text-2xl font-semibold text-primary sm:text-3xl">{circle.topic}</h2>
        <Tag>
          <Users className="size-3" aria-hidden /> {circle.members.length + 1}/{MAX_CIRCLE_SIZE}
        </Tag>
      </div>

      <BigTimer remaining={timer.remaining} total={CIRCLE_SEC} label="Circle time" />

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <Panel>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-deep">
              <BookOpen className="size-4" aria-hidden /> Shared reading snippet
            </p>
            <h3 className="mt-2 font-display text-xl font-semibold text-primary">{circle.snippetTitle}</h3>
            <p className="mt-2 leading-relaxed">{circle.snippet}</p>
          </Panel>

          <Panel>
            <h3 className="font-display text-lg font-semibold text-primary">Table roles (optional)</h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-3">
              {TABLE_ROLES.map((role) => {
                const holder = roles[role] ?? null;
                const mine = holder === "You";
                return (
                  <li key={role}>
                    <button
                      type="button"
                      aria-pressed={mine}
                      disabled={holder !== null && !mine}
                      onClick={() => toggleRole(role)}
                      className={cn(
                        "w-full rounded-xl border px-3 py-2.5 text-left text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-70",
                        mine ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background hover:bg-accent",
                      )}
                    >
                      <span className="block font-semibold">{role}</span>
                      <span className="block text-xs opacity-80">
                        {mine ? "Claimed by you · tap to release" : holder ? `Claimed by ${holder}` : "Tap to claim"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl bg-primary p-5 text-primary-foreground shadow-soft">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold">
              <Bot className="size-4" aria-hidden /> AI Halaqa Facilitator
            </p>
            <p aria-live="polite" className="mt-3 font-display text-xl leading-snug">
              {prompt}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button
                onClick={() => setPromptIndex((i) => i + 1)}
                className="bg-gold text-gold-foreground hover:bg-gold/90"
              >
                Next Reflection Prompt
              </Button>
              <span className="text-xs text-primary-foreground/80">
                Prompt {(promptIndex % circle.prompts.length) + 1} of {circle.prompts.length}
              </span>
            </div>
          </div>

          <ChatPanel title="Circle discussion" messages={messages} onSend={send} />
        </div>
      </div>

      <SessionControls onStepAway={stepAway} onLeave={leave} />
    </div>
  );
}
