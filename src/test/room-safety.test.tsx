import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { BuddySetup } from "@/components/coibaadah/buddy-setup";
import { RoomsGrid } from "@/components/coibaadah/rooms";
import { SiteHeader } from "@/components/coibaadah/site-header";
import { ProgressProvider } from "@/hooks/use-progress";
import { GENDERS, GENDER_REQUIRED_HINT, matchBuddy, roomAccess } from "@/lib/content";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a {...props}>{children}</a>
  ),
}));

function renderWithProviders(ui: React.ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <ProgressProvider>{ui}</ProgressProvider>
    </QueryClientProvider>,
  );
}

describe("gender-based room-entry safety", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("allows only Female or Male gender options", () => {
    expect(GENDERS).toEqual(["Female", "Male"]);
  });

  it("enforces roomAccess rules for Female, Male, and unset gender", () => {
    expect(roomAccess("Sisters Only", "Female")).toEqual({ allowed: true });
    expect(roomAccess("General Community", "Female")).toEqual({ allowed: true });
    expect(roomAccess("Brothers Only", "Female")).toEqual({
      allowed: false,
      reason: "Brothers Only room",
    });

    expect(roomAccess("Brothers Only", "Male")).toEqual({ allowed: true });
    expect(roomAccess("General Community", "Male")).toEqual({ allowed: true });
    expect(roomAccess("Sisters Only", "Male")).toEqual({
      allowed: false,
      reason: "Sisters Only room",
    });

    expect(roomAccess("General Community", "")).toEqual({ allowed: true });
    expect(roomAccess("Sisters Only", "")).toEqual({
      allowed: false,
      reason: GENDER_REQUIRED_HINT,
    });
    expect(roomAccess("Brothers Only", "")).toEqual({
      allowed: false,
      reason: GENDER_REQUIRED_HINT,
    });
  });

  it("pairs Sisters Only with Sister personas and Brothers Only with Brother personas", () => {
    const sisterNames = new Set(["Sara", "Maryam", "Aisha"]);
    const brotherNames = new Set(["Yusuf", "Bilal", "Hamza"]);

    for (let seed = 0; seed < 12; seed += 1) {
      expect(sisterNames.has(matchBuddy("Sisters Only", seed).name)).toBe(true);
      expect(brotherNames.has(matchBuddy("Brothers Only", seed).name)).toBe(true);
    }
  });

  it("enforces room rules and persists gender from the Ibadah Profile Card in BuddySetup", () => {
    const onFind = vi.fn();
    renderWithProviders(<BuddySetup onFind={onFind} />);

    // Unset gender: gender-specific rooms disabled with hint, General Community enabled.
    expect(screen.getByRole("button", { name: "Sisters Only" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Brothers Only" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "General Community" })).toBeEnabled();
    expect(screen.getByText(GENDER_REQUIRED_HINT)).toBeInTheDocument();

    // Select Female: Sisters Only enabled, Brothers Only disabled with clear label.
    fireEvent.click(screen.getByRole("button", { name: "Female" }));
    expect(screen.getByRole("button", { name: "Sisters Only" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "General Community" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Brothers Only room" })).toBeDisabled();

    const storedAfterFemale = JSON.parse(window.localStorage.getItem("coibaadah:v1") ?? "{}");
    expect(storedAfterFemale.profile?.gender).toBe("Female");

    // Pick Sisters Only, then switch to Male -> Sisters Only becomes disabled and cleared.
    fireEvent.click(screen.getByRole("button", { name: "Sisters Only" }));
    expect(screen.getByRole("button", { name: "Sisters Only" })).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: "Male" }));
    expect(screen.getByRole("button", { name: "Sisters Only room" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Brothers Only" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Brothers Only" })).toHaveAttribute("aria-pressed", "false");
  });

  it("enforces room-entry rules in Quiet Group Focus Rooms", () => {
    const onJoin = vi.fn();

    // Unset gender: Sisters Only & Brothers Only rooms disabled with hint.
    const { unmount } = renderWithProviders(<RoomsGrid onJoin={onJoin} />);
    expect(
      screen.getByRole("button", {
        name: `Pre-Fajr Qiyam & Suhoor Sprint: ${GENDER_REQUIRED_HINT}`,
      }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", {
        name: `After-Taraweeh Dua & Istighfar: ${GENDER_REQUIRED_HINT}`,
      }),
    ).toBeDisabled();
    expect(screen.getByRole("button", { name: "Join Quiet Room: Post-Asr Quran & Adhkar" })).toBeEnabled();
    unmount();

    // Female: Sisters Only enabled, Brothers Only disabled with "Brothers Only room".
    window.localStorage.setItem(
      "coibaadah:v1",
      JSON.stringify({
        date: new Date().toDateString(),
        profile: { name: "Amina", city: "Chicago, IL", lifeStage: "", gender: "Female" },
      }),
    );
    renderWithProviders(<RoomsGrid onJoin={onJoin} />);
    expect(
      screen.getByRole("button", { name: "Join Quiet Room: Pre-Fajr Qiyam & Suhoor Sprint" }),
    ).toBeEnabled();
    expect(
      screen.getByRole("button", { name: "After-Taraweeh Dua & Istighfar: Brothers Only room" }),
    ).toBeDisabled();
  });

  it("shows the first-time Profile callout bubble in the top navbar and gold highlight on Profile Card until dismissed", () => {
    const onFind = vi.fn();
    const { unmount } = renderWithProviders(
      <>
        <SiteHeader inSession={false} />
        <BuddySetup onFind={onFind} />
      </>,
    );

    const profileCard = screen.getByLabelText("Your Human Profile Card");
    expect(screen.getByRole("button", { name: "Profile" })).toBeInTheDocument();
    expect(
      screen.getByText("Start here: Set up your profile, then choose a session below."),
    ).toBeInTheDocument();
    expect(profileCard.className).toContain("ring-2");
    expect(profileCard.className).toContain("ring-[#D4AF37]/70");

    // Dismissing via "Got it" hides the bubble, removes the ring, and persists in localStorage.
    fireEvent.click(screen.getByRole("button", { name: "Got it" }));
    expect(
      screen.queryByText("Start here: Set up your profile, then choose a session below."),
    ).not.toBeInTheDocument();
    expect(profileCard.className).not.toContain("ring-[#D4AF37]/70");
    const stored = JSON.parse(window.localStorage.getItem("coibaadah:v1") ?? "{}");
    expect(stored.onboardingDismissed).toBe(true);
    unmount();

    // Subsequent visits stay dismissed.
    renderWithProviders(
      <>
        <SiteHeader inSession={false} />
        <BuddySetup onFind={onFind} />
      </>,
    );
    expect(
      screen.queryByText("Start here: Set up your profile, then choose a session below."),
    ).not.toBeInTheDocument();
  });

  it("auto-dismisses the first-time profile callout once the user saves profile info", () => {
    const onFind = vi.fn();
    renderWithProviders(
      <>
        <SiteHeader inSession={false} />
        <BuddySetup onFind={onFind} />
      </>,
    );

    expect(
      screen.getByText("Start here: Set up your profile, then choose a session below."),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Female" }));
    expect(
      screen.queryByText("Start here: Set up your profile, then choose a session below."),
    ).not.toBeInTheDocument();
  });
});
