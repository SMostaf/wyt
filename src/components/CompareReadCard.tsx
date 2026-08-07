import { useMemo } from "react";
import type { AiThoughts } from "@/lib/ai-thoughts-types";
import type { VibeMessage } from "@/lib/prompts";
import {
  buildCompareRows,
  buildFriendSignals,
  compareShareSnippet,
} from "@/lib/compare-read";

export function CompareReadCard({
  messages,
  thoughts,
}: {
  messages: VibeMessage[];
  thoughts: AiThoughts;
}) {
  const signals = useMemo(() => buildFriendSignals(messages), [messages]);
  const rows = useMemo(
    () => buildCompareRows(signals, thoughts.traits, thoughts.vibeLabel),
    [signals, thoughts.traits, thoughts.vibeLabel],
  );
  const groundedCount = rows.filter((r) => r.grounded).length;

  return (
    <section className="mt-6 overflow-hidden rounded-3xl border border-[oklch(0.9_0.02_280)] bg-white/90 shadow-soft">
      <div className="border-b border-[oklch(0.94_0.02_280)] px-5 py-4">
        <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[oklch(0.55_0.06_310)]">
          Compare
        </div>
        <h3 className="mt-1 font-display text-xl">What friends said vs what AI inferred</h3>
        <p className="mt-1 text-xs text-[oklch(0.52_0.03_280)]">
          {groundedCount} of {rows.length} AI lines trace back to real friend signals — not made up
          from thin air.
        </p>
      </div>

      <div className="hidden grid-cols-2 gap-px bg-[oklch(0.92_0.02_280)] md:grid">
        <div className="bg-[oklch(0.98_0.01_165)] px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-[oklch(0.45_0.05_165)]">
          👥 Friends said
        </div>
        <div className="bg-[oklch(0.98_0.01_310)] px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-[oklch(0.45_0.06_310)]">
          🤖 AI inferred
        </div>
      </div>

      <ul className="divide-y divide-[oklch(0.94_0.02_280)]">
        {rows.map((row) => (
          <li key={row.id} className="grid md:grid-cols-2 md:gap-px md:bg-[oklch(0.94_0.02_280)]">
            <div className="bg-white p-4 md:bg-[oklch(0.99_0.01_165)]">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[oklch(0.52_0.03_280)]">
                  {row.label}
                </span>
                <span className="md:hidden text-xs text-[oklch(0.55_0.03_280)]">· friends</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[oklch(0.28_0.04_280)]">
                {row.friendsSaid}
              </p>
            </div>
            <div className="border-t border-[oklch(0.94_0.02_280)] bg-[oklch(0.99_0.005_280)] p-4 md:border-t-0 md:bg-[oklch(0.99_0.01_310)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[oklch(0.52_0.03_280)] md:invisible md:h-0 md:overflow-hidden">
                  {row.label}
                </span>
                <span className="md:hidden text-xs text-[oklch(0.55_0.03_280)]">AI →</span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    row.grounded
                      ? "bg-[oklch(0.88_0.08_165/0.35)] text-[oklch(0.35_0.06_165)]"
                      : "bg-[oklch(0.95_0.02_280)] text-[oklch(0.55_0.03_280)]"
                  }`}
                  title={row.grounded ? "Traces to friend data" : "AI synthesis"}
                >
                  {row.grounded ? "grounded ✓" : "synthesis"}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed font-medium text-[oklch(0.28_0.04_280)]">
                {row.aiInferred}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <div className="border-t border-[oklch(0.94_0.02_280)] bg-[oklch(0.98_0.01_80)] px-5 py-3 text-xs text-[oklch(0.52_0.03_280)]">
        {compareShareSnippet(rows)}
      </div>
    </section>
  );
}
