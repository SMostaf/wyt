import type { AiThoughts } from "./ai-thoughts-types";

export async function fetchAiThoughts(
  slug: string,
  ownerToken: string,
): Promise<AiThoughts | null> {
  const res = await fetch(
    `/api/boards/${encodeURIComponent(slug)}/ai-thoughts?token=${encodeURIComponent(ownerToken)}`,
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to load AI thoughts");
  return res.json() as Promise<AiThoughts>;
}

export async function generateAiThoughtsForBoard(
  slug: string,
  ownerToken: string,
  force = false,
): Promise<AiThoughts> {
  const res = await fetch(`/api/boards/${encodeURIComponent(slug)}/ai-thoughts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ownerToken, force }),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error ?? "Could not generate AI read");
  }
  return res.json() as Promise<AiThoughts>;
}

export type { AiThoughts };
