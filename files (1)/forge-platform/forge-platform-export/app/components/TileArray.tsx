"use client";

import { useEffect, useMemo, useState } from "react";

type TileStatus = "nominal" | "warn" | "fault";

interface Tile {
  id: string;
  row: number;
  col: number;
  phase: number;
  amplitude: number;
  status: TileStatus;
}

const ROWS = 8;
const COLS = 14;

function seedTiles(): Tile[] {
  const tiles: Tile[] = [];
  let n = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      n++;
      const roll = Math.random();
      const status: TileStatus = roll > 0.985 ? "fault" : roll > 0.93 ? "warn" : "nominal";
      tiles.push({
        id: `T-${String(n).padStart(3, "0")}`,
        row: r,
        col: c,
        phase: Math.round(Math.random() * 3600) / 10,
        amplitude: Math.round((0.7 + Math.random() * 0.3) * 100) / 100,
        status,
      });
    }
  }
  return tiles;
}

const statusColor: Record<TileStatus, string> = {
  nominal: "var(--signal)",
  warn: "var(--amber)",
  fault: "var(--red)",
};

export function TileArray({
  onSelect,
}: {
  onSelect?: (tile: Tile | null) => void;
}) {
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    setTiles(seedTiles());
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setTick((t) => t + 1);
      setTiles((prev) =>
        prev.map((t) =>
          t.status === "fault"
            ? t
            : {
                ...t,
                phase: Math.round(((t.phase + (Math.random() * 6 - 3) + 360) % 360) * 10) / 10,
                amplitude: Math.max(
                  0.6,
                  Math.min(1, Math.round((t.amplitude + (Math.random() * 0.02 - 0.01)) * 100) / 100)
                ),
              }
        )
      );
    }, 1400);
    return () => clearInterval(interval);
  }, []);

  const summary = useMemo(() => {
    const nominal = tiles.filter((t) => t.status === "nominal").length;
    const warn = tiles.filter((t) => t.status === "warn").length;
    const fault = tiles.filter((t) => t.status === "fault").length;
    return { nominal, warn, fault, total: tiles.length };
  }, [tiles]);

  const selected = tiles.find((t) => t.id === selectedId) ?? null;

  return (
    <div className="w-full">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-text-secondary">
        <span>
          ARRAY_01 &middot; {summary.total} TILES &middot; SYNC {tick.toString().padStart(4, "0")}
        </span>
        <span className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5" style={{ background: statusColor.nominal }} />
            {summary.nominal} NOMINAL
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5" style={{ background: statusColor.warn }} />
            {summary.warn} WARN
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5" style={{ background: statusColor.fault }} />
            {summary.fault} FAULT
          </span>
        </span>
      </div>

      <div
        className="grid gap-[3px] border border-border bg-panel-inset p-3"
        style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
      >
        {tiles.map((t) => {
          const isSelected = t.id === selectedId;
          return (
            <button
              key={t.id}
              onClick={() => {
                const next = isSelected ? null : t.id;
                setSelectedId(next);
                onSelect?.(next ? t : null);
              }}
              title={`${t.id} — ${t.status}`}
              className="group relative aspect-square outline-none"
              style={{
                background: isSelected
                  ? statusColor[t.status]
                  : `color-mix(in srgb, ${statusColor[t.status]} ${
                      t.status === "nominal" ? Math.round(t.amplitude * 55) : 70
                    }%, #10131a)`,
                border: isSelected ? "1px solid #fff" : "1px solid transparent",
                transition: "background 0.4s ease",
              }}
            >
              {t.status === "fault" && (
                <span className="absolute inset-0 animate-blink bg-red/40" />
              )}
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="mt-3 flex flex-wrap gap-x-8 gap-y-1 border border-border bg-panel px-4 py-3 font-mono text-[11px] text-text-secondary">
          <span className="text-text-primary">{selected.id}</span>
          <span>ROW {selected.row} / COL {selected.col}</span>
          <span>PHASE {selected.phase.toFixed(1)}&deg;</span>
          <span>AMPL {selected.amplitude.toFixed(2)}</span>
          <span
            style={{
              color: statusColor[selected.status],
            }}
          >
            {selected.status.toUpperCase()}
          </span>
        </div>
      )}
    </div>
  );
}
