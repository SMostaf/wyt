import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shell, Card, PrimaryButton } from "@/components/ui";
import { createBoard, rememberOwnerBoard, shareUrl } from "@/lib/store";
import type { VibeBoard } from "@/lib/prompts";

export function CreatePage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [created, setCreated] = useState<VibeBoard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const board = await createBoard(name);
      rememberOwnerBoard(board);
      setCreated(board);
    } catch {
      setError("Could not create link — try again.");
    } finally {
      setLoading(false);
    }
  }

  if (created) {
    const link = shareUrl(created.slug);
    const storyCaption = `Train my AI 🤖 what do you think of me? ${link}`;
    return (
      <Shell>
        <Card className="animate-pop text-center">
          <div className="text-3xl">🤖</div>
          <h1 className="mt-4 font-display text-2xl">Your AI link is live!</h1>
          <p className="mt-2 text-sm text-[oklch(0.52_0.03_280)]">
            Drop this in your story. Friends answer quick prompts — your AI learns what they think
            of you.
          </p>
          <div className="mt-6 rounded-2xl bg-[oklch(0.97_0.02_310)] p-4 font-mono text-sm break-all">
            {link}
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <PrimaryButton
              onClick={() => {
                void navigator.clipboard.writeText(storyCaption);
              }}
            >
              Copy story caption + link
            </PrimaryButton>
            <button
              type="button"
              onClick={() => navigate(`/inbox/${created.slug}?token=${created.ownerToken}`)}
              className="rounded-full border border-[oklch(0.88_0.02_280)] py-3 text-sm font-medium"
            >
              Open my AI inbox 👀
            </button>
          </div>
          <p className="mt-4 text-xs text-[oklch(0.55_0.03_280)]">
            Save your inbox URL — that&apos;s where the AI read unlocks (3+ friend responses).
          </p>
        </Card>
      </Shell>
    );
  }

  return (
    <Shell>
      <Card>
        <h1 className="font-display text-2xl">Create your AI link</h1>
        <p className="mt-2 text-sm text-[oklch(0.52_0.03_280)]">
          First name or nickname — shown to friends and used in your AI portrait.
        </p>
        <form onSubmit={(e) => void handleCreate(e)} className="mt-6 space-y-4">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            maxLength={32}
            className="w-full rounded-2xl border border-[oklch(0.9_0.02_280)] bg-white px-4 py-3 text-sm outline-none focus:border-[oklch(0.65_0.14_310)]"
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <PrimaryButton type="submit" disabled={!name.trim() || loading}>
            {loading ? "Creating…" : "Generate AI link 🤖"}
          </PrimaryButton>
        </form>
        <p className="mt-4 text-xs text-[oklch(0.55_0.03_280)]">
          By creating a link you agree: 13+, compliments-only prompts, we may remove harmful content.
        </p>
      </Card>
    </Shell>
  );
}
