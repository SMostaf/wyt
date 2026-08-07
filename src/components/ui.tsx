import { Link } from "react-router-dom";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`inline-flex items-center gap-2 ${className}`}>
      <span className="relative flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-[oklch(0.78_0.16_55)] to-[oklch(0.75_0.14_310)] shadow-soft">
        <span className="text-lg">✨</span>
      </span>
      <span className="font-display text-xl font-semibold tracking-tight">CoolVibes</span>
    </Link>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-lg items-center justify-between px-5 py-5">
        <Logo />
        <Link
          to="/create"
          className="rounded-full bg-[oklch(0.22_0.03_280)] px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
        >
          Get your link
        </Link>
      </header>
      <main className="mx-auto max-w-lg px-5 pb-16">{children}</main>
    </div>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-3xl border border-white/60 bg-white/80 p-6 shadow-soft backdrop-blur-sm ${className}`}
    >
      {children}
    </div>
  );
}

export function Pill({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
        active
          ? "border-[oklch(0.78_0.16_55)] bg-[oklch(0.78_0.16_55/0.15)] text-[oklch(0.35_0.06_55)]"
          : "border-[oklch(0.88_0.02_280)] bg-white/70 text-[oklch(0.45_0.03_280)] hover:border-[oklch(0.78_0.16_55/0.5)]"
      }`}
    >
      {children}
    </button>
  );
}

export function PrimaryButton({
  children,
  disabled,
  onClick,
  type = "button",
}: {
  children: React.ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="w-full rounded-full bg-gradient-to-r from-[oklch(0.78_0.16_55)] to-[oklch(0.75_0.14_310)] py-3.5 text-sm font-semibold text-white shadow-soft transition hover:opacity-95 disabled:opacity-40"
    >
      {children}
    </button>
  );
}
