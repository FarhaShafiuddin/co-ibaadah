import { useState, type FormEvent, type ReactNode } from "react";
import { Clock, Flag, Lock, LogOut, MapPin, PauseCircle, Send } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { REPORT_REASONS, type Person } from "@/lib/content";
import { checkMessage } from "@/lib/safety";
import { formatClock } from "@/lib/sprint";
import { cn } from "@/lib/utils";

export function Tag({ children, className }: { children: ReactNode; className?: string | undefined }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-gold/50 bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string | undefined }) {
  return (
    <section className={cn("rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-6", className)}>
      {children}
    </section>
  );
}

export function BigTimer({
  remaining,
  total,
  label,
}: {
  remaining: number;
  total: number;
  label: string;
}) {
  const pct = total > 0 ? Math.min(100, ((total - remaining) / total) * 100) : 100;
  return (
    <div className="rounded-2xl bg-primary p-6 text-center text-primary-foreground shadow-soft">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{label}</p>
      <p
        role="timer"
        aria-label={`${label}: ${formatClock(remaining)} remaining`}
        className="mt-2 font-display text-6xl font-semibold tabular-nums sm:text-7xl"
      >
        {formatClock(remaining)}
      </p>
      <Progress value={pct} className="mt-4 h-1.5 bg-teal-soft [&>div]:bg-gold" />
    </div>
  );
}

export function ProfileCard({
  person,
  intention,
  lifeStage,
  you,
}: {
  person: Person;
  intention: string;
  lifeStage?: string | undefined;
  you?: boolean | undefined;
}) {
  return (
    <div className="min-w-0 rounded-2xl bg-primary p-5 text-primary-foreground shadow-soft">
      <div className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold font-display text-lg font-semibold text-gold-foreground">
          {person.name.charAt(0).toUpperCase() || "Y"}
        </div>
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-semibold">
            {person.name} {you ? <span className="text-sm font-normal text-gold">(you)</span> : null}
          </p>
          <p className="flex items-center gap-1 truncate text-sm text-primary-foreground/80">
            <MapPin className="size-3.5 shrink-0" aria-hidden /> {person.city}
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <span className="inline-flex items-center gap-1 rounded-full bg-teal-soft px-2.5 py-1">
          <Clock className="size-3" aria-hidden /> {person.window}
        </span>
        {lifeStage && lifeStage !== person.tag ? (
          <span className="rounded-full bg-teal-soft px-2.5 py-1">{lifeStage}</span>
        ) : null}
        <span className="rounded-full bg-teal-soft px-2.5 py-1">{person.tag}</span>
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-gold">Intention</p>
      <p className="mt-1 text-sm leading-relaxed">“{intention}”</p>
    </div>
  );
}

/** Text box that refuses contact details. Used for every chat and dua field. */
export function SafeInput({
  label,
  placeholder,
  maxLength = 200,
  buttonLabel = "Send",
  locked,
  onSend,
}: {
  label: string;
  placeholder: string;
  maxLength?: number | undefined;
  buttonLabel?: string | undefined;
  locked?: string | undefined;
  onSend: (text: string) => void;
}) {
  const [text, setText] = useState("");
  const [warning, setWarning] = useState<string | null>(null);

  if (locked) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-dashed border-input bg-muted px-4 py-3 text-sm font-medium text-muted-foreground">
        <Lock className="size-4 shrink-0" aria-hidden /> {locked}
      </div>
    );
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    const result = checkMessage(trimmed, maxLength);
    if (!result.ok) {
      setWarning(result.reason);
      return;
    }
    setWarning(null);
    setText("");
    onSend(trimmed);
  };

  return (
    <form onSubmit={submit} className="space-y-2">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <Input
          aria-label={label}
          value={text}
          maxLength={maxLength}
          placeholder={placeholder}
          onChange={(e) => {
            setText(e.target.value);
            if (warning) setWarning(null);
          }}
          className="h-10 bg-background"
        />
        <Button type="submit" className="h-10">
          <Send aria-hidden /> {buttonLabel}
        </Button>
      </div>
      <div className="flex items-start justify-between gap-3 text-xs">
        {warning ? (
          <p role="alert" className="rounded-lg bg-accent px-3 py-2 font-medium text-accent-foreground">
            {warning}
          </p>
        ) : (
          <p className="text-muted-foreground">Moderated: no links, emails, @handles or phone numbers.</p>
        )}
        <span className="shrink-0 tabular-nums text-muted-foreground">
          {text.length}/{maxLength}
        </span>
      </div>
    </form>
  );
}

