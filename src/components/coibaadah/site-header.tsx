import { Link } from "@tanstack/react-router";
import { ScrollText } from "lucide-react";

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
import { useProgress } from "@/hooks/use-progress";
import { ADAB_GUIDELINES } from "@/lib/content";

function CrescentMark() {
  return (
    <svg viewBox="0 0 64 64" className="size-8 shrink-0" aria-hidden>
      <rect width="64" height="64" rx="14" className="fill-teal-soft" />
      <path d="M41 46a17 17 0 1 1 0-28 14 14 0 1 0 0 28z" className="fill-gold" />
    </svg>
  );
}

export function SiteHeader() {
  const { state } = useProgress();
  return (
    <header className="z-40 bg-primary lg:sticky lg:top-0 text-primary-foreground shadow-md">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-3 lg:flex lg:gap-4">
        <Link to="/" className="flex min-w-0 items-center gap-2.5">
          <CrescentMark />
          <span className="truncate font-display text-xl font-semibold tracking-tight">
            Co<span className="text-gold">+</span>Ibaadah
          </span>
        </Link>

        <div className="lg:order-last">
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

        <div className="col-span-2 flex flex-wrap items-center gap-2 lg:ml-auto">
          <p className="inline-flex items-center gap-2 rounded-full bg-teal-soft px-3 py-1 text-xs font-medium">
            <span className="relative flex size-2">
              <span className="soft-ping absolute inline-flex size-full rounded-full bg-gold" />
              <span className="relative inline-flex size-2 rounded-full bg-gold" />
            </span>
            148 Muslims striving together right now
          </p>
          <p
            aria-label="My Niyyah & Progress"
            className="inline-flex items-center gap-2 rounded-full border border-gold/50 px-3 py-1 text-xs"
          >
            <span className="font-semibold text-gold">My Niyyah & Progress</span>
            <span className="tabular-nums">
              {state.minutes} min · {state.honored} {state.honored === 1 ? "intention" : "intentions"} honored
            </span>
          </p>
        </div>
      </div>
    </header>
  );
}
