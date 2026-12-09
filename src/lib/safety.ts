// Zero off-platform contact rule: every free-text field in the app goes through checkMessage.
export type ContactKind = "link" | "email" | "handle" | "phone";
export type SafetyResult = { ok: true } | { ok: false; reason: string };

const URL_RE = /(https?:\/\/|www\.)\S*/i;
const DOMAIN_RE =
  /\b[a-z0-9-]{2,}\.(com|net|org|io|me|co|app|ly|gg|info|uk|ca|link|xyz|tv|dev|ai|us|in|pk|sa|ae)\b/i;
const EMAIL_RE = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const PHONE_RE = /\+?\d[\d\s().-]{5,}\d/g;

const LABELS: Record<ContactKind, string> = {
  link: "Links",
  email: "Email addresses",
  handle: "Social handles (@)",
  phone: "Phone numbers",
};

export function findContactInfo(text: string): ContactKind | null {
  if (EMAIL_RE.test(text)) return "email";
  if (URL_RE.test(text) || DOMAIN_RE.test(text)) return "link";
  if (text.includes("@")) return "handle";
  for (const match of text.match(PHONE_RE) ?? []) {
    if (match.replace(/\D/g, "").length >= 7) return "phone";
  }
  return null;
}

export function checkMessage(text: string, maxLength = 200): SafetyResult {
  if (text.length > maxLength) {
    return { ok: false, reason: `Please keep it under ${maxLength} characters.` };
  }
  const kind = findContactInfo(text);
  if (kind) {
    return {
      ok: false,
      reason: `${LABELS[kind]} can't be shared here. Let's keep our connection on Co+Ibaadah and focused on worship 🤍`,
    };
  }
  return { ok: true };
}
