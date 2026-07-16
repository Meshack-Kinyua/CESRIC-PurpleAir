"use client";

import { useState } from "react";
import { TopBar } from "../components/TopBar";
import { SideNav } from "../components/SideNav";
import { InspectorPanel } from "../components/InspectorPanel";
import { StatusBar } from "../components/StatusBar";
import { SchematicCanvas } from "../components/SchematicCanvas";
import { TileArray } from "../components/TileArray";
import { BomTable } from "../components/BomTable";
import { SimulationView } from "../components/SimulationView";
import { PcbLayoutView } from "../components/PcbLayoutView";
import { CopilotPanel } from "../components/CopilotPanel";

const TITLES: Record<string, string> = {
  schematic: "Control-loop schematic",
  tiles: "Tile controller array",
  layout: "PCB layout",
  simulation: "Coherent-combining simulation",
  bom: "Bill of materials",
  library: "Chip & board library",
};

export default function Workspace() {
  const [active, setActive] = useState("schematic");

  return (
    <div className="flex h-screen flex-col bg-void">
      <TopBar />
      <div className="flex min-h-0 flex-1">
        <SideNav active={active} onChange={setActive} />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center justify-between border-b border-border bg-panel px-4 py-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-text-secondary">
              {TITLES[active]}
            </span>
            <span className="font-mono text-[10px] text-text-tertiary">read-only preview</span>
          </div>
          <div className="min-h-0 flex-1">
            {active === "schematic" && <SchematicCanvas />}
            {active === "tiles" && (
              <div className="h-full overflow-auto bg-panel-inset p-6">
                <TileArray />
              </div>
            )}
            {active === "layout" && <PcbLayoutView />}
            {active === "simulation" && <SimulationView />}
            {active === "bom" && <BomTable />}
            {active === "library" && (
              <div className="flex h-full items-center justify-center bg-panel-inset">
                <span className="font-mono text-[11px] text-text-tertiary">
                  Chip &amp; board library — connect a parts source to populate
                </span>
              </div>
            )}
          </div>
        </div>
        <div className="flex w-72 flex-col">
          <div className="h-1/2 min-h-0 overflow-y-auto">
            <InspectorPanel />
          </div>
          <div className="h-1/2 min-h-0">
            <CopilotPanel />
          </div>
        </div>
      </div>
      <StatusBar />
    </div>
  );
}
