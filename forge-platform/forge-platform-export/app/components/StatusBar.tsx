export function StatusBar() {
  return (
    <div className="flex h-7 items-center justify-between border-t border-border bg-panel px-4 font-mono text-[10px] text-text-tertiary">
      <div className="flex items-center gap-4">
        <span>GRID 28px</span>
        <span>SNAP ON</span>
        <span>NODE 112,64</span>
      </div>
      <div className="flex items-center gap-4">
        <span className="flex items-center gap-1.5 text-green">
          <span className="h-1.5 w-1.5 bg-green" /> connected
        </span>
        <span>autosave · 2s ago</span>
      </div>
    </div>
  );
}
