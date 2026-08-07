import type { VibeBoard, VibeMessage, VibePollOption, PromptKind } from "./prompts";

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error ?? `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export async function createBoard(displayName: string): Promise<VibeBoard> {
  return api<VibeBoard>("/api/boards", {
    method: "POST",
    body: JSON.stringify({ displayName }),
  });
}

export async function getBoardBySlug(slug: string): Promise<VibeBoard | null> {
  const res = await fetch(`/api/boards/${encodeURIComponent(slug)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to load board");
  return res.json() as Promise<VibeBoard>;
}

export async function getBoardByOwnerToken(token: string): Promise<VibeBoard | null> {
  const slug = localStorage.getItem("coolvibes_owner_slug");
  if (!slug) return null;
  const board = await getBoardBySlug(slug);
  if (!board || board.ownerToken !== token) return null;
  return board;
}

export async function getMessagesBySlug(slug: string): Promise<VibeMessage[]> {
  return api<VibeMessage[]>(`/api/boards/${encodeURIComponent(slug)}/messages`);
}

export async function checkRateLimit(): Promise<{ allowed: boolean; remaining: number }> {
  return api<{ allowed: boolean; remaining: number }>("/api/rate-limit");
}

export async function addMessage(
  slug: string,
  message: Omit<VibeMessage, "id" | "createdAt" | "boardId">,
): Promise<VibeMessage> {
  return api<VibeMessage>(`/api/boards/${encodeURIComponent(slug)}/messages`, {
    method: "POST",
    body: JSON.stringify(message),
  });
}

export async function recordGuess(messageId: string, correct: boolean): Promise<void> {
  await api(`/api/messages/${encodeURIComponent(messageId)}/guess`, {
    method: "PATCH",
    body: JSON.stringify({ correct }),
  });
}

export function shareUrl(slug: string): string {
  if (typeof window === "undefined") return `/v/${slug}`;
  return `${window.location.origin}/v/${slug}`;
}

export function inboxUrl(slug: string, ownerToken: string): string {
  if (typeof window === "undefined") return `/inbox/${slug}?token=${ownerToken}`;
  return `${window.location.origin}/inbox/${slug}?token=${ownerToken}`;
}

export function rememberOwnerBoard(board: VibeBoard): void {
  localStorage.setItem("coolvibes_owner_token", board.ownerToken);
  localStorage.setItem("coolvibes_owner_slug", board.slug);
}

export type { PromptKind, VibePollOption };
