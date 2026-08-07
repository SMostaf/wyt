import type { VibeMessage, VibePollOption } from "./prompts";
import { VIBE_POLL_OPTIONS } from "./prompts";

export type VibeReport = {
  total: number;
  topAdjectives: { word: string; count: number }[];
  topPoll: { option: VibePollOption; label: string; emoji: string; count: number } | null;
  appreciationHighlights: string[];
  guessHighlights: string[];
  shareText: string;
};

export function buildVibeReport(messages: VibeMessage[], displayName: string): VibeReport {
  const adjectiveCounts = new Map<string, number>();
  const pollCounts = new Map<VibePollOption, number>();
  const appreciations: string[] = [];
  const guesses: string[] = [];

  for (const m of messages) {
    if (m.kind === "adjective") {
      adjectiveCounts.set(m.value, (adjectiveCounts.get(m.value) ?? 0) + 1);
    }
    if (m.kind === "appreciation") appreciations.push(m.value);
    if (m.kind === "vibe_poll" && m.pollOption) {
      pollCounts.set(m.pollOption, (pollCounts.get(m.pollOption) ?? 0) + 1);
    }
    if (m.kind.startsWith("guess_")) guesses.push(m.value);
  }

  const topAdjectives = [...adjectiveCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word, count]) => ({ word, count }));

  let topPoll: VibeReport["topPoll"] = null;
  if (pollCounts.size > 0) {
    const [option, count] = [...pollCounts.entries()].sort((a, b) => b[1] - a[1])[0]!;
    const meta = VIBE_POLL_OPTIONS.find((o) => o.id === option)!;
    topPoll = { option, label: meta.label, emoji: meta.emoji, count };
  }

  const adjLine =
    topAdjectives.length > 0
      ? topAdjectives.map((a) => a.word).join(" · ")
      : "pure sunshine";

  const shareText = [
    `${displayName}'s vibe report ✨`,
    topPoll ? `Energy: ${topPoll.emoji} ${topPoll.label}` : null,
    `Friends said: ${adjLine}`,
    `${messages.length} hype${messages.length === 1 ? "" : "s"} received`,
    "Get yours → coolvibes.app",
  ]
    .filter(Boolean)
    .join("\n");

  return {
    total: messages.length,
    topAdjectives,
    topPoll,
    appreciationHighlights: appreciations.slice(-3),
    guessHighlights: guesses.slice(-3),
    shareText,
  };
}

export function senderStreakCount(): number {
  try {
    return Number(localStorage.getItem("coolvibes_sender_streak") ?? 0);
  } catch {
    return 0;
  }
}

export function bumpSenderStreak(): number {
  const next = senderStreakCount() + 1;
  localStorage.setItem("coolvibes_sender_streak", String(next));
  return next;
}
