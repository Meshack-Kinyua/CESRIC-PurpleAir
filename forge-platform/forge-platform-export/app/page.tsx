import Link from "next/link";
import { Eyebrow } from "./components/Eyebrow";
import { TileArray } from "./components/TileArray";
import { OntologyGraph } from "./components/OntologyGraph";

const PILLARS = [
  {
    tag: "SCHEMATIC",
    title: "Control-loop schematic capture",
    body: "Draft phase, amplitude, thermal and fault-detection loops the way you'd draft an RF chain — not a generic net editor. Symbols understand continuous-wave power domains from the start.",
  },
  {
    tag: "COPILOT",
    title: "AI design copilot, grounded in your graph",
    body: "Ask it to size a matching network, explain a fault, or flag an unsourced part — answers come from the actual design and BOM in front of it, not a general-purpose chatbot bolted on top.",
  },
  {
    tag: "ONTOLOGY",
    title: "One graph, every relationship",
    body: "Programs, chips, boards, suppliers and TRL gates live in a single connected model — so a sourcing risk or a fault on one tile is traceable straight back to the program it affects.",
  },
  {
    tag: "VALIDATE",
    title: "TRL-aware validation gates",
    body: "Every block carries a technology-readiness state. Promote a design from lab demo to qualified variant with a review trail your program office can actually audit.",
  },
];

const PORTFOLIO = [
  { title: "RF power ASICs", body: "Continuous-wave phase, amplitude and thermal control for energy-dominant apertures and comms front-ends." },
  { title: "Avionics & flight electronics", body: "Sensor fusion, navigation and control boards built to defense-grade review workflows." },
  { title: "EW, comms & sensor payloads", body: "Signal-chain boards for electronic warfare, satellite comms, and high-speed sensor front-ends." },
  { title: "Power & compute electronics", body: "DC-DC conversion, power planes, and control boards for satellite buses, data infrastructure and industrial systems." },
];

const COMPLIANCE = [
  {
    title: "US data residency by default",
    body: "Design data never leaves U.S. jurisdiction unless a project is explicitly marked for export — the boundary defense teams actually need, not a policy PDF.",
  },
  {
    title: "On-prem & air-gapped deployment",
    body: "Run the full workspace disconnected for classified or special-access programs, with the same interface engineers already know from the cloud tier.",
  },
  {
    title: "Full audit trail",
    body: "Every edit, export and permission change is logged against a person and a project — the record a CMMC or ITAR review actually asks for.",
  },
];

