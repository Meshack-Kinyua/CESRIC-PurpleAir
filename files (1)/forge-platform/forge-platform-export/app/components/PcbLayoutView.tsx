const BOARD = { x: 40, y: 30, w: 620, h: 340 };

const COMPONENTS = [
  { x: 90, y: 70, w: 60, h: 60, label: "FPGA" },
  { x: 200, y: 60, w: 40, h: 40, label: "PMIC" },
  { x: 280, y: 60, w: 90, h: 30, label: "DDR4" },
  { x: 280, y: 120, w: 90, h: 30, label: "DDR4" },
  { x: 420, y: 70, w: 50, h: 50, label: "RF FE" },
  { x: 500, y: 80, w: 30, h: 30, label: "PA" },
  { x: 90, y: 180, w: 70, h: 34, label: "MCU" },
  { x: 200, y: 190, w: 34, h: 34, label: "GPS" },
  { x: 280, y: 190, w: 34, h: 34, label: "IMU" },
  { x: 420, y: 180, w: 40, h: 40, label: "DC-DC" },
  { x: 500, y: 180, w: 40, h: 40, label: "DC-DC" },
  { x: 90, y: 270, w: 100, h: 26, label: "Connector" },
  { x: 420, y: 260, w: 110, h: 40, label: "Shield can" },
];

const TRACES = [
  "M150,100 L200,100",
  "M240,80 L280,80",
  "M240,135 L280,135",
  "M370,80 L420,90",
  "M470,90 L500,95",
  "M160,200 L200,207",
  "M234,207 L280,207",
  "M160,197 L200,90",
  "M460,200 L500,200",
  "M120,270 L120,240 L120,214",
  "M475,260 L475,220",
];

export function PcbLayoutView() {
  return (
    <div className="h-full w-full overflow-auto bg-panel-inset p-6">
      <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-text-secondary">
        <span>BOARD_02 &middot; 4-layer &middot; 96mm × 66mm &middot; illustrative layout</span>
        <span className="text-text-tertiary">mockup — not a routed board</span>
      </div>
      <svg viewBox="0 0 700 400" className="min-w-[640px]" style={{ width: "100%", maxWidth: 760 }}>
        <rect
          x={BOARD.x}
          y={BOARD.y}
          width={BOARD.w}
          height={BOARD.h}
          fill="none"
          stroke="var(--green)"
          strokeOpacity={0.5}
          strokeWidth={1.5}
          strokeDasharray="4 3"
        />
        {TRACES.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="var(--signal)" strokeOpacity={0.55} strokeWidth={1.25} />
        ))}
        {COMPONENTS.map((c) => (
          <g key={c.label + c.x}>
            <rect
              x={c.x}
              y={c.y}
              width={c.w}
              height={c.h}
              fill="var(--panel)"
              stroke="var(--border-bright)"
              strokeWidth={1}
            />
            <text
              x={c.x + c.w / 2}
              y={c.y + c.h / 2 + 3}
              textAnchor="middle"
              fill="var(--text-secondary)"
              fontFamily="IBM Plex Mono, monospace"
              fontSize="9"
            >
              {c.label}
            </text>
          </g>
        ))}
      </svg>
      <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-1.5 font-mono text-[11px] text-text-tertiary md:grid-cols-4">
        <span>Layers: 4 (2 signal, 2 plane)</span>
        <span>Impedance: 50Ω controlled</span>
        <span>Min trace/space: 4/4 mil</span>
        <span>Finish: ENIG</span>
      </div>
    </div>
  );
}
