import type { VibeBoard, VibeMessage } from "./prompts";

const BOARDS_KEY = "coolvibes_boards";
const MESSAGES_KEY = "coolvibes_messages";
const MIGRATED_KEY = "coolvibes_migrated_to_server";

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** One-time: copy boards/messages from localStorage into the dev server store. */
export async function migrateLocalStorageToServer(): Promise<void> {
  if (localStorage.getItem(MIGRATED_KEY) === "1") return;

  const boards = readLocal<VibeBoard[]>(BOARDS_KEY, []);
  if (boards.length === 0) {
    localStorage.setItem(MIGRATED_KEY, "1");
    return;
  }

  const messages = readLocal<VibeMessage[]>(MESSAGES_KEY, []);

  for (const board of boards) {
    const boardMessages = messages.filter((m) => m.boardId === board.id);
    await fetch("/api/boards/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ board, messages: boardMessages }),
    }).catch(() => undefined);
  }

  localStorage.setItem(MIGRATED_KEY, "1");
}
