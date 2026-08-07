import type { VibeMessage } from "./prompts";

export type AiThoughts = {
  headline: string;
  portrait: string;
  traits: string[];
  vibeLabel: string;
  shareText: string;
  generatedAt: string;
  source: "openai" | "template";
  inputCount: number;
};

export type AiThoughtsInput = {
  displayName: string;
  messages: VibeMessage[];
};
