import type { VibeBoard, VibeMessage } from "../src/lib/prompts";
import type { AiThoughts } from "../src/lib/ai-thoughts-types";

export type StoreData = {
  boards: VibeBoard[];
  messages: VibeMessage[];
  aiThoughts: Record<string, AiThoughts>;
};

export const EMPTY_STORE: StoreData = { boards: [], messages: [], aiThoughts: {} };
