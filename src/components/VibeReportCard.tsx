import type { VibeReport } from "@/lib/vibe-report";

export function VibeReportCard({
  report,
  displayName,
}: {
  report: VibeReport;
  displayName: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[oklch(0.78_0.16_55)] via-[oklch(0.82_0.12_45)] to-[oklch(0.75_0.14_310)] p-[1px] shadow-soft">
      <div className="rounded-[23px] bg-white/95 p-6">
        <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[oklch(0.55_0.06_55)]">
          Weekly vibe report
        </div>
        <h3 className="mt-2 font-display text-2xl">{displayName}&apos;s glow ✨</h3>
        <p className="mt-1 text-sm text-[oklch(0.52_0.03_280)]">
          {report.total} friend{report.total === 1 ? "" : "s"} sent hype
        </p>

        {report.topPoll && (
          <div className="mt-5 rounded-2xl bg-[oklch(0.97_0.02_55)] p-4">
            <div className="text-xs text-[oklch(0.52_0.03_280)]">Dominant vibe</div>
            <div className="mt-1 text-lg font-semibold">
              {report.topPoll.emoji} {report.topPoll.label}
              <span className="ml-2 text-sm font-normal text-[oklch(0.52_0.03_280)]">
                ×{report.topPoll.count}
              </span>
            </div>
          </div>
        )}

        {report.topAdjectives.length > 0 && (
          <div className="mt-4">
            <div className="text-xs text-[oklch(0.52_0.03_280)]">Friends say you&apos;re</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {report.topAdjectives.map((a) => (
                <span
                  key={a.word}
                  className="rounded-full bg-[oklch(0.75_0.14_310/0.12)] px-3 py-1 text-sm font-medium"
                >
                  {a.word}
                  {a.count > 1 && (
                    <span className="ml-1 text-xs opacity-60">×{a.count}</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        )}

        {report.appreciationHighlights.length > 0 && (
          <div className="mt-4 space-y-2">
            <div className="text-xs text-[oklch(0.52_0.03_280)]">Recent hype</div>
            {report.appreciationHighlights.map((line, i) => (
              <p key={i} className="text-sm leading-relaxed text-[oklch(0.35_0.04_280)]">
                &ldquo;{line}&rdquo;
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
