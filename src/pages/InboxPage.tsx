import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { AiThoughtsCard } from "@/components/AiThoughtsCard";
import { CompareReadCard } from "@/components/CompareReadCard";
import { Shell, Card, PrimaryButton } from "@/components/ui";
import { PROMPT_META, type VibeBoard, type VibeMessage } from "@/lib/prompts";
import type { AiThoughts } from "@/lib/ai-thoughts-types";
import {
  fetchAiThoughts,
  generateAiThoughtsForBoard,
} from "@/lib/ai-thoughts";
import { getBoardBySlug, getMessagesBySlug, shareUrl } from "@/lib/store";

const MIN_FOR_AI = 3;

export function InboxPage() {
  const { slug } = useParams<{ slug: string }>();
  const [params] = useSearchParams();
  const token = params.get("token") ?? localStorage.getItem("coolvibes_owner_token") ?? "";
  const [board, setBoard] = useState<VibeBoard | null | undefined>(undefined);
  const [messages, setMessages] = useState<VibeMessage[]>([]);
  const [thoughts, setThoughts] = useState<AiThoughts | null>(null);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [tick] = useState(0);

  useEffect(() => {
    if (!slug) {
      setBoard(null);
      return;
    }
    let cancelled = false;
    getBoardBySlug(slug)
      .then((b) => {
        if (!cancelled) setBoard(b);
      })
      .catch(() => {
        if (!cancelled) setBoard(null);
      });
    return () => {
      cancelled = true;
    };
  }, [slug, tick]);

  useEffect(() => {
    if (!slug || !board) {
      setMessages([]);
      return;
    }
    let cancelled = false;
    getMessagesBySlug(slug)
      .then((msgs) => {
        if (!cancelled) setMessages(msgs);
      })
      .catch(() => {
        if (!cancelled) setMessages([]);
      });
    return () => {
      cancelled = true;
    };
  }, [slug, board, tick]);

  useEffect(() => {
    if (!slug || !board || board.ownerToken !== token) {
      setThoughts(null);
      return;
    }
    let cancelled = false;
    fetchAiThoughts(slug, token)
      .then((t) => {
        if (!cancelled) setThoughts(t);
      })
      .catch(() => {
        if (!cancelled) setThoughts(null);
      });
    return () => {
      cancelled = true;
    };
  }, [slug, board, token, tick]);

  const [reported, setReported] = useState<string | null>(null);

  async function revealAi(force = false) {
    if (!slug || !board) return;
    setGenerating(true);
    setGenError(null);
    try {
      const result = await generateAiThoughtsForBoard(slug, token, force);
      setThoughts(result);
    } catch (e) {
      setGenError(e instanceof Error ? e.message : "Could not generate");
    } finally {
      setGenerating(false);
    }
  }

  if (board === undefined) {
    return (
      <Shell>
        <Card className="text-center">
          <p className="text-sm text-[oklch(0.52_0.03_280)]">Loading inbox…</p>
        </Card>
      </Shell>
    );
  }

  if (!board) {
    return (
      <Shell>
        <Card className="text-center">
          <h1 className="font-display text-xl">Inbox not found</h1>
          <p className="mt-2 text-sm text-[oklch(0.52_0.03_280)]">
            Use the private link from when you created your AI page.
          </p>
          <Link to="/create" className="mt-4 inline-block text-sm">
            Create a new link
          </Link>
        </Card>
      </Shell>
    );
  }

  const isOwner = board.ownerToken === token;
  const remaining = Math.max(0, MIN_FOR_AI - messages.length);
  const canGenerate = isOwner && messages.length >= MIN_FOR_AI;

  return (
    <Shell>
      <div className="mb-6 text-center">
        <p className="text-sm text-[oklch(0.52_0.03_280)]">AI training progress</p>
        <h1 className="font-display text-3xl">What AI thinks of {board.displayName}</h1>
        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/80 px-5 py-2 shadow-sm">
          <span className="text-2xl font-display tabular-nums">{messages.length}</span>
          <span className="text-sm text-[oklch(0.52_0.03_280)]">
            friend signal{messages.length === 1 ? "" : "s"} collected{" "}
            <span className="animate-pulse-glow">🤖</span>
          </span>
        </div>
      </div>

      {isOwner && thoughts && (
        <>
          <AiThoughtsCard thoughts={thoughts} displayName={board.displayName} />
          <CompareReadCard messages={messages} thoughts={thoughts} />
          <div className="mt-4 flex flex-col gap-2">
            <PrimaryButton
              onClick={() => {
                void navigator.clipboard.writeText(thoughts.shareText);
              }}
            >
              Copy AI read for story
            </PrimaryButton>
            <button
              type="button"
              onClick={() => void revealAi(true)}
              disabled={generating}
              className="rounded-full border border-[oklch(0.88_0.02_280)] py-3 text-sm font-medium"
            >
              {generating ? "Regenerating…" : "Regenerate with new signals"}
            </button>
          </div>
        </>
      )}

      {isOwner && !thoughts && canGenerate && (
        <Card className="text-center">
          <div className="text-4xl">🤖</div>
          <h2 className="mt-3 font-display text-xl">Ready to reveal</h2>
          <p className="mt-2 text-sm text-[oklch(0.52_0.03_280)]">
            {messages.length} friends trained your AI. Tap to see what it thinks of you.
          </p>
          {genError && <p className="mt-3 text-sm text-red-600">{genError}</p>}
          <div className="mt-4">
            <PrimaryButton onClick={() => void revealAi()} disabled={generating}>
              {generating ? "AI is thinking…" : "Reveal what my AI thinks ✨"}
            </PrimaryButton>
          </div>
        </Card>
      )}

      {isOwner && !thoughts && !canGenerate && (
        <Card className="text-center">
          <div className="text-3xl">📡</div>
          <p className="mt-3 text-sm text-[oklch(0.52_0.03_280)]">
            Need {remaining} more friend response{remaining === 1 ? "" : "s"} before your AI can
            write its read. Drop your link in your story!
          </p>
        </Card>
      )}

      <Card className="mt-6">
        <h2 className="font-display text-lg">Training data</h2>
        {messages.length === 0 ? (
          <p className="mt-4 text-sm text-[oklch(0.52_0.03_280)]">
            No signals yet — share your link: &ldquo;train my AI, what do you think of me?&rdquo;
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {messages.map((m) => (
              <li key={m.id} className="rounded-2xl bg-[oklch(0.98_0.01_80)] p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs text-[oklch(0.52_0.03_280)]">
                      {PROMPT_META[m.kind].emoji} {PROMPT_META[m.kind].title}
                    </span>
                    <p className="mt-1 font-medium">&ldquo;{m.value}&rdquo;</p>
                  </div>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => setReported(m.id)}
                      className="shrink-0 text-xs text-[oklch(0.55_0.03_280)] underline"
                    >
                      Report
                    </button>
                  )}
                </div>
                {reported === m.id && (
                  <p className="mt-2 text-xs text-[oklch(0.55_0.06_55)]">Thanks — flagged for review.</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="mt-6">
        <h3 className="font-display text-lg">Share again</h3>
        <p className="mt-2 break-all font-mono text-xs text-[oklch(0.45_0.03_280)]">
          {shareUrl(board.slug)}
        </p>
      </Card>

      {!isOwner && (
        <p className="mt-6 text-center text-xs text-[oklch(0.55_0.03_280)]">
          Public preview — owner link required for the AI reveal.
        </p>
      )}
    </Shell>
  );
}
