export function Eyebrow({
  children,
  tone = "signal",
}: {
  children: React.ReactNode;
  tone?: "signal" | "amber" | "green" | "muted" | "violet";
}) {
  const dot: Record<string, string> = {
    signal: "bg-signal",
    amber: "bg-amber",
    green: "bg-green",
    muted: "bg-text-tertiary",
    violet: "bg-violet",
  };
  return (
    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-text-secondary">
      <span className={`h-1.5 w-1.5 ${dot[tone]}`} />
      {children}
    </div>
  );
}