export type ChatMessage = { id: number; from: string; text: string };

export function ChatPanel({
  title,
  messages,
  locked,
  onSend,
}: {
  title: string;
  messages: ChatMessage[];
  locked?: string | undefined;
  onSend: (text: string) => void;
}) {
  return (
    <Panel>
      <h3 className="font-display text-lg font-semibold text-primary">{title}</h3>
      <ul aria-live="polite" className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
        {messages.map((m) => (
          <li
            key={m.id}
            className={cn(
              "rounded-xl px-3 py-2 text-sm",
              m.from === "You" ? "ml-6 bg-primary text-primary-foreground" : "mr-6 bg-muted",
            )}
          >
            <span className="font-semibold">{m.from}: </span>
            {m.text}
          </li>
        ))}
      </ul>
      <div className="mt-4">
        <SafeInput label={title} placeholder="Share a short, kind message" locked={locked} onSend={onSend} />
      </div>
    </Panel>
  );
}

export function SessionControls({
  stepAwayLabel,
  onStepAway,
  onLeave,
}: {
  stepAwayLabel?: string | undefined;
  onStepAway?: (() => void) | undefined;
  onLeave: () => void;
}) {
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState<string>(REPORT_REASONS[0]);

  const submit = (leave: boolean) => {
    setReporting(false);
    toast.success("Thank you for speaking up. Your report has been noted.");
    if (leave) onLeave();
  };

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-3">
      {onStepAway ? (
        <Button onClick={onStepAway} className="bg-gold text-gold-foreground hover:bg-gold/90">
          <PauseCircle aria-hidden /> {stepAwayLabel ?? "Step Away / Save Progress"}
        </Button>
      ) : null}
      <Button variant="outline" onClick={onLeave}>
        <LogOut aria-hidden /> Leave Session
      </Button>
      <Button
        variant="outline"
        onClick={() => setReporting(true)}
        className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
      >
        <Flag aria-hidden /> Report / Safety
      </Button>

      <Dialog open={reporting} onOpenChange={setReporting}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Report / Safety</DialogTitle>
            <DialogDescription>
              Your safety comes first. Tell us what happened—the other person is never told who reported.
            </DialogDescription>
          </DialogHeader>
          <fieldset className="space-y-2">
            <legend className="sr-only">Reason</legend>
            {REPORT_REASONS.map((r) => (
              <label
                key={r}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-border px-3 py-2 text-sm has-checked:border-gold has-checked:bg-accent"
              >
                <input
                  type="radio"
                  name="report-reason"
                  className="accent-primary"
                  checked={reason === r}
                  onChange={() => setReason(r)}
                />
                {r}
              </label>
            ))}
          </fieldset>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => submit(false)}>
              Submit report
            </Button>
            <Button variant="destructive" onClick={() => submit(true)}>
              Report and leave now
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function NiyyahHonored({
  minutesCompleted,
  remainingMinutes,
  intention,
  notice,
  onDone,
}: {
  minutesCompleted: number;
  remainingMinutes: number;
  intention: string;
  notice?: string | undefined;
  onDone: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl rounded-3xl bg-primary p-7 text-center text-primary-foreground shadow-soft sm:p-10">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Niyyah Honored</p>
      <h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">Your intention is whole 🤍</h2>
      <p className="mt-4 leading-relaxed text-primary-foreground/90">
        You completed <strong>{minutesCompleted} min</strong> before life called—and your full intention,
        “{intention}”, is honored.
      </p>
      <blockquote className="mt-5 rounded-2xl bg-teal-soft p-4 text-sm leading-relaxed">
        “Whoever intends a good deed but does not do it, Allah records it with Himself as a complete good
        deed.”
        <footer className="mt-2 text-xs text-gold">Sahih al-Bukhari & Sahih Muslim</footer>
      </blockquote>
      {notice ? <p className="mt-4 text-sm text-primary-foreground/80">{notice}</p> : null}
      <p className="mt-4 text-sm">
        {remainingMinutes > 0
          ? `Your remaining ${remainingMinutes} min are saved—resume whenever you're ready.`
          : "Nothing left to resume—well done."}
      </p>
      <Button onClick={onDone} className="mt-6 bg-gold text-gold-foreground hover:bg-gold/90">
        Back to dashboard
      </Button>
    </div>
  );
}
