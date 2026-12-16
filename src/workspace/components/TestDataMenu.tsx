import { useRef, useState } from "react";
import { ChevronDown, ClipboardPaste, Database, Download, FileJson, RotateCcw } from "lucide-react";
import { useTestData } from "../../test-data/store";
import type { TestDataAction } from "../../test-data/types";

export function TestDataMenu({ pageKey }: { pageKey: string }) {
  const adapter = useTestData(state => state.adapters[pageKey]);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const file = useRef<HTMLInputElement>(null);
  if (!adapter) return null;
  function run(action: TestDataAction) {
    if (!adapter) return;
    if (action !== "populate" && !window.confirm("Replace the current preview data?")) return;
    if (action === "populate" && !window.confirm("Populate the form with sample values? Unsaved changes will be replaced.")) return;
    adapter.run(action); setOpen(false); setMessage("");
  }
  function exportData() {
    if (!adapter) return;
    const blob = new Blob([JSON.stringify(adapter.exportData(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url; link.download = pageKey.replaceAll("/", "-") + "-test-data.json"; link.click(); URL.revokeObjectURL(url);
    setOpen(false); setMessage("");
  }
  return <div className="ds-test-data" onKeyDown={e => { if (e.key === "Escape") setOpen(false); }} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
    <button type="button" className="ds-test-trigger" aria-label="Test data" title="Test data" aria-expanded={open} onClick={() => { setOpen(v => !v); setMessage(""); }}><Database size={16} /><span>Test data</span><ChevronDown size={14} /></button>
    <input ref={file} type="file" accept=".json,application/json" hidden onChange={async e => {
      const selected = e.target.files?.[0]; e.target.value = "";
      if (!selected || !adapter) return;
      try {
        if (selected.size > 1024 * 1024) throw new Error("JSON must be smaller than 1 MB.");
        const data: unknown = JSON.parse(await selected.text());
        if (!window.confirm("Replace the current preview data with this JSON?")) return;
        adapter.importData(data); setMessage(""); setOpen(false);
      } catch (error) { setMessage(error instanceof Error ? error.message : "Import failed."); setOpen(true); }
    }} />
    {open && <div className="ds-test-menu">
      <small>TEST DATA · PREVIEW ONLY</small>
      <button type="button" onClick={() => run("populate")}><ClipboardPaste size={17} /><span><strong>Populate current form</strong><small>Fill fields with sample values.</small></span></button>
      <button type="button" onClick={() => run("samples")}><Database size={17} /><span><strong>Load sample entries</strong><small>Populate saved entries for this section.</small></span></button>
      <button type="button" onClick={() => file.current?.click()}><FileJson size={17} /><span><strong>Import JSON</strong><small>Load custom preview data.</small></span></button>
      <button type="button" onClick={exportData}><Download size={17} /><span><strong>Export JSON</strong><small>Download current preview data.</small></span></button>
      <hr /><button type="button" className="ds-test-reset" onClick={() => run("reset")}><RotateCcw size={17} /> Reset test data</button>
      {message && <p role="alert">{message}</p>}
    </div>}
  </div>;
}
