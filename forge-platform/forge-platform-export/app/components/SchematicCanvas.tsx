const BLOCKS = [
  { id: "ref", x: 40, y: 160, w: 130, h: 60, label: "Reference clock", sub: "sync input" },
  { id: "phase", x: 240, y: 80, w: 150, h: 60, label: "Phase control", sub: "0.1° resolution" },
  { id: "amp", x: 240, y: 240, w: 150, h: 60, label: "Amplitude control", sub: "real-time balance" },
  { id: "pa", x: 470, y: 160, w: 150, h: 60, label: "Power amplifier", sub: "10–100 W" },
  { id: "elem", x: 700, y: 160, w: 130, h: 60, label: "RF element", sub: "aperture tile" },
  { id: "sense", x: 470, y: 320, w: 150, h: 60, label: "Thermal / fault sense", sub: "self-healing" },
];

const WIRES: [string, string][] = [
  ["ref", "phase"],
  ["ref", "amp"],
  ["phase", "pa"],
  ["amp", "pa"],
  ["pa", "elem"],
  ["pa", "sense"],
];

function center(b: (typeof BLOCKS)[number]) {
  return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
}

export function SchematicCanvas() {
  const map = Object.fromEntries(BLOCKS.map((b) => [b.id, b]));
  return (
    <div className="h-full w-full overflow-auto bg-panel-inset bg-grid p-6">
      <svg viewBox="0 0 900 440" className="min-w-[820px]" style={{ width: "100%", maxWidth: 980 }}>
        <defs>
          <marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="var(--signal)" />
          </marker>
        </defs>

        {WIRES.map(([from, to], i) => {
          const a = center(map[from]);
          const b = center(map[to]);
          return (
            <line
              key={i}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="var(--signal)"
              strokeOpacity={0.45}
              strokeWidth={1.5}
              markerEnd="url(#arrow)"
            />
          );
        })}

        {BLOCKS.map((b) => (
          <g key={b.id}>
            <rect
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              fill="var(--panel)"
              stroke="var(--border-bright)"
              strokeWidth={1}
            />
            <text
              x={b.x + 12}
              y={b.y + 26}
              fill="var(--text-primary)"
              fontFamily="IBM Plex Mono, monospace"
              fontSize="12"
            >
              {b.label}
            </text>
            <text
              x={b.x + 12}
              y={b.y + 44}
              fill="var(--text-tertiary)"
              fontFamily="IBM Plex Mono, monospace"
              fontSize="10"
            >
              {b.sub}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
