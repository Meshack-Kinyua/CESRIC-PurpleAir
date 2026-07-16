"use client";

const ITEMS = [
  { id: "schematic", label: "SCH" },
  { id: "tiles", label: "ARR" },
  { id: "layout", label: "LAY" },
  { id: "simulation", label: "SIM" },
  { id: "bom", label: "BOM" },
  { id: "library", label: "LIB" },
];

export function SideNav({
  active,
  onChange,
}: {
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex w-14 flex-col items-center gap-1 border-r border-border bg-panel py-3">
      {ITEMS.map((item) => (
        <button
          key={item.id}
          onClick={() => onChange(item.id)}
          className={`flex h-11 w-11 flex-col items-center justify-center border font-mono text-[9px] tracking-wider transition ${
            active === item.id
              ? "border-signal bg-signal/10 text-signal"
              : "border-transparent text-text-tertiary hover:text-text-secondary"
          }`}
        >
          {item.label}
        </button>
      ))}
      <div className="mt-auto flex flex-col items-center gap-1 pb-1 pt-4">
        <span
          title="Data residency: US-only, on-prem deployment"
          className="flex h-7 w-7 items-center justify-center border border-amber/50 font-mono text-[8px] text-amber"
        >
          ITAR
        </span>
      </div>
    </div>
  );
}
