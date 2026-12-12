import { useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useProgress, type Profile } from "@/hooks/use-progress";
import { GENDERS, LIFE_STAGES } from "@/lib/content";
import { LOCATION_PLACEHOLDER } from "@/lib/prayer";
import { checkMessage } from "@/lib/safety";
import { cn } from "@/lib/utils";

/** Edit Profile: wraps whatever button opens it. */
export function ProfileDialog({ children }: { children: ReactNode }) {
  const { state, setProfile } = useProgress();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Profile>(state.profile);
  const [error, setError] = useState<string | null>(null);

  const onOpenChange = (next: boolean) => {
    if (next) {
      setDraft(state.profile);
      setError(null);
    }
    setOpen(next);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const fields: [string, string, number][] = [
      ["First name", draft.name, 24],
      ["City / Town", draft.city, 60],
    ];
    for (const [label, text, max] of fields) {
      const result = checkMessage(text, max);
      if (!result.ok) {
        setError(`${label}: ${result.reason}`);
        return;
      }
    }
    setProfile({
      name: draft.name.trim(),
      city: draft.city.trim(),
      lifeStage: draft.lifeStage,
      gender: draft.gender,
    });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Edit Profile</DialogTitle>
          <DialogDescription>
            Saved on this device only. Others see just your first name, city and life stage.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="profile-name">First name</Label>
            <Input
              id="profile-name"
              value={draft.name}
              maxLength={24}
              placeholder="First name"
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
          </div>
          <fieldset className="space-y-1.5">
            <legend className="text-sm font-medium leading-none">Gender</legend>
            <div className="grid grid-cols-2 gap-2">
              {GENDERS.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={draft.gender === option}
                  onClick={() => setDraft({ ...draft, gender: option })}
                  className={cn(
                    "h-9 rounded-md border px-3 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                    draft.gender === option
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-background text-foreground hover:bg-accent",
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Used to keep Sisters Only and Brothers Only rooms safe.
            </p>
          </fieldset>
          <div className="space-y-1.5">
            <Label htmlFor="profile-city">City / Town</Label>
            <Input
              id="profile-city"
              value={draft.city}
              maxLength={60}
              placeholder={LOCATION_PLACEHOLDER}
              onChange={(e) => setDraft({ ...draft, city: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">Used for your live prayer countdown.</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="profile-stage">Life stage</Label>
            <select
              id="profile-stage"
              value={draft.lifeStage}
              onChange={(e) => setDraft({ ...draft, lifeStage: e.target.value })}
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="">Prefer not to say</option>
              {LIFE_STAGES.map((stage) => (
                <option key={stage}>{stage}</option>
              ))}
            </select>
          </div>
          {error ? (
            <p role="alert" className="rounded-lg bg-accent px-3 py-2 text-sm font-medium text-accent-foreground">
              {error}
            </p>
          ) : null}
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save profile</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
