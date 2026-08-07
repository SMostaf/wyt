import type { AiThoughts } from "@/lib/ai-thoughts-types";

export function AiThoughtsCard({
  thoughts,
  displayName,
}: {
  thoughts: AiThoughts;
  displayName: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[oklch(0.55_0.12_280)] via-[oklch(0.65_0.14_310)] to-[oklch(0.75_0.14_55)] p-[1px] shadow-soft">
      <div className="rounded-[23px] bg-white/95 p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[oklch(0.55_0.06_310)]">
            What my AI thinks
          </div>
          <span className="rounded-full bg-[oklch(0.97_0.02_310)] px-2 py-0.5 text-[10px] font-medium text-[oklch(0.45_0.06_310)]">
            {thoughts.source === "openai" ? "GPT-4o mini" : "Local AI"}
          </span>
        </div>

        <h3 className="mt-3 font-display text-2xl leading-snug">{thoughts.headline}</h3>

        <div className="mt-4 inline-flex rounded-full bg-[oklch(0.97_0.02_55)] px-3 py-1 text-sm font-medium">
          {thoughts.vibeLabel}
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[oklch(0.35_0.04_280)]">
          {thoughts.portrait}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {thoughts.traits.map((trait) => (
            <span
              key={trait}
              className="rounded-full bg-[oklch(0.75_0.14_310/0.12)] px-3 py-1 text-sm font-medium"
            >
              {trait}
            </span>
          ))}
        </div>

        <p className="mt-5 text-xs text-[oklch(0.52_0.03_280)]">
          Trained on {thoughts.inputCount} friend response{thoughts.inputCount === 1 ? "" : "s"} about{" "}
          {displayName}. For fun — not fortune-telling.
        </p>
      </div>
    </div>
  );
}
