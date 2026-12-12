import { Link } from "@tanstack/react-router";
import { Clock, Pencil, ScrollText } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { usePrayerCountdown } from "@/hooks/use-prayer-countdown";
import { useProgress } from "@/hooks/use-progress";
import { ADAB_GUIDELINES } from "@/lib/content";
import { strivingLabel } from "@/lib/sprint";
import { cn } from "@/lib/utils";

import { ProfileDialog } from "./profile-dialog";

function CrescentMark() {
  return (
    <svg viewBox="0 0 64 64" className="size-8 shrink-0" aria-hidden>
      <rect width="64" height="64" rx="14" className="fill-teal-soft" />
      <path d="M41 46a17 17 0 1 1 0-28 14 14 0 1 0 0 28z" className="fill-gold" />
    </svg>
  );
}

export function SiteHeader({ inSession }: { inSession: boolean }) {
  const { state, ready, dismissOnboarding } = useProgress();
  const prayer = usePrayerCountdown();
  const hasSavedProfile = Boolean(
    state.profile.name.trim() ||
      state.profile.city.trim() ||
      state.profile.lifeStage.trim() ||
      state.profile.gender !== "",
  );
  const showProfileCallout = !inSession && ready && !state.onboardingDismissed && !hasSavedProfile;
  return (
    <header className="relative z-40 overflow-visible bg-primary text-primary-foreground shadow-md lg:sticky lg:top-0">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5 px-4 py-3 lg:flex lg:gap-4">
        <Link to="/" className="flex min-w-0 items-center gap-2.5 lg:shrink-0">
          <CrescentMark />
          <span className="truncate whitespace-nowrap font-display text-xl font-semibold tracking-tight">
            Co<span className="text-gold">+</span>Ibaadah
          </span>
        </Link>

        <div className="shrink-0 lg:order-last">
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="border-gold/60 bg-transparent text-primary-foreground hover:bg-gold hover:text-gold-foreground"
              >
                <ScrollText aria-hidden /> Adab Guidelines
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="font-display text-2xl">Adab Guidelines</DialogTitle>
                <DialogDescription>
                  The etiquette that keeps Co+Ibaadah calm, safe and focused on worship.
                </DialogDescription>
              </DialogHeader>
              <ol className="space-y-3 text-sm leading-relaxed">
                {ADAB_GUIDELINES.map((line, i) => (
                  <li key={line} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
                    <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                      {i + 1}
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ol>
              <DialogFooter>
                <DialogClose asChild>
                  <Button>I understand</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="col-span-2 flex min-w-0 flex-wrap items-center gap-2 lg:ml-auto">
          <p
            aria-live="polite"
            className="inline-flex max-w-full items-center gap-2 rounded-full bg-teal-soft px-3 py-1 text-xs font-medium"
          >
            <span className="relative flex size-2 shrink-0">
              <span className="soft-ping absolute inline-flex size-full rounded-full bg-gold" />
              <span className="relative inline-flex size-2 rounded-full bg-gold" />
            </span>
            <span>{strivingLabel(inSession)}</span>
          </p>
          {prayer.status === "ready" || prayer.status === "loading" ? (
            <p className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-teal-soft px-3 py-1 text-xs font-medium">
              <Clock className="size-3.5 shrink-0 text-gold" aria-hidden />
              <span className="tabular-nums">{prayer.short}</span>
            </p>
          ) : (
            <ProfileDialog>
              <button
                type="button"
                className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-dashed border-gold/70 px-3 py-1 text-left text-xs font-medium hover:bg-teal-soft focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-gold"
              >
                <Clock className="size-3.5 shrink-0 text-gold" aria-hidden />
                <span className="min-w-0 break-words">{prayer.short}</span>
              </button>
            </ProfileDialog>
          )}
          <p
            aria-label="My Niyyah & Progress"
            className="inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-0.5 rounded-full border border-gold/50 px-3 py-1 text-xs"
          >
            <span className="font-semibold text-gold">My Niyyah & Progress</span>
            <span className="tabular-nums">
              {state.minutes} min · {state.honored} {state.honored === 1 ? "intention" : "intentions"} honored
            </span>
          </p>
          <div className="relative overflow-visible">
            <ProfileDialog>
              <button
                type="button"
                className={cn(
                  "inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs underline-offset-4 hover:text-gold hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-gold",
                  showProfileCallout
                    ? "bg-gold/15 font-medium text-gold ring-1 ring-[#D4AF37]/80"
                    : "text-primary-foreground/80",
                )}
              >
                <Pencil className="size-3 shrink-0" aria-hidden /> Profile
              </button>
            </ProfileDialog>
            {showProfileCallout ? (
              <div
                role="note"
                aria-label="Getting started"
                className="absolute left-0 top-full z-50 mt-2 flex w-[min(21rem,calc(100vw-2rem))] items-center justify-between gap-2.5 rounded-xl border border-[#D4AF37] bg-primary px-3 py-1.5 text-xs text-primary-foreground shadow-lg motion-safe:transition-opacity motion-safe:duration-200 motion-reduce:transition-none sm:w-max sm:max-w-sm"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute -top-1.5 left-5 size-3 rotate-45 border-l border-t border-[#D4AF37] bg-primary"
                />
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
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
