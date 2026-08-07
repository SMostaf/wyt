import { Link } from "react-router-dom";
import { Shell, Card } from "@/components/ui";

const STEPS = [
  {
    emoji: "🔗",
    title: "Drop your link",
    body: "Create a page, share it in your story — “train my AI.”",
  },
  {
    emoji: "💬",
    title: "Friends respond",
    body: "Quick prompts: one word, a compliment, vibe poll, playful guesses.",
  },
  {
    emoji: "🤖",
    title: "AI synthesizes",
    body: "After 3+ responses, your AI writes what it thinks of you — shareable.",
  },
  {
    emoji: "📸",
    title: "Post the read",
    body: "Copy the card for your story. Friends make their own. Loop repeats.",
  },
];

export function LandingPage() {
  return (
    <Shell>
      <section className="pt-4 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/60 px-3 py-1 text-xs font-medium text-[oklch(0.45_0.03_280)]">
          <span className="animate-pulse-glow">🤖</span> Friends train it · AI reveals you
        </div>
        <h1 className="mt-6 font-display text-4xl leading-[1.05] md:text-5xl">
          What my AI thinks of <span className="text-gradient-glow">you</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-[oklch(0.52_0.03_280)]">
          Share a link. Friends answer structured prompts about you. Your AI reads the signals and
          writes a personal portrait — fun, flattering, built for stories.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/create"
            className="rounded-full bg-gradient-to-r from-[oklch(0.55_0.12_280)] to-[oklch(0.75_0.14_310)] px-8 py-3.5 text-sm font-semibold text-white shadow-soft"
          >
            Create my AI link
          </Link>
          <a
            href="#how"
            className="rounded-full border border-white/80 bg-white/50 px-8 py-3.5 text-sm font-medium"
          >
            How it works
          </a>
        </div>
      </section>

      <section className="mt-12">
        <Card className="text-center">
          <div className="text-3xl">🤖✨</div>
          <p className="mt-3 font-display text-lg leading-snug">
            &ldquo;You&apos;re chaotic good energy with a loyal core — the friend who turns Tuesday
            into a core memory.&rdquo;
          </p>
          <p className="mt-3 text-xs text-[oklch(0.55_0.03_280)]">
            Preview — generated from 12 friend responses
          </p>
        </Card>
      </section>

      <section id="how" className="mt-14 space-y-4">
        <h2 className="font-display text-2xl">How it works</h2>
        {STEPS.map((f) => (
          <Card key={f.title}>
            <div className="flex gap-4">
              <span className="text-2xl">{f.emoji}</span>
              <div>
                <h3 className="font-display text-lg">{f.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[oklch(0.52_0.03_280)]">{f.body}</p>
              </div>
            </div>
          </Card>
        ))}
      </section>

      <section className="mt-14">
        <Card>
          <h2 className="font-display text-xl">Why this hits different</h2>
          <ul className="mt-4 space-y-2 text-sm text-[oklch(0.45_0.03_280)]">
            <li>• Not a blank insult box — structured, positive prompts only</li>
            <li>• AI read feels personal because friends fed it real data</li>
            <li>• Shareable card designed for Instagram / TikTok stories</li>
            <li>• Set <code className="text-xs">OPENAI_API_KEY</code> for GPT reads; works offline with local AI too</li>
          </ul>
        </Card>
      </section>

      <p className="mt-10 text-center text-xs text-[oklch(0.55_0.03_280)]">
        13+ · For fun · Not therapy or fortune-telling · Report anytime
      </p>
    </Shell>
  );
}
