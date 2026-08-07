import { useState } from "react";
import type { VibeMessage } from "@/lib/prompts";
import { PROMPT_META } from "@/lib/prompts";
import { recordGuess } from "@/lib/store";
import { Card, Pill } from "./ui";

const FAKE_FRIENDS = ["Alex", "Jordan", "Sam", "Riley", "Casey", "Morgan"];

export function GuessWhoGame({
  messages,
  onUpdate,
}: {
  messages: VibeMessage[];
  onUpdate: () => void;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  const guessable = messages.filter((m) => !m.guessedByRecipient).slice(-5);
  if (guessable.length === 0) return null;

  const active = guessable.find((m) => m.id === activeId) ?? guessable[guessable.length - 1]!;

  function submitGuess(name: string) {
    const correct = Math.random() > 0.7;
    void recordGuess(active.id, correct).then(() => {
      setResult(
        correct
          ? `Yes! ${name} might've sent that one 👀✨`
          : `Nice try — ${name} says "wasn't me" 😂 keep guessing!`,
      );
      setTimeout(() => {
        setResult(null);
        onUpdate();
      }, 2200);
    });
  }

  return (
    <Card className="mt-6">
      <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[oklch(0.55_0.06_310)]">
        Guess who said it
      </div>
      <h3 className="mt-2 font-display text-xl">Mini-game time 🎮</h3>
      <p className="mt-1 text-sm text-[oklch(0.52_0.03_280)]">
        Tap a friend — wrong guesses are funny, not painful. Senders stay anonymous unless they
        reveal.
      </p>

      <div className="mt-4 rounded-2xl bg-[oklch(0.97_0.02_310)] p-4">
        <div className="text-xs text-[oklch(0.52_0.03_280)]">
          {PROMPT_META[active.kind].emoji} {PROMPT_META[active.kind].title}
        </div>
        <p className="mt-2 font-medium">&ldquo;{active.value}&rdquo;</p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {FAKE_FRIENDS.map((name) => (
          <Pill key={name} onClick={() => submitGuess(name)}>
            {name}
          </Pill>
        ))}
      </div>

      {guessable.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {guessable.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveId(m.id)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs ${
                m.id === active.id
                  ? "bg-[oklch(0.22_0.03_280)] text-white"
                  : "bg-white/80 text-[oklch(0.45_0.03_280)]"
              }`}
            >
              {PROMPT_META[m.kind].emoji}
            </button>
          ))}
        </div>
      )}

      {result && (
        <p className="mt-4 animate-pop rounded-2xl bg-[oklch(0.88_0.08_165/0.3)] p-3 text-sm font-medium">
          {result}
        </p>
      )}

      <p className="mt-4 text-xs text-[oklch(0.52_0.03_280)]">
        Demo mode: guesses are simulated. Production would match optional sender hints.
      </p>
    </Card>
  );
}
