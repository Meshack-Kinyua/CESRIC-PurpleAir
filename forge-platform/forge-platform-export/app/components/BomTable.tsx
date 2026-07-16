const ROWS = [
  { ref: "U1", part: "AI-on-RF Control ASIC", pkg: "QFN-48", qty: 168, status: "sourced" },
  { ref: "U2", part: "RF Tile Controller SoC", pkg: "MCM-BGA", qty: 12, status: "sourced" },
  { ref: "Y1", part: "TCXO reference, 100 MHz", pkg: "3.2×2.5mm", qty: 12, status: "sourced" },
  { ref: "L1–L4", part: "RF choke, 2.4 GHz", pkg: "0402", qty: 672, status: "alt available" },
  { ref: "D1", part: "Thermal sense diode array", pkg: "SOT-23", qty: 168, status: "review" },
];

const statusColor: Record<string, string> = {
  sourced: "text-green",
  "alt available": "text-amber",
  review: "text-red",
};

export function BomTable() {
  return (
    <div className="h-full overflow-auto bg-panel-inset p-4">
      <table className="w-full border-collapse font-mono text-[12px]">
        <thead>
          <tr className="border-b border-border text-left text-text-tertiary">
            <th className="px-3 py-2 font-normal">Ref</th>
            <th className="px-3 py-2 font-normal">Part</th>
            <th className="px-3 py-2 font-normal">Package</th>
            <th className="px-3 py-2 font-normal">Qty</th>
            <th className="px-3 py-2 font-normal">Status</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((r) => (
            <tr key={r.ref} className="border-b border-border/60 text-text-secondary">
              <td className="px-3 py-2.5 text-text-primary">{r.ref}</td>
              <td className="px-3 py-2.5">{r.part}</td>
              <td className="px-3 py-2.5">{r.pkg}</td>
              <td className="px-3 py-2.5">{r.qty}</td>
              <td className={`px-3 py-2.5 ${statusColor[r.status]}`}>{r.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
