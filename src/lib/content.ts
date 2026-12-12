export const DURATIONS = [15, 30, 45] as const;
export const GOALS = [
  "Quran Recitation",
  "Morning/Evening Adhkar",
  "Tahajjud/Qiyam",
  "Dua & Istighfar",
] as const;
export const ROOM_PREFS = ["Sisters Only", "Brothers Only", "General Community"] as const;
export type RoomPref = (typeof ROOM_PREFS)[number];
export const GENDERS = ["Female", "Male"] as const;
export type Gender = (typeof GENDERS)[number];
export type ProfileGender = Gender | "";

export const GENDER_REQUIRED_HINT = "Select Female or Male in Profile to join gender-specific rooms";

export type RoomAccess =
  | { allowed: true }
  | { allowed: false; reason: string };

export function roomAccess(pref: RoomPref, gender: ProfileGender): RoomAccess {
  if (pref === "General Community") return { allowed: true };
  if (gender === "") return { allowed: false, reason: GENDER_REQUIRED_HINT };
  if (pref === "Sisters Only" && gender === "Male") {
    return { allowed: false, reason: "Sisters Only room" };
  }
  if (pref === "Brothers Only" && gender === "Female") {
    return { allowed: false, reason: "Brothers Only room" };
  }
  return { allowed: true };
}
export const SEASON_TAGS = [
  "Running on low energy",
  "Busy Parent",
  "Student",
  "First Ramadan",
  "Working full-time",
] as const;
export const LIFE_STAGES = [
  "Student",
  "Busy Parent",
  "New Muslim / First Ramadan",
  "Remote Worker",
  "Night Owl",
] as const;

export type Person = { name: string; city: string; window: string; tag: string };

const SISTERS: Person[] = [
  { name: "Sara", city: "Toronto", window: "20 mins before Maghrib", tag: "Busy Parent" },
  { name: "Maryam", city: "Kuala Lumpur", window: "After Isha & Taraweeh", tag: "Student" },
  { name: "Aisha", city: "London", window: "45 mins before Fajr", tag: "First Ramadan" },
];
const BROTHERS: Person[] = [
  { name: "Yusuf", city: "Chicago", window: "After Asr", tag: "Working full-time" },
  { name: "Bilal", city: "Lagos", window: "Just after Fajr", tag: "Student" },
  { name: "Hamza", city: "Istanbul", window: "After Isha & Taraweeh", tag: "Running on low energy" },
];
const FALLBACK: Person = SISTERS[0] ?? {
  name: "Sara",
  city: "Toronto",
  window: "20 mins before Maghrib",
  tag: "Busy Parent",
};

export function matchBuddy(pref: RoomPref, seed: number): Person {
  const pool =
    pref === "Sisters Only" ? SISTERS : pref === "Brothers Only" ? BROTHERS : [...SISTERS, ...BROTHERS];
  return pool[Math.abs(seed) % pool.length] ?? FALLBACK;
}

export function pronoun(pref: RoomPref): string {
  return pref === "Sisters Only" ? "her" : pref === "Brothers Only" ? "his" : "their";
}

const BUDDY_INTENTIONS: Record<string, string> = {
  "Quran Recitation": "Recite half a juz with reflection",
  "Morning/Evening Adhkar": "Complete my evening adhkar without rushing",
  "Tahajjud/Qiyam": "Pray four quiet rak'ahs before suhoor",
  "Dua & Istighfar": "100 istighfar and a heartfelt dua list",
};
export function buddyIntention(goal: string): string {
  return BUDDY_INTENTIONS[goal] ?? "Stay present and sincere for this sprint";
}

export const PULSES = [
  "Finished 2 pages 📖",
  "Paused for wudu—right back 💧",
  "Halfway through my adhkar ✨",
  "Feeling tired—need a dua boost 🤲",
] as const;
export const TIRED_PULSE = "Feeling tired—need a dua boost 🤲";
// Order the "Simulate Buddy Pulse" button walks through.
export const SIMULATED_PULSES = [
  "Finished 2 pages 📖",
  "Feeling tired—need a dua boost 🤲",
  "Paused for wudu—right back 💧",
  "Halfway through my adhkar ✨",
] as const;

