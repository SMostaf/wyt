import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Shell, Card, Pill, PrimaryButton } from "@/components/ui";
import {
  APPRECIATION_STARTERS,
  CURATED_ADJECTIVES,
  GUESS_EMOJI_OPTIONS,
  PROMPT_META,
  VIBE_POLL_OPTIONS,
  type PromptKind,
  type VibeBoard,
  type VibePollOption,
} from "@/lib/prompts";
import { moderateText } from "@/lib/moderation";
import {
  addMessage,
  checkRateLimit,
  getBoardBySlug,
} from "@/lib/store";
import { bumpSenderStreak } from "@/lib/vibe-report";

const PROMPT_ORDER: PromptKind[] = [
  "adjective",
  "appreciation",
  "vibe_poll",
  "guess_emoji",
  "guess_talent",
  "guess_energy",
];

export function SendPage() {
  const { slug } = useParams<{ slug: string }>();
  const [board, setBoard] = useState<VibeBoard | null | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);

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
  }, [slug]);

  const [step, setStep] = useState<"pick" | "fill" | "done">("pick");
  const [kind, setKind] = useState<PromptKind | null>(null);
  const [adjective, setAdjective] = useState("");
  const [customAdj, setCustomAdj] = useState("");
  const [appreciation, setAppreciation] = useState("");
  const [guessText, setGuessText] = useState("");
  const [poll, setPoll] = useState<VibePollOption | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);

  if (board === undefined) {
    return (
      <Shell>
        <Card className="text-center">
          <p className="text-sm text-[oklch(0.52_0.03_280)]">Loading…</p>
        </Card>
      </Shell>
    );
  }

  if (!board) {
    return (
      <Shell>
        <Card className="text-center">
          <h1 className="font-display text-xl">Link not found</h1>
          <p className="mt-2 text-sm text-[oklch(0.52_0.03_280)]">
            This link may have expired, or the board was created in a different session before
            server storage was enabled. Create a new link to share.
          </p>
          <Link to="/" className="mt-4 inline-block text-sm text-[oklch(0.55_0.06_310)]">
            ← Home
          </Link>
        </Card>
      </Shell>
    );
  }

  function startPrompt(k: PromptKind) {
    setKind(k);
    setStep("fill");
    setError(null);
  }

  async function submit() {
    if (!kind || !board || !slug || submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const rate = await checkRateLimit();
      if (!rate.allowed) {
        setError("Slow down — max 8 hypes per hour from this device.");
        return;
      }

      let value = "";
      let pollOption: VibePollOption | undefined;

      if (kind === "adjective") {
        value = adjective || customAdj;
        const mod = moderateText(value, 40);
        if (!mod.ok) {
          setError(mod.reason);
          return;
        }
        value = mod.cleaned;
      } else if (kind === "appreciation") {
        const mod = moderateText(appreciation, 200);
        if (!mod.ok) {
          setError(mod.reason);
          return;
        }
        value = mod.cleaned;
      } else if (kind === "vibe_poll") {
        if (!poll) {
          setError("Pick a vibe!");
          return;
        }
        pollOption = poll;
        const opt = VIBE_POLL_OPTIONS.find((o) => o.id === poll)!;
        value = `${opt.emoji} ${opt.label}`;
      } else {
        const mod = moderateText(guessText, 120);
        if (!mod.ok) {
          setError(mod.reason);
          return;
        }
        value = mod.cleaned;
      }

      await addMessage(slug, { kind, value, pollOption });
      setStreak(bumpSenderStreak());
      setStep("done");
    } catch {
      setError("Could not send — try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (step === "done") {
    return (
      <Shell>
        <Card className="animate-pop text-center">
          <div className="text-4xl">🤖</div>
          <h1 className="mt-4 font-display text-2xl">Signal sent!</h1>
          <p className="mt-2 text-sm text-[oklch(0.52_0.03_280)]">
            You just trained {board.displayName}&apos;s AI — anonymously unless you reveal.
          </p>
          <p className="mt-3 text-xs font-medium text-[oklch(0.55_0.06_55)]">
            Your compliment streak: {streak} 🔥
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <PrimaryButton onClick={() => { setStep("pick"); setKind(null); }}>
              Train their AI again
            </PrimaryButton>
            <Link
              to="/create"
              className="rounded-full border py-3 text-sm font-medium text-[oklch(0.45_0.03_280)]"
            >
              Get your own AI link
            </Link>
          </div>
        </Card>
      </Shell>
    );
  }

  if (step === "fill" && kind) {
    const meta = PROMPT_META[kind];
    return (
      <Shell>
        <Card>
          <button
            type="button"
            onClick={() => setStep("pick")}
            className="text-xs text-[oklch(0.52_0.03_280)]"
          >
            ← Back
          </button>
          <div className="mt-2 text-2xl">{meta.emoji}</div>
          <h1 className="mt-2 font-display text-2xl">{meta.title}</h1>
          <p className="mt-1 text-sm text-[oklch(0.52_0.03_280)]">
            Train <strong>{board.displayName}&apos;s AI</strong> — {meta.description}
          </p>

          <div className="mt-6 space-y-4">
            {kind === "adjective" && (
              <>
                <div className="flex flex-wrap gap-2">
                  {CURATED_ADJECTIVES.map((word) => (
                    <Pill
                      key={word}
                      active={adjective === word}
                      onClick={() => {
                        setAdjective(word);
                        setCustomAdj("");
                      }}
                    >
                      {word}
                    </Pill>
                  ))}
                </div>
                <input
                  value={customAdj}
                  onChange={(e) => {
                    setCustomAdj(e.target.value);
                    setAdjective("");
                  }}
                  placeholder="Or type your own (filtered)"
                  maxLength={40}
                  className="w-full rounded-2xl border px-4 py-3 text-sm outline-none focus:border-[oklch(0.78_0.16_55)]"
                />
              </>
            )}

            {kind === "appreciation" && (
              <>
                <div className="flex flex-wrap gap-2">
                  {APPRECIATION_STARTERS.map((s) => (
                    <Pill key={s} onClick={() => setAppreciation(s)}>
                      {s}
                    </Pill>
                  ))}
                </div>
                <textarea
                  value={appreciation}
                  onChange={(e) => setAppreciation(e.target.value)}
                  placeholder="One thing you appreciate about them…"
                  maxLength={200}
                  rows={3}
                  className="w-full rounded-2xl border px-4 py-3 text-sm outline-none focus:border-[oklch(0.78_0.16_55)]"
                />
              </>
            )}

            {kind === "vibe_poll" && (
              <div className="grid grid-cols-2 gap-3">
                {VIBE_POLL_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPoll(opt.id)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      poll === opt.id
                        ? "border-[oklch(0.78_0.16_55)] bg-[oklch(0.78_0.16_55/0.1)]"
                        : "border-[oklch(0.9_0.02_280)] bg-white"
                    }`}
                  >
                    <span className="text-2xl">{opt.emoji}</span>
                    <div className="mt-2 text-sm font-medium">{opt.label}</div>
                  </button>
                ))}
              </div>
            )}

            {kind === "guess_emoji" && (
              <div className="flex flex-wrap gap-2">
                {GUESS_EMOJI_OPTIONS.map((em) => (
                  <Pill key={em} active={guessText === em} onClick={() => setGuessText(em)}>
                    {em}
                  </Pill>
                ))}
              </div>
            )}

            {(kind === "guess_talent" || kind === "guess_energy") && (
              <input
                value={guessText}
                onChange={(e) => setGuessText(e.target.value)}
                placeholder={
                  kind === "guess_talent"
                    ? "Hidden talent guess…"
                    : "Their energy this week…"
                }
                maxLength={120}
                className="w-full rounded-2xl border px-4 py-3 text-sm outline-none focus:border-[oklch(0.78_0.16_55)]"
              />
            )}
          </div>

          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

          <div className="mt-6">
            <PrimaryButton onClick={() => void submit()} disabled={submitting}>
              {submitting ? "Sending…" : "Send to their AI 🤖"}
            </PrimaryButton>
          </div>
        </Card>
      </Shell>
    );
  }

  return (
    <Shell>
      <Card>
        <p className="text-sm text-[oklch(0.52_0.03_280)]">Train the AI about</p>
        <h1 className="font-display text-3xl">{board.displayName} 🤖</h1>
        <p className="mt-2 text-sm text-[oklch(0.52_0.03_280)]">
          Pick a prompt — your answer helps their AI learn what friends think. Positive-only.
        </p>

        <div className="mt-6 space-y-3">
          {PROMPT_ORDER.map((k) => {
            const meta = PROMPT_META[k];
            return (
              <button
                key={k}
                type="button"
                onClick={() => startPrompt(k)}
                className="flex w-full items-center gap-4 rounded-2xl border border-[oklch(0.92_0.02_280)] bg-white/80 p-4 text-left transition hover:border-[oklch(0.78_0.16_55/0.5)] hover:shadow-sm"
              >
                <span className="text-2xl">{meta.emoji}</span>
                <div>
                  <div className="font-medium">{meta.title}</div>
                  <div className="text-xs text-[oklch(0.52_0.03_280)]">{meta.description}</div>
                </div>
              </button>
            );
          })}
        </div>
      </Card>
    </Shell>
  );
}
