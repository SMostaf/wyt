import type { VibeBoard, VibeMessage } from "../src/lib/prompts";
import type { AiThoughts } from "../src/lib/ai-thoughts-types";

export type StoreData = {
  boards: VibeBoard[];
  messages: VibeMessage[];
  aiThoughts: Record<string, AiThoughts>;
};

export const EMPTY_STORE: StoreData = { boards: [], messages: [], aiThoughts: {} };

export type RateLimitResult = { allowed: boolean; remaining: number };

export type ApiContext = {
  openAiKey?: string;
  clientIp: string;
  readStore: () => Promise<StoreData>;
  writeStore: (data: StoreData) => Promise<void>;
  checkRateLimit: () => Promise<RateLimitResult>;
  recordSubmission: () => Promise<void>;
};

export type ApiResponse = { status: number; body: unknown };

function json(status: number, body: unknown): ApiResponse {
  return { status, body };
}

function randomId(): string {
  return crypto.randomUUID();
}

function randomSlug(): string {
  const words = ["glow", "hype", "vibe", "spark", "shine", "wave", "beam", "pulse", "ai"];
  const w = words[Math.floor(Math.random() * words.length)]!;
  return `${w}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function handleApiRequest(
  request: Request,
  ctx: ApiContext,
): Promise<ApiResponse | null> {
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/api/")) return null;

  const pathname = url.pathname;
  const method = request.method;

  let body: unknown = {};
  if (method === "POST" || method === "PATCH") {
    try {
      body = await request.json();
    } catch {
      body = null;
    }
  }

  if (method === "POST" && pathname === "/api/boards") {
    const { displayName } = body as { displayName?: string };
    if (!displayName?.trim()) return json(400, { error: "displayName required" });
    const data = await ctx.readStore();
    const board: VibeBoard = {
      id: randomId(),
      slug: randomSlug(),
      displayName: displayName.trim().slice(0, 32),
      createdAt: new Date().toISOString(),
      ownerToken: randomId(),
    };
    data.boards.push(board);
    await ctx.writeStore(data);
    return json(201, board);
  }

  if (method === "POST" && pathname === "/api/boards/import") {
    const { board, messages } = body as {
      board?: VibeBoard;
      messages?: VibeMessage[];
    };
    if (!board?.slug || !board.displayName) return json(400, { error: "board required" });
    const data = await ctx.readStore();
    if (data.boards.some((b) => b.slug === board.slug)) return json(200, { imported: false });
    data.boards.push(board);
    if (messages?.length) data.messages.push(...messages);
    await ctx.writeStore(data);
    return json(201, { imported: true });
  }

  const boardMatch = pathname.match(/^\/api\/boards\/([^/]+)$/);
  if (method === "GET" && boardMatch) {
    const slug = decodeURIComponent(boardMatch[1]!);
    const board = (await ctx.readStore()).boards.find((b) => b.slug === slug);
    if (!board) return json(404, { error: "not found" });
    return json(200, board);
  }

  const messagesMatch = pathname.match(/^\/api\/boards\/([^/]+)\/messages$/);
  if (messagesMatch) {
    const slug = decodeURIComponent(messagesMatch[1]!);
    const data = await ctx.readStore();
    const board = data.boards.find((b) => b.slug === slug);
    if (!board) return json(404, { error: "not found" });

    if (method === "GET") {
      const messages = data.messages
        .filter((m) => m.boardId === board.id)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      return json(200, messages);
    }

    if (method === "POST") {
      const rate = await ctx.checkRateLimit();
      if (!rate.allowed) return json(429, { error: "rate limit", remaining: rate.remaining });

      const { kind, value, pollOption, senderHint } = body as {
        kind?: VibeMessage["kind"];
        value?: string;
        pollOption?: VibeMessage["pollOption"];
        senderHint?: string;
      };
      if (!kind || !value?.trim()) return json(400, { error: "kind and value required" });

      const message: VibeMessage = {
        id: randomId(),
        boardId: board.id,
        kind,
        value: value.trim().slice(0, 500),
        pollOption,
        senderHint: senderHint?.trim().slice(0, 64),
        createdAt: new Date().toISOString(),
      };
      data.messages.push(message);
      await ctx.writeStore(data);
      await ctx.recordSubmission();
      return json(201, message);
    }
  }

  const guessMatch = pathname.match(/^\/api\/messages\/([^/]+)\/guess$/);
  if (method === "PATCH" && guessMatch) {
    const id = decodeURIComponent(guessMatch[1]!);
    const { correct } = body as { correct?: boolean };
    const data = await ctx.readStore();
    const idx = data.messages.findIndex((m) => m.id === id);
    if (idx === -1) return json(404, { error: "not found" });
    data.messages[idx] = {
      ...data.messages[idx]!,
      guessedByRecipient: true,
      guessCorrect: Boolean(correct),
    };
    await ctx.writeStore(data);
    return json(200, data.messages[idx]);
  }

  const aiMatch = pathname.match(/^\/api\/boards\/([^/]+)\/ai-thoughts$/);
  if (aiMatch) {
    const slug = decodeURIComponent(aiMatch[1]!);
    const data = await ctx.readStore();
    const board = data.boards.find((b) => b.slug === slug);
    if (!board) return json(404, { error: "not found" });

    if (method === "GET") {
      const token = url.searchParams.get("token") ?? "";
      if (board.ownerToken !== token) return json(403, { error: "owner token required" });
      const cached = data.aiThoughts[board.id];
      if (!cached) return json(404, { error: "not generated" });
      return json(200, cached);
    }

    if (method === "POST") {
      const { ownerToken, force } = body as { ownerToken?: string; force?: boolean };
      if (ownerToken !== board.ownerToken) return json(403, { error: "owner token required" });

      const messages = data.messages
        .filter((m) => m.boardId === board.id)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

      const cached = data.aiThoughts[board.id];
      if (cached && !force && cached.inputCount === messages.length) return json(200, cached);

      try {
        const { generateAiThoughts } = await import("./ai-thoughts");
        const thoughts = await generateAiThoughts(
          { displayName: board.displayName, messages },
          ctx.openAiKey,
        );
        data.aiThoughts[board.id] = thoughts;
        await ctx.writeStore(data);
        return json(200, thoughts);
      } catch (e) {
        const msg = e instanceof Error ? e.message : "generation failed";
        return json(400, { error: msg });
      }
    }
  }

  if (method === "GET" && pathname === "/api/rate-limit") {
    const rate = await ctx.checkRateLimit();
    return json(200, rate);
  }

  return json(404, { error: "not found" });
}

export function toResponse(result: ApiResponse): Response {
  return new Response(JSON.stringify(result.body), {
    status: result.status,
    headers: { "Content-Type": "application/json" },
  });
}
