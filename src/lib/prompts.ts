export type PromptKind =
  | "adjective"
  | "appreciation"
  | "guess_emoji"
  | "guess_talent"
  | "guess_energy"
  | "vibe_poll";

export type VibePollOption = "chaotic_good" | "chill" | "dramatic" | "overthinker";

export type VibeMessage = {
  id: string;
  boardId: string;
  kind: PromptKind;
  value: string;
  pollOption?: VibePollOption;
  senderHint?: string;
  createdAt: string;
  guessedByRecipient?: boolean;
  guessCorrect?: boolean;
};

export type VibeBoard = {
  id: string;
  slug: string;
  displayName: string;
  createdAt: string;
  ownerToken: string;
};

export const PROMPT_META: Record<
  PromptKind,
  { title: string; emoji: string; description: string }
> = {
  adjective: {
    title: "One word for them",
    emoji: "✨",
    description: "Pick a word that describes them — curated vibes only.",
  },
  appreciation: {
    title: "One thing you appreciate",
    emoji: "💛",
    description: "Say something kind. Short and sweet.",
  },
  guess_emoji: {
    title: "Guess their most-used emoji",
    emoji: "😂",
    description: "Which emoji is totally them?",
  },
  guess_talent: {
    title: "Guess their hidden talent",
    emoji: "🎭",
    description: "What secret skill do they have?",
  },
  guess_energy: {
    title: "Their energy this week",
    emoji: "⚡",
    description: "How would you describe their vibe lately?",
  },
  vibe_poll: {
    title: "Rate their vibe",
    emoji: "🔥",
    description: "Pick the vibe that fits — no wrong answers, only fun.",
  },
};

export const CURATED_ADJECTIVES = [
  "Radiant",
  "Hilarious",
  "Grounded",
  "Creative",
  "Loyal",
  "Bold",
  "Warm",
  "Brilliant",
  "Chill",
  "Magnetic",
  "Thoughtful",
  "Unstoppable",
  "Kind",
  "Electric",
  "Wise",
  "Playful",
  "Genuine",
  "Sunshine",
  "Legend",
  "Iconic",
] as const;

export const VIBE_POLL_OPTIONS: {
  id: VibePollOption;
  label: string;
  emoji: string;
}[] = [
  { id: "chaotic_good", label: "Chaotic good", emoji: "🔥" },
  { id: "chill", label: "Chill", emoji: "😌" },
  { id: "dramatic", label: "Dramatic", emoji: "🎭" },
  { id: "overthinker", label: "Overthinker", emoji: "🧠" },
];

export const GUESS_EMOJI_OPTIONS = ["😂", "✨", "💀", "🫶", "🔥", "😭", "🤔", "💅", "🎉", "👀"];

export const APPRECIATION_STARTERS = [
  "Always makes me laugh when…",
  "I admire how you…",
  "You're the friend who…",
  "Low-key the best at…",
];