const ROADMAP = [
  { phase: "Phase 0", trl: "2–4", milestone: "Test ASICs, lab demos", state: "signal" as const },
  { phase: "Phase 1", trl: "4–6", milestone: "Tile-level validation", state: "signal" as const },
  { phase: "Phase 2", trl: "6–8", milestone: "Space-qualified variants", state: "amber" as const },
  { phase: "Phase 3", trl: "8–9", milestone: "Mass production", state: "green" as const },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-void">
      <header className="sticky top-0 z-20 border-b border-border bg-void/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-6 w-6 items-center justify-center border border-signal font-mono text-[10px] text-signal">
              F
            </span>
            <span className="font-mono text-sm tracking-[0.15em] text-text-primary">FORGE</span>
          </div>
          <nav className="hidden items-center gap-8 font-mono text-[11px] uppercase tracking-[0.15em] text-text-secondary md:flex">
            <a href="#platform" className="transition hover:text-text-primary">Platform</a>
            <a href="#chip-library" className="transition hover:text-text-primary">Chip Library</a>
          </nav>
          <Link
            href="/workspace"
            className="border border-signal px-4 py-2 font-mono text-[11px] uppercase tracking-[0.15em] text-signal transition hover:bg-signal hover:text-void"
          >
            Open Workspace →
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-border bg-grid">
        <div className="mx-auto max-w-[1400px] px-6 pb-20 pt-16 md:pt-24">
          <Eyebrow>Virtual design environment · defense, space &amp; high-tech hardware</Eyebrow>
          <h1 className="mt-6 max-w-4xl text-[2.75rem] font-medium leading-[1.05] text-text-primary md:text-[4rem]">
            Design hardware for systems that can&apos;t afford to fail.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-text-secondary">
            FORGE is a browser-native design surface for RF power ASICs, tile controller SoCs,
            and the boards and payload electronics around them — with an AI copilot grounded in
            your actual design graph, not a general chatbot. Built for defense primes and
            high-tech companies taking a program from bench test to fielded system, without
            switching tools along the way.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/workspace"
              className="bg-signal px-6 py-3 font-mono text-[12px] uppercase tracking-[0.15em] text-void transition hover:opacity-90"
            >
              Launch design workspace
            </Link>
            <span className="font-mono text-[11px] text-text-tertiary">
              No install · runs in-browser · SOC 2-aligned infra
            </span>
          </div>

          <div className="mt-16 border border-border bg-panel/60 p-5">
            <div className="mb-4 flex items-center justify-between">
              <Eyebrow tone="green">Live preview — tile controller array</Eyebrow>
              <span className="font-mono text-[10px] text-text-tertiary">
                click a tile to inspect its control loop
              </span>
            </div>
            <TileArray />
          </div>
        </div>
      </section>

      <section id="platform" className="mx-auto max-w-[1400px] px-6 py-20">
        <Eyebrow>Core surfaces</Eyebrow>
        <h2 className="mt-4 max-w-xl text-3xl font-medium text-text-primary">
          Built for high-consequence hardware, wherever it's headed.
        </h2>
        <div className="mt-10 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((p) => (
            <div key={p.tag} className="bg-void p-7">
              <span className="font-mono text-[11px] tracking-[0.2em] text-signal">{p.tag}</span>
              <h3 className="mt-4 text-lg font-medium text-text-primary">{p.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-text-secondary">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ontology graph */}
      <section className="border-t border-border bg-panel/30">
        <div className="mx-auto max-w-[1400px] px-6 py-20">
          <Eyebrow tone="signal">The connected model</Eyebrow>
          <h2 className="mt-4 max-w-2xl text-3xl font-medium text-text-primary">
            Every program, chip, board and supplier — one graph.
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-text-secondary">
            Hover a node. A TRL gate, a sourcing risk, or a fault doesn&apos;t live in isolation —
            it's traceable through the relationships that actually connect your program.
          </p>
          <div className="mt-10 border border-border bg-panel/60 p-6">
            <OntologyGraph />
          </div>
        </div>
      </section>

      {/* broader portfolio */}
      <section id="chip-library" className="border-t border-border">
        <div className="mx-auto max-w-[1400px] px-6 py-20">
          <Eyebrow tone="violet">Beyond the flagship chip</Eyebrow>
          <h2 className="mt-4 max-w-2xl text-3xl font-medium text-text-primary">
            One design surface for defense, space, and high-tech hardware.
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-text-secondary">
            The RF power ASIC is the flagship — but the platform isn&apos;t built around one
            product or one market. It covers the electronics that surround high-consequence
            silicon, for defense primes and high-tech companies alike, so a program can stay on
            one platform from chip to board.
          </p>
          <div className="mt-10 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {PORTFOLIO.map((p) => (
              <div key={p.title} className="bg-void p-6">
                <h3 className="text-sm font-medium text-text-primary">{p.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-text-secondary">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* compliance */}
      <section className="border-t border-border bg-panel/40">
        <div className="mx-auto max-w-[1400px] px-6 py-20">
          <Eyebrow tone="amber">Built for the customer, not retrofitted</Eyebrow>
          <h2 className="mt-4 max-w-2xl text-3xl font-medium text-text-primary">
            Cloud-native where you can be. On-prem where you must be.
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-text-secondary">
            ITAR-controlled technical data can&apos;t leave U.S. jurisdiction or reach a
            non-U.S. person without a license — which is why air-gapped deployment is still
            standard for the most sensitive programs. FORGE is built around that constraint
            from day one instead of bolting it on after a breach.
          </p>
          <div className="mt-10 grid gap-px border border-border bg-border md:grid-cols-3">
            {COMPLIANCE.map((c) => (
              <div key={c.title} className="bg-void p-7">
                <h3 className="text-sm font-medium text-text-primary">{c.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-text-secondary">{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-panel/40">
        <div className="mx-auto max-w-[1400px] px-6 py-20">
          <Eyebrow tone="amber">Program gates</Eyebrow>
          <h2 className="mt-4 max-w-xl text-3xl font-medium text-text-primary">
            Capital-efficient, TRL-gated by design.
          </h2>
          <div className="mt-10 overflow-hidden border border-border">
            {ROADMAP.map((r, i) => (
              <div
                key={r.phase}
                className={`grid grid-cols-[120px_90px_1fr_120px] items-center px-5 py-4 font-mono text-[12px] ${
                  i !== ROADMAP.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <span className="text-text-primary">{r.phase}</span>
                <span className="text-text-tertiary">TRL {r.trl}</span>
                <span className="text-text-secondary">{r.milestone}</span>
                <span
                  className={`justify-self-end uppercase tracking-[0.15em] ${
                    r.state === "signal"
                      ? "text-signal"
                      : r.state === "amber"
                      ? "text-amber"
                      : "text-green"
                  }`}
                >
                  {r.state === "green" ? "target" : "in scope"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="mx-auto max-w-[1400px] px-6 py-16">
        <div className="flex flex-col items-start justify-between gap-6 border border-border p-10 md:flex-row md:items-center">
          <div>
            <h3 className="text-2xl font-medium text-text-primary">
              Take a control loop from lab demo to tile-level validation.
            </h3>
            <p className="mt-2 text-sm text-text-secondary">
              Open the workspace — no account required for the preview build.
            </p>
          </div>
          <Link
            href="/workspace"
            className="whitespace-nowrap border border-signal px-6 py-3 font-mono text-[12px] uppercase tracking-[0.15em] text-signal transition hover:bg-signal hover:text-void"
          >
            Open Workspace →
          </Link>
        </div>
      </footer>
    </div>
  );
}
