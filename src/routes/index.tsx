import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Lock, PlayCircle, ShieldCheck } from "lucide-react";
import { z } from "zod";

import { BuddySession, type BuddySessionData } from "@/components/coibaadah/buddy-session";
import { BuddySetup, type BuddySetupValues } from "@/components/coibaadah/buddy-setup";
import { CircleSession, CirclesGrid } from "@/components/coibaadah/circles";
import { RoomSession, RoomsGrid } from "@/components/coibaadah/rooms";
import { SiteHeader } from "@/components/coibaadah/site-header";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProgress } from "@/hooks/use-progress";
import {
  GENDER_REQUIRED_HINT,
  ROOM_PREFS,
  matchBuddy,
  roomAccess,
  type Circle,
  type Room,
  type RoomPref,
} from "@/lib/content";

const TABS = ["buddy", "rooms", "circles"] as const;
type TabId = (typeof TABS)[number];

const title = "Co+Ibaadah — Never strive alone this Ramadan";
const description =
  "Silent worship sprints with a buddy, quiet group focus rooms and guided reflection circles—warm accountability for Ramadan, with safety built in.";

export const Route = createFileRoute("/")({
  validateSearch: z.object({ tab: z.string().optional() }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Session =
  | { kind: "buddy"; id: number; data: BuddySessionData }
  | { kind: "room"; id: number; room: Room; startSec: number }
  | { kind: "circle"; id: number; circle: Circle };

function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { state, setPledged, setResume } = useProgress();
  const [session, setSession] = useState<Session | null>(null);
  const [pending, setPending] = useState<Session | null>(null);
  const [choosingRoom, setChoosingRoom] = useState(false);

  const tab: TabId = TABS.find((t) => t === search.tab) ?? "buddy";

  const start = (next: Session) => {
    if (next.kind === "buddy" && next.data.resumed) setResume(null);
    setSession(next);
    window.scrollTo({ top: 0 });
  };
  // The adab pledge is required once, before the very first sprint, room or circle.
  const begin = (next: Session) => (state.pledged ? start(next) : setPending(next));

  const findBuddy = (setup: BuddySetupValues) => {
    if (!roomAccess(setup.pref, state.profile.gender).allowed) return;
    begin({
      kind: "buddy",
      id: Date.now(),
      data: {
        setup,
        buddy: matchBuddy(setup.pref, Date.now()),
        startSec: setup.duration * 60,
        resumed: false,
      },
    });
  };

  const resume = state.resume;
  // Room preference is never remembered, so resuming asks for it again.
  const resumeSprint = (pref: RoomPref) => {
    if (!roomAccess(pref, state.profile.gender).allowed) return;
    setChoosingRoom(false);
    if (!resume) return;
    begin({
      kind: "buddy",
      id: Date.now(),
      data: {
        setup: {
          duration: Math.ceil(resume.remainingSec / 60),
          goal: resume.goal,
          pref,
          tag: resume.tag,
          intention: resume.intention,
        },
        buddy: matchBuddy(pref, Date.now()),
        startSec: resume.remainingSec,
        resumed: true,
      },
    });
  };

  const exit = () => {
    setSession(null);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader inSession={session !== null} />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:pt-8">
        {session ? (
          <div key={session.id}>
            {session.kind === "buddy" ? <BuddySession session={session.data} onExit={exit} /> : null}
            {session.kind === "room" ? (
              <RoomSession room={session.room} startSec={session.startSec} onExit={exit} />
            ) : null}
            {session.kind === "circle" ? <CircleSession circle={session.circle} onExit={exit} /> : null}
          </div>
        ) : (
          <>
            <section className="relative overflow-hidden rounded-3xl bg-primary px-6 py-10 text-primary-foreground shadow-soft sm:px-12 sm:py-16">
              <div
                aria-hidden
                className="absolute -right-16 -top-20 size-72 rounded-full border-[28px] border-gold/20"
              />
              <div
                aria-hidden
                className="absolute -bottom-24 right-24 size-48 rounded-full border-[18px] border-gold/10"
              />
              <p className="relative text-xs font-semibold uppercase tracking-[0.3em] text-gold">
                Ramadan companionship
              </p>
              <h1 className="relative mt-3 max-w-2xl font-display text-5xl font-semibold leading-[1.05] tracking-tight sm:text-7xl">
                Never strive alone.
              </h1>
              <p className="relative mt-5 max-w-2xl text-base leading-relaxed text-primary-foreground/90 sm:text-lg">
                Overcome worship isolation during Ramadan and beyond—co-focus in silent worship sprints with
                supportive human accountability, or join guided reflection circles.
              </p>
              <p className="relative mt-6 inline-flex items-center gap-2 text-sm text-primary-foreground/80">
                <ShieldCheck className="size-4 text-gold" aria-hidden /> No open chat during focus. No contact
                details, ever.
              </p>
            </section>

            {resume ? (
              <section
                aria-label="Resume sprint"
                className="mt-6 grid gap-4 rounded-2xl border-2 border-gold bg-accent p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gold-deep">
                    Saved for you, with no guilt
                  </p>
                  <p className="mt-1 font-display text-xl font-semibold text-primary">
                    Pick up right where you left off
                  </p>
                  <p className="mt-1 text-sm text-foreground/80">
                    {resume.goal} · “{resume.intention}”
                  </p>
                </div>
                <Button size="lg" onClick={() => setChoosingRoom(true)} className="h-12 text-base">
                  <PlayCircle aria-hidden /> Resume Remaining {Math.ceil(resume.remainingSec / 60)} Mins
                </Button>
              </section>
            ) : null}

            <Tabs
              value={tab}
              onValueChange={(value) =>
                void navigate({ to: ".", search: (prev) => ({ ...prev, tab: value }), replace: true, resetScroll: false })
              }
              className="mt-8"
            >
              <TabsList className="grid h-auto w-full grid-cols-3 gap-1 rounded-2xl bg-secondary p-1.5">
                {(
                  [
                    ["buddy", "Buddy Match", "1-on-1 Silent Buddy Match"],
                    ["rooms", "Quiet Rooms", "Quiet Group Focus Rooms"],
                    ["circles", "Circles", "Guided Book & Topic Circles"],
                  ] as const
                ).map(([id, short, full]) => (
                  <TabsTrigger
                    key={id}
                    value={id}
                    aria-label={full}
                    className="h-auto whitespace-normal rounded-xl py-2.5 text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                  >
                    <span className="sm:hidden">{short}</span>
                    <span className="hidden sm:inline">{full}</span>
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value="buddy" className="mt-5">
                <BuddySetup onFind={findBuddy} />
              </TabsContent>
              <TabsContent value="rooms" className="mt-5">
                <RoomsGrid
                  onJoin={(room, startSec) => {
                    if (!roomAccess(room.pref, state.profile.gender).allowed) return;
                    begin({ kind: "room", id: Date.now(), room, startSec });
                  }}
                />
              </TabsContent>
              <TabsContent value="circles" className="mt-5">
                <CirclesGrid onJoin={(circle) => begin({ kind: "circle", id: Date.now(), circle })} />
              </TabsContent>
            </Tabs>
          </>
        )}
      </main>

      <Dialog open={choosingRoom} onOpenChange={setChoosingRoom}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Choose your room</DialogTitle>
            <DialogDescription>
              Pick who you'd like to strive alongside for your remaining{" "}
              {resume ? Math.ceil(resume.remainingSec / 60) : 0} minutes.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            {ROOM_PREFS.map((pref) => {
              const access = roomAccess(pref, state.profile.gender);
              const disabled = !access.allowed;
              const label =
                !access.allowed && state.profile.gender !== "" ? access.reason : pref;
              return (
                <Button
                  key={pref}
                  variant="outline"
                  size="lg"
                  disabled={disabled}
                  title={disabled ? access.reason : undefined}
                  onClick={() => resumeSprint(pref)}
                >
                  {disabled ? <Lock className="size-4" aria-hidden /> : null}
                  {label}
                </Button>
              );
            })}
            {state.profile.gender === "" ? (
              <p className="pt-1 text-xs text-muted-foreground">{GENDER_REQUIRED_HINT}</p>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={pending !== null} onOpenChange={(open) => (open ? undefined : setPending(null))}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Ramadan Adab Pledge</DialogTitle>
            <DialogDescription>One tap, once—before you enter a shared space of worship.</DialogDescription>
          </DialogHeader>
          <p className="rounded-2xl bg-primary p-5 text-center font-display text-xl leading-snug text-primary-foreground">
            “I commit to sincerity, respect, and keeping this space focused on worship.”
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setPending(null)}>
              Not now
            </Button>
            <Button
              className="bg-gold text-gold-foreground hover:bg-gold/90"
              onClick={() => {
                if (!pending) return;
                setPledged();
                start(pending);
                setPending(null);
              }}
            >
              I pledge 🤍
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
