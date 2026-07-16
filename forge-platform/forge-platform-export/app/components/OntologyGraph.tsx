"use client";

import { useEffect, useState } from "react";

interface Node {
  id: string;
  label: string;
  kind: string;
  x: number;
  y: number;
}

const NODES: Node[] = [
  { id: "program", label: "Program", kind: "root", x: 70, y: 180 },
  { id: "rf-asic", label: "RF Power ASIC", kind: "chip", x: 260, y: 70 },
  { id: "tile-ctrl", label: "Tile Controller SoC", kind: "chip", x: 260, y: 180 },
  { id: "cryo", label: "Cryo / Quantum ASIC", kind: "chip", x: 260, y: 290 },
  { id: "avionics", label: "Avionics board", kind: "board", x: 480, y: 40 },
  { id: "ew", label: "EW / comms payload", kind: "board", x: 480, y: 130 },
  { id: "power", label: "Power conversion", kind: "board", x: 480, y: 220 },
  { id: "supplier-a", label: "Trusted foundry A", kind: "supplier", x: 690, y: 90 },
  { id: "supplier-b", label: "Trusted foundry B", kind: "supplier", x: 690, y: 220 },
  { id: "trl", label: "TRL gate 4", kind: "gate", x: 480, y: 310 },
];

const EDGES: [string, string][] = [
  ["program", "rf-asic"],
  ["program", "tile-ctrl"],
  ["program", "cryo"],
  ["rf-asic", "avionics"],
  ["tile-ctrl", "ew"],
  ["tile-ctrl", "power"],
  ["avionics", "supplier-a"],
  ["ew", "supplier-a"],
  ["power", "supplier-b"],
  ["cryo", "trl"],
];

const kindColor: Record<string, string> = {
  root: "var(--signal)",
  chip: "var(--signal-soft)",
  board: "var(--violet)",
  supplier: "var(--green)",
  gate: "var(--amber)",
};

function nodeById(id: string) {
  return NODES.find((n) => n.id === id)!;
}

export function OntologyGraph() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setPulse((p) => (p + 1) % EDGES.length), 900);
    return () => clearInterval(t);
  }, []);

  const isConnected = (id: string) =>
    hovered === id ||
    EDGES.some(([a, b]) => (a === hovered && b === id) || (b === hovered && a === id));

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox="0 0 760 360" className="min-w-[720px]" style={{ width: "100%", maxWidth: 900 }}>
        {EDGES.map(([a, b], i) => {
          const na = nodeById(a);
          const nb = nodeById(b);
          const active = i === pulse;
          const dim = hovered && !isConnected(a) && !isConnected(b);
          return (
            <line
              key={i}
              x1={na.x}
              y1={na.y}
              x2={nb.x}
              y2={nb.y}
              stroke={active ? "var(--signal-soft)" : "var(--graph-line)"}
              strokeOpacity={dim ? 0.15 : active ? 0.9 : 0.5}
              strokeWidth={active ? 1.75 : 1}
            />
          );
        })}

        {NODES.map((n) => {
          const dim = hovered && !isConnected(n.id) && hovered !== n.id;
          return (
            <g
              key={n.id}
              onMouseEnter={() => setHovered(n.id)}
              onMouseLeave={() => setHovered(null)}
              style={{ cursor: "default", opacity: dim ? 0.35 : 1, transition: "opacity 0.25s" }}
            >
              <circle cx={n.x} cy={n.y} r={5} fill={kindColor[n.kind]} />
              <circle cx={n.x} cy={n.y} r={9} fill="none" stroke={kindColor[n.kind]} strokeOpacity={0.35} />
              <text
                x={n.x + 14}
                y={n.y + 4}
                fill="var(--text-secondary)"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="10.5"
              >
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1.5 font-mono text-[10px] uppercase tracking-[0.15em] text-text-tertiary">
        {Object.entries(kindColor).map(([kind, color]) => (
          <span key={kind} className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
            {kind}
          </span>
        ))}
      </div>
    </div>
  );
}
