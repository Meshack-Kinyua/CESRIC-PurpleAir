const PARAMS = [
  { label: "Frequency band", value: "2.0 – 2.45 GHz" },
  { label: "Power class", value: "10–100 W / domain" },
  { label: "Phase resolution", value: "0.1°" },
  { label: "Process node", value: "SiGe BiCMOS" },
  { label: "Rad-hardening", value: "Enabled (v2)" },
  { label: "Thermal limit", value: "125 °C junction" },
];

export function InspectorPanel() {
  return (
    <div className="flex h-full flex-col border-l border-b border-border bg-panel">
      <div className="border-b border-border px-4 py-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-tertiary">
          Block properties
        </span>
        <div className="mt-1 font-mono text-sm text-text-primary">AI-on-RF Control ASIC</div>
      </div>
      <div className="flex-1 divide-y divide-border overflow-y-auto">
        {PARAMS.map((p) => (
          <div key={p.label} className="flex items-center justify-between px-4 py-2.5">
            <span className="font-mono text-[11px] text-text-secondary">{p.label}</span>
            <span className="font-mono text-[11px] text-text-primary">{p.value}</span>
          </div>
        ))}
      </div>
      <div className="border-t border-border px-4 py-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-tertiary">
          Validation
        </span>
        <div className="mt-2 space-y-1.5 font-mono text-[11px]">
          <div className="flex items-center gap-2 text-green">
            <span className="h-1 w-1 bg-green" /> Thermal envelope — pass
          </div>
          <div className="flex items-center gap-2 text-green">
            <span className="h-1 w-1 bg-green" /> Phase coherence — pass
          </div>
          <div className="flex items-center gap-2 text-amber">
            <span className="h-1 w-1 bg-amber" /> Radiation margin — review
          </div>
        </div>
      </div>
    </div>
  );
}