export const GREETINGS = [
  "Assalamu alaikum! Excited to strive together 🌙",
  "May Allah accept from both of us!",
] as const;

export const BUDDY_DUA_REQUESTS = [
  "Please make dua that I finish the Quran this Ramadan.",
  "Please make dua for my parents' health and ease.",
  "Please make dua that my heart stays soft after Ramadan.",
] as const;

export type Room = {
  id: string;
  theme: string;
  pref: RoomPref;
  totalSec: number;
  remainingSec: number;
  participants: Person[];
};
export const MAX_ROOM_SIZE = 8;

export const ROOMS: Room[] = [
  {
    id: "pre-fajr",
    theme: "Pre-Fajr Qiyam & Suhoor Sprint",
    pref: "Sisters Only",
    totalSec: 25 * 60,
    remainingSec: 24 * 60 + 20,
    participants: [
      { name: "Hafsa", city: "Dearborn", window: "45 mins before Fajr", tag: "Student" },
      { name: "Noor", city: "Birmingham", window: "45 mins before Fajr", tag: "Busy Parent" },
      { name: "Zainab", city: "Dubai", window: "Just after Fajr", tag: "Working full-time" },
      { name: "Imaan", city: "Cape Town", window: "45 mins before Fajr", tag: "First Ramadan" },
      { name: "Layla", city: "Amman", window: "Just after Fajr", tag: "Student" },
    ],
  },
  {
    id: "post-asr",
    theme: "Post-Asr Quran & Adhkar",
    pref: "General Community",
    totalSec: 30 * 60,
    remainingSec: 17 * 60 + 42,
    participants: [
      { name: "Omar", city: "Houston", window: "After Asr", tag: "Working full-time" },
      { name: "Fatima", city: "Sydney", window: "20 mins before Maghrib", tag: "Busy Parent" },
      { name: "Idris", city: "Nairobi", window: "After Asr", tag: "Student" },
      { name: "Safiya", city: "Karachi", window: "20 mins before Maghrib", tag: "Running on low energy" },
      { name: "Tariq", city: "Manchester", window: "After Asr", tag: "First Ramadan" },
      { name: "Amina", city: "Jakarta", window: "After Isha & Taraweeh", tag: "Student" },
    ],
  },
  {
    id: "night-owls",
    theme: "Global Night Owls",
    pref: "General Community",
    totalSec: 45 * 60,
    remainingSec: 31 * 60 + 5,
    participants: [
      { name: "Khalid", city: "Riyadh", window: "After Isha & Taraweeh", tag: "Working full-time" },
      { name: "Sumayyah", city: "New York", window: "After Isha & Taraweeh", tag: "Student" },
      { name: "Musa", city: "Dhaka", window: "45 mins before Fajr", tag: "Running on low energy" },
      { name: "Ruqayyah", city: "Paris", window: "After Isha & Taraweeh", tag: "Busy Parent" },
    ],
  },
  {
    id: "taraweeh",
    theme: "After-Taraweeh Dua & Istighfar",
    pref: "Brothers Only",
    totalSec: 20 * 60,
    remainingSec: 11 * 60 + 15,
    participants: [
      { name: "Ibrahim", city: "Minneapolis", window: "After Isha & Taraweeh", tag: "Busy Parent" },
      { name: "Zaid", city: "Doha", window: "After Isha & Taraweeh", tag: "Student" },
      { name: "Anas", city: "Leicester", window: "After Isha & Taraweeh", tag: "First Ramadan" },
    ],
  },
];

export type Circle = {
  id: string;
  topic: string;
  blurb: string;
  members: string[];
  snippetTitle: string;
  snippet: string;
  prompts: string[];
  replies: string[];
};
export const MAX_CIRCLE_SIZE = 6;
export const CIRCLE_SEC = 30 * 60;
export const TABLE_ROLES = ["Timekeeper", "Reflection Reader", "Dua Closer"] as const;

