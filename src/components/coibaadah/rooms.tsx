import { useEffect, useRef, useState } from "react";
import { Lock, MessageCircle, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCountdown, useTimeouts } from "@/hooks/use-countdown";
import { useProgress } from "@/hooks/use-progress";
import { MAX_ROOM_SIZE, PULSES, ROOMS, roomAccess, type Room } from "@/lib/content";
import { formatClock, roomPhase, summarizeStepAway, type RoomPhase, type StepAwaySummary } from "@/lib/sprint";

import { ProfileDialog } from "./profile-dialog";
import { BigTimer, ChatPanel, NiyyahHonored, Panel, SessionControls, Tag, type ChatMessage } from "./shared";

const PHASE_LABEL: Record<RoomPhase, string> = {
  "check-in": "Salaam & Intention Check-In",
  silent: "Silent Focus Mode Active",
  closing: "Closing Dua & Reflection",
};

function liveRemaining(room: Room, elapsed: number): number {
  return room.totalSec - ((room.totalSec - room.remainingSec + elapsed) % room.totalSec);
}

export function RoomsGrid({ onJoin }: { onJoin: (room: Room, remainingSec: number) => void }) {
  const { state } = useProgress();
  const gender = state.profile.gender;
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const id = window.setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {ROOMS.map((room) => {
        const remaining = liveRemaining(room, elapsed);
        const phase = roomPhase(room.totalSec, remaining);
        const access = roomAccess(room.pref, gender);
        return (
          <article key={room.id} className="flex flex-col rounded-2xl bg-primary p-5 text-primary-foreground shadow-soft">
            <div className="flex flex-wrap items-center gap-2">
              <Tag className="border-gold bg-gold text-gold-foreground">{room.pref}</Tag>
              <span className="inline-flex items-center gap-1 text-xs text-primary-foreground/80">
                <Users className="size-3.5" aria-hidden /> {room.participants.length}/{MAX_ROOM_SIZE} striving
              </span>
            </div>
            <h3 className="mt-3 font-display text-xl font-semibold">{room.theme}</h3>
            <p className="mt-2 flex items-baseline gap-2">
              <span role="timer" className="font-display text-3xl font-semibold tabular-nums text-gold">
                {formatClock(remaining)}
              </span>
              <span className="text-xs text-primary-foreground/80">left · {PHASE_LABEL[phase]}</span>
            </p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {room.participants.map((p) => (
                <li key={p.name} className="rounded-full bg-teal-soft px-2.5 py-1 text-xs">
                  {p.city} · {p.window}
                </li>
              ))}
            </ul>
            {access.allowed ? (
              <Button
                onClick={() => onJoin(room, remaining)}
                aria-label={`Join Quiet Room: ${room.theme}`}
                className="mt-5 self-start bg-gold text-gold-foreground hover:bg-gold/90"
              >
                Join Quiet Room
              </Button>
            ) : (
              <div className="mt-5 space-y-2">
                <Button
                  type="button"
                  disabled
                  title={access.reason}
                  aria-label={`${room.theme}: ${access.reason}`}
                  className="self-start bg-teal-soft text-primary-foreground/80 disabled:opacity-75"
                >
                  <Lock className="size-3.5" aria-hidden />
                  {gender === "" ? "Join Quiet Room" : access.reason}
                </Button>
                {gender === "" ? (
                  <p className="text-xs text-primary-foreground/80">
                    {access.reason}{" "}
                    <ProfileDialog>
                      <button
                        type="button"
                        className="font-semibold text-gold underline underline-offset-4 hover:text-gold/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-gold"
                      >
                        Edit Profile
                      </button>
                    </ProfileDialog>
                  </p>
                ) : null}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

type Stage = "active" | "honored" | "done";

export function RoomSession({
  room,
  startSec,
  onExit,
}: {
  room: Room;
  startSec: number;
  onExit: () => void;
}) {
  const { addMinutes, honorIntention, setResume } = useProgress();
  const [stage, setStage] = useState<Stage>("active");
  const timer = useCountdown(startSec, stage === "active");
  const later = useTimeouts();
  const [override, setOverride] = useState<"open" | "silent" | null>(null);
  const [summary, setSummary] = useState<StepAwaySummary | null>(null);
  const [pulses, setPulses] = useState<Record<string, string>>({});
  const nextId = useRef(3);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const [a, b] = room.participants;
    return [
      { id: 1, from: a?.name ?? "Noor", text: "Assalamu alaikum everyone 🌙 Intention: one juz, in sha Allah." },
      { id: 2, from: b?.name ?? "Omar", text: "Wa alaikum assalam! Mine is adhkar with presence." },
    ];
  });

  const phase = roomPhase(room.totalSec, timer.remaining);
  const chatOpen = override ? override === "open" : phase !== "silent";
  const chatTitle =
    phase === "closing" || (phase === "silent" && timer.remaining < room.totalSec / 2)
      ? PHASE_LABEL.closing
      : PHASE_LABEL["check-in"];

  // Ambient progress pulses from the other people in the room.
  useEffect(() => {
    if (stage !== "active") return;
    const id = window.setInterval(() => {
      const person = room.participants[Math.floor(Math.random() * room.participants.length)];
      const pulse = PULSES[Math.floor(Math.random() * (PULSES.length - 1))];
      if (person && pulse) setPulses((p) => ({ ...p, [person.name]: pulse }));
    }, 6000);
    return () => window.clearInterval(id);
  }, [stage, room.participants]);

  useEffect(() => {
    if (stage === "active" && timer.remaining === 0) {
      addMinutes(startSec / 60);
      honorIntention();
      setStage("done");
    }
  }, [stage, timer.remaining, startSec, addMinutes, honorIntention]);

  const send = (text: string) => {
    const id = nextId.current;
    nextId.current += 2;
    setMessages((m) => [...m, { id, from: "You", text }]);
    const replier = room.participants[2] ?? room.participants[0];
    later(
      () => setMessages((m) => [...m, { id: id + 1, from: replier?.name ?? "Noor", text: "Ameen, may Allah accept 🤍" }]),
      1800,
    );
  };

  const stepAway = () => {
    const result = summarizeStepAway(startSec, timer.remaining);
    addMinutes(result.minutesCompleted);
    honorIntention();
    setResume(
      result.remainingSec > 0
        ? {
            remainingSec: result.remainingSec,
            goal: room.theme,
            intention: room.theme,
            tag: "Stepped away from a quiet room",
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
        intention={room.theme}
        notice="The room was gently told you stepped away for life/prayer—may Allah accept your intention 🤲"
        onDone={onExit}
      />
    );
  }

  if (stage === "done") {
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-primary p-8 text-center text-primary-foreground shadow-soft">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Room sprint complete</p>
        <h2 className="mt-3 font-display text-3xl font-semibold">Alhamdulillah 🌙</h2>
        <p className="mt-3 text-primary-foreground/90">
          You strove alongside {room.participants.length} others in “{room.theme}”. May Allah accept from all of
          you.
        </p>
        <Button onClick={onExit} className="mt-6 bg-gold text-gold-foreground hover:bg-gold/90">
          Back to dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-display text-2xl font-semibold text-primary sm:text-3xl">{room.theme}</h2>
        <Tag>{room.pref}</Tag>
        <Tag>
          <Users className="size-3" aria-hidden /> {room.participants.length + 1}/{MAX_ROOM_SIZE}
        </Tag>
      </div>

      <BigTimer remaining={timer.remaining} total={room.totalSec} label="Shared focus timer" />

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-3">
        <p role="status" className="flex items-center gap-2 text-sm font-semibold text-primary">
          {chatOpen ? <MessageCircle className="size-4" aria-hidden /> : <Lock className="size-4" aria-hidden />}
          {chatOpen ? `2-minute Open Chat: ${chatTitle}` : "Silent Focus Mode Active"}
        </p>
        <Button
          variant="secondary"
          size="sm"
          className="ml-auto"
          onClick={() => setOverride(chatOpen ? "silent" : "open")}
        >
          Demo: preview {chatOpen ? "Silent Focus" : "2-min Open Chat"}
        </Button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Panel>
          <h3 className="font-display text-lg font-semibold text-primary">Striving with you</h3>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {room.participants.map((p) => (
              <li key={p.name} className="rounded-xl bg-muted p-3">
                <p className="font-semibold">{p.name}</p>
                <p className="text-xs text-muted-foreground">
                  {p.city} · {p.window}
                </p>
                <p className="mt-2 text-sm text-primary">{pulses[p.name] ?? "In quiet focus 🌙"}</p>
              </li>
            ))}
          </ul>
        </Panel>

        <ChatPanel
          title={chatTitle}
          messages={messages}
          locked={chatOpen ? undefined : "Silent Focus Mode Active — chat reopens for the last 2 minutes"}
          onSend={send}
        />
      </div>

      <SessionControls onStepAway={stepAway} onLeave={leave} />
    </div>
  );
}
