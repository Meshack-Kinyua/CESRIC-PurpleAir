"use client";

import { useState } from "react";

const SUGGESTIONS = [
  "Suggest a matching network for the PA output at 2.4 GHz",
  "Check thermal margin across tile row 3",
  "Flag any parts in this BOM without a trusted-foundry source",
  "Explain why tile T-047 is in fault state",
];

const MOCK_REPLIES: Record<string, string> = {
  "Suggest a matching network for the PA output at 2.4 GHz":
    "A pi-network with C1=1.8pF, L1=3.9nH, C2=1.2pF gets you close to 50Ω at the PA output for this power class — worth verifying against the S-parameters once the amp block is finalized.",
  "Check thermal margin across tile row 3":
    "Row 3 is running 6–9°C below the 125°C junction limit across all tiles, with tile T-034 the tightest margin at 8.4°C. No action needed yet, but it's the one to watch under sustained duty cycle.",
  "Flag any parts in this BOM without a trusted-foundry source":
    "One line — the thermal sense diode array (D1) — is still marked 'review' for sourcing. Everything else in the current BOM has a sourced or alternate-available status.",
  "Explain why tile T-047 is in fault state":
    "T-047 tripped its fault flag on a phase-lock timeout during the last sync cycle — consistent with a transient thermal event rather than a hard failure. Recommend a re-sync before escalating.",
};

export function CopilotPanel() {
  const [messages, setMessages] = useState<{ role: "user" | "ai"; text: string }[]>([]);
  const [pending, setPending] = useState(false);

  function ask(q: string) {
    setMessages((m) => [...m, { role: "user", text: q }]);
    setPending(true);
    setTimeout(() => {
      setMessages((m) => [
        ...m,
        { role: "ai", text: MOCK_REPLIES[q] ?? "Illustrative response — not a live model call." },
      ]);
      setPending(false);
    }, 700);
  }

  return (
    <div className="flex h-full flex-col border-l border-t border-border bg-panel">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-tertiary">
          Design copilot
        </span>
        <span className="font-mono text-[9px] text-text-tertiary">preview — mock responses</span>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {messages.length === 0 && (
          <p className="font-mono text-[11px] leading-relaxed text-text-tertiary">
            Ask about a block, a fault, a BOM line, or a sourcing question. Answers are grounded
            in the current design graph — not a general chatbot.
          </p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`font-mono text-[11px] leading-relaxed ${
              m.role === "user" ? "text-text-primary" : "text-signal-soft"
            }`}
          >
            <span className="mr-2 text-text-tertiary">{m.role === "user" ? "you" : "copilot"}</span>
            {m.text}
          </div>
        ))}
        {pending && <div className="font-mono text-[11px] text-text-tertiary">copilot is thinking…</div>}
      </div>

      <div className="flex flex-wrap gap-2 border-t border-border px-4 py-3">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => ask(s)}
            className="border border-border px-2.5 py-1.5 text-left font-mono text-[10px] text-text-secondary transition hover:border-signal-soft hover:text-text-primary"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
