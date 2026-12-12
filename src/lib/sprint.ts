export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export type StepAwaySummary = {
  minutesCompleted: number;
  remainingSec: number;
  remainingMinutes: number;
};

/** Stepping away logs the full minutes actually done and keeps the rest to resume. */
export function summarizeStepAway(startSec: number, remainingSec: number): StepAwaySummary {
  const remaining = Math.min(Math.max(0, remainingSec), startSec);
  return {
    minutesCompleted: Math.floor((startSec - remaining) / 60),
    remainingSec: remaining,
    remainingMinutes: Math.ceil(remaining / 60),
  };
}

/** Honest top-bar counter: the visitor alone, or two once they are in a shared session. */
export function strivingLabel(inSession: boolean): string {
  return inSession ? "2 striving together" : "1 striving now (Open Demo)";
}

export type RoomPhase = "check-in" | "silent" | "closing";
export const CHAT_WINDOW_SEC = 120;

/** Group chat is open only for the first and last two minutes of a room sprint. */
export function roomPhase(totalSec: number, remainingSec: number): RoomPhase {
  if (totalSec - remainingSec < CHAT_WINDOW_SEC) return "check-in";
  if (remainingSec <= CHAT_WINDOW_SEC) return "closing";
  return "silent";
}