export const CIRCLES: Circle[] = [
  {
    id: "seerah",
    topic: "Seerah Study Circle",
    blurb: "Walk through a moment from the life of the Prophet (peace be upon him) and what it asks of us today.",
    members: ["Khadija", "Yasmin", "Asma", "Hana"],
    snippetTitle: "Patience in Ta'if",
    snippet:
      "When the people of Ta'if rejected the Prophet (peace be upon him) and drove him out, he turned to Allah in dua rather than in anger. He complained only of his own weakness and asked for nothing but Allah's pleasure. Offered the chance to see the town punished, he chose hope instead—that their children might one day worship Allah. His hardest day became a lesson in mercy.",
    prompts: [
      "What stands out to you about how the Prophet (peace be upon him) responded to rejection?",
      "Where in your own Ramadan are you being asked to choose mercy over frustration?",
      "What would it look like to make dua for someone who has hurt you this week?",
      "What is one small act of patience you can carry into tomorrow's fast?",
    ],
    replies: [
      "SubhanAllah, the fact that he made dua first really moves me.",
      "I needed this reminder today, jazakum Allahu khayran.",
      "I want to try making dua for someone I've been upset with.",
    ],
  },
  {
    id: "fatigue",
    topic: "Beating Afternoon Fasting Fatigue",
    blurb: "Share gentle, practical ways to keep worship alive in the slowest hours of the fast.",
    members: ["Bushra", "Salma", "Rania"],
    snippetTitle: "Small and consistent",
    snippet:
      "The afternoon slump is not a failure of faith; it is a body that is fasting. The Prophet (peace be upon him) taught that the most beloved deeds to Allah are those done consistently, even if they are small. A single page, a few quiet minutes of dhikr, or a short rest taken with the intention of worshipping better afterward all count. Meet your energy where it is, and let sincerity carry the rest.",
    prompts: [
      "When does your energy dip most, and what usually happens to your worship then?",
      "What is one small act of worship that still feels doable when you are drained?",
      "How could rest itself become part of your intention today?",
      "What will you try differently tomorrow afternoon?",
    ],
    replies: [
      "For me it's around 3pm. A short nap with intention has helped so much.",
      "I keep a dhikr counter by the kettle so I remember.",
      "Love the idea that rest can be worship too.",
    ],
  },
  {
    id: "quran-habit",
    topic: "Building a Lasting Quran Habit",
    blurb: "Plan a Quran routine that survives past Eid—realistic, kind, and anchored to your day.",
    members: ["Mariam", "Sofia", "Huda", "Iman", "Nadia"],
    snippetTitle: "After Ramadan",
    snippet:
      "Ramadan makes reciting feel natural because everything around us supports it. The real test of a habit is the ordinary Tuesday in Shawwal. Tie your recitation to something you already do every day—after Fajr, before bed, on the commute—and keep the amount small enough that you would never skip it. A few ayat with presence, every day, will take you further than a juz you cannot sustain.",
    prompts: [
      "What part of your day could reliably hold a few minutes of Quran after Ramadan?",
      "What amount feels so small you would never skip it?",
      "What has made past Quran habits fade, and what could you change this time?",
      "Who could you check in with weekly to stay consistent?",
    ],
    replies: [
      "After Fajr is the only time that sticks for me.",
      "Five ayat with translation is my 'never skip' amount.",
      "A weekly check-in would really help, in sha Allah.",
    ],
  },
];

export const ADAB_GUIDELINES = [
  "Begin with a sincere intention—this time is for Allah alone.",
  "Greet warmly, then protect the silence. Focus time is for worship, not conversation.",
  "Speak with respect and gentleness. No arguing, judging, or comparing worship.",
  "Never ask for or share contact details, links, or social handles.",
  "Honor room preferences: Sisters Only, Brothers Only, and General spaces.",
  "If life calls, step away without guilt—your intention is honored.",
  "If something feels wrong, leave and use Report / Safety straight away.",
];

export const REPORT_REASONS = [
  "Asked for contact details or shared a link",
  "Disrespectful or unkind behaviour",
  "Not in the right room (Sisters / Brothers Only)",
  "Something else made me uncomfortable",
] as const;
