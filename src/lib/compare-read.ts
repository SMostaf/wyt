import type { VibeMessage } from "./prompts";
import { VIBE_POLL_OPTIONS } from "./prompts";

export type FriendSignals = {
  total: number;
  topAdjectives: { word: string; count: number }[];
  topPoll: { label: string; emoji: string; count: number } | null;
  quotes: string[];
  guesses: string[];
};

export function buildFriendSignals(messages: VibeMessage[]): FriendSignals {
  const adjectiveCounts = new Map<string, number>();
  const pollCounts = new Map<string, number>();
  const quotes: string[] = [];
  const guesses: string[] = [];

  for (const m of messages) {
    if (m.kind === "adjective") {
      adjectiveCounts.set(m.value, (adjectiveCounts.get(m.value) ?? 0) + 1);
    }
    if (m.kind === "appreciation") quotes.push(m.value);
    if (m.kind === "vibe_poll" && m.pollOption) {
      pollCounts.set(m.pollOption, (pollCounts.get(m.pollOption) ?? 0) + 1);
    }
    if (m.kind.startsWith("guess_")) guesses.push(m.value);
  }

  const topAdjectives = [...adjectiveCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word, count]) => ({ word, count }));

  let topPoll: FriendSignals["topPoll"] = null;
  if (pollCounts.size > 0) {
    const [option, count] = [...pollCounts.entries()].sort((a, b) => b[1] - a[1])[0]!;
    const meta = VIBE_POLL_OPTIONS.find((o) => o.id === option)!;
    topPoll = { label: meta.label, emoji: meta.emoji, count };
  }

  return {
    total: messages.length,
    topAdjectives,
    topPoll,
    quotes: quotes.slice(-4),
    guesses: guesses.slice(-3),
  };
}

function norm(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
}

function traitMatchesFriend(trait: string, signals: FriendSignals): boolean {
  const t = norm(trait);
  if (signals.topAdjectives.some((a) => norm(a.word).includes(t) || t.includes(norm(a.word)))) {
    return true;
  }
  if (signals.topPoll && norm(signals.topPoll.label).includes(t)) return true;
  if (signals.quotes.some((q) => norm(q).includes(t) || t.split(/\s+/).some((w) => w.length > 3 && norm(q).includes(w)))) {
    return true;
  }
  return false;
}

export type CompareRow = {
  id: string;
  label: string;
  friendsSaid: string;
  aiInferred: string;
  grounded: boolean;
};

export function buildCompareRows(
  signals: FriendSignals,
  aiTraits: string[],
  vibeLabel: string,
): CompareRow[] {
  const rows: CompareRow[] = [];

  if (signals.topAdjectives.length > 0) {
    const friendLine = signals.topAdjectives
      .map((a) => (a.count > 1 ? `${a.word} ×${a.count}` : a.word))
      .join(" · ");
    const aiLine = aiTraits.slice(0, 4).join(" · ") || "—";
    const grounded = aiTraits.some((t) => traitMatchesFriend(t, signals));
    rows.push({
      id: "adjectives",
      label: "Personality words",
      friendsSaid: friendLine,
      aiInferred: aiLine,
      grounded,
    });
  }

  if (signals.topPoll) {
    const friendLine = `${signals.topPoll.emoji} ${signals.topPoll.label} ×${signals.topPoll.count}`;
    rows.push({
      id: "vibe",
      label: "Energy / vibe",
      friendsSaid: friendLine,
      aiInferred: vibeLabel,
      grounded: norm(vibeLabel).includes(norm(signals.topPoll.label)),
    });
  }

  if (signals.quotes.length > 0) {
    rows.push({
      id: "quotes",
      label: "Friend voice",
      friendsSaid: signals.quotes.map((q) => `"${q}"`).join(" · "),
      aiInferred: "Woven into the AI portrait above",
      grounded: true,
    });
  }

  if (signals.guesses.length > 0) {
    rows.push({
      id: "guesses",
      label: "Playful reads",
      friendsSaid: signals.guesses.join(" · "),
      aiInferred: aiTraits.find((t) => traitMatchesFriend(t, signals)) ?? "Added color to the read",
      grounded: signals.guesses.some((g) =>
        aiTraits.some((t) => norm(g).includes(norm(t)) || norm(t).includes(norm(g))),
      ),
    });
  }

  if (rows.length === 0) {
    rows.push({
      id: "empty",
      label: "Signals",
      friendsSaid: `${signals.total} responses`,
      aiInferred: vibeLabel,
      grounded: true,
    });
  }

  return rows;
}

export function compareShareSnippet(rows: CompareRow[]): string {
  const grounded = rows.filter((r) => r.grounded).length;
  return `Friends said vs AI read: ${grounded}/${rows.length} lines grounded in what people actually sent 🤖✨`;
}
