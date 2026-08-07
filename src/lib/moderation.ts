const BLOCKLIST = [
  "hate",
  "ugly",
  "stupid",
  "dumb",
  "kill",
  "die",
  "loser",
  "fat",
  "trash",
  "worthless",
  "idiot",
  "fuck",
  "shit",
  "bitch",
  "asshole",
];

const NEGATIVE_PATTERNS = [
  /\b(hate|can't stand|annoying|worst|pathetic)\s+you\b/i,
  /\byou('re| are)\s+(ugly|stupid|dumb|worthless|trash|a loser)\b/i,
  /\bno one likes you\b/i,
  /\bkys\b/i,
];

export type ModerationResult =
  | { ok: true; cleaned: string }
  | { ok: false; reason: string };

export function moderateText(input: string, maxLen = 200): ModerationResult {
  const cleaned = input.trim().replace(/\s+/g, " ");
  if (!cleaned) return { ok: false, reason: "Say something nice — this field can't be empty." };
  if (cleaned.length > maxLen) {
    return { ok: false, reason: `Keep it under ${maxLen} characters — short and sweet!` };
  }

  const lower = cleaned.toLowerCase();
  for (const word of BLOCKLIST) {
    if (lower.includes(word)) {
      return { ok: false, reason: "That doesn't fit the vibe — try something positive!" };
    }
  }
  for (const pattern of NEGATIVE_PATTERNS) {
    if (pattern.test(cleaned)) {
      return { ok: false, reason: "CoolVibes is compliments-only. Reword with kindness?" };
    }
  }

  return { ok: true, cleaned };
}

export function isPositiveOnlyKind(kind: string): boolean {
  return ["adjective", "appreciation", "guess_emoji", "guess_talent", "guess_energy", "vibe_poll"].includes(
    kind,
  );
}
