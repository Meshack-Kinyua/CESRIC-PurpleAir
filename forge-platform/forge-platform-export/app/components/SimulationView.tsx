function wavePath(amp: number, freq: number, phase: number, width: number, height: number) {
  const points: string[] = [];
  for (let x = 0; x <= width; x += 4) {
    const y = height / 2 - amp * Math.sin((x / width) * Math.PI * freq + phase) * (height / 2 - 6);
    points.push(`${x},${y.toFixed(1)}`);
  }
  return `M${points.join(" L")}`;
}

export function SimulationView() {
  const w = 820;
  const h = 120;
  return (
    <div className="h-full overflow-auto bg-panel-inset p-6">
      <div className="mb-4 font-mono text-[11px] text-text-secondary">
        TRANSIENT · array coherent-combining, 12 tiles, 0–200 ns
      </div>
      <div className="space-y-6">
        {[
          { label: "Combined output power", amp: 1, freq: 4, phase: 0, color: "var(--signal)" },
          { label: "Phase error, tile 07", amp: 0.35, freq: 9, phase: 0.6, color: "var(--amber)" },
          { label: "Thermal drift compensation", amp: 0.6, freq: 2, phase: 1.2, color: "var(--green)" },
        ].map((s) => (
          <div key={s.label} className="border border-border bg-panel p-4">
            <div className="mb-2 font-mono text-[11px] text-text-secondary">{s.label}</div>
            <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ maxWidth: 860 }}>
              <line x1={0} y1={h / 2} x2={w} y2={h / 2} stroke="var(--border)" strokeWidth={1} />
              <path
                d={wavePath(s.amp, s.freq, s.phase, w, h)}
                fill="none"
                stroke={s.color}
                strokeWidth={1.5}
              />
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}
