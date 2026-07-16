import Link from "next/link";

export function TopBar() {
  return (
    <div className="flex h-12 items-center justify-between border-b border-border bg-panel px-4">
      <div className="flex items-center gap-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center border border-signal font-mono text-[9px] text-signal">
            F
          </span>
          <span className="font-mono text-xs tracking-[0.15em] text-text-primary">FORGE</span>
        </Link>
        <span className="text-text-tertiary">/</span>
        <span className="font-mono text-xs text-text-secondary">synergy-labs</span>
        <span className="text-text-tertiary">/</span>
        <span className="font-mono text-xs text-text-primary">ai-on-rf-flagship</span>
        <span className="ml-1 border border-border px-1.5 py-0.5 font-mono text-[10px] text-text-tertiary">
          rev 14
        </span>
      </div>
      <div className="flex items-center gap-5 font-mono text-[11px] text-text-secondary">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 animate-blink bg-green" />
          3 online
        </span>
        <span>DRC 0 errors</span>
        <button className="border border-border px-3 py-1.5 text-text-primary transition hover:border-border-bright">
          Export
        </button>
      </div>
    </div>
  );
}
