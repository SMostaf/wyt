import fs from "node:fs";
import path from "node:path";
import { EMPTY_STORE, type StoreData } from "./store-types";

export type { StoreData } from "./store-types";
export { EMPTY_STORE } from "./store-types";

export function storePath(root: string): string {
  return path.join(root, "data", "store.json");
}

export function readStore(root: string): StoreData {
  const file = storePath(root);
  try {
    if (!fs.existsSync(file)) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify(EMPTY_STORE, null, 2));
      return { ...EMPTY_STORE };
    }
    const raw = fs.readFileSync(file, "utf8");
    const parsed = JSON.parse(raw) as StoreData;
    return {
      boards: Array.isArray(parsed.boards) ? parsed.boards : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      aiThoughts: parsed.aiThoughts && typeof parsed.aiThoughts === "object" ? parsed.aiThoughts : {},
    };
  } catch {
    return { ...EMPTY_STORE };
  }
}

export function writeStore(root: string, data: StoreData): void {
  const file = storePath(root);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}
