import { useState } from "react";
import { Copy, Scan } from "lucide-react";
import { useInspector } from "./store";

export function InspectorPanel({ pagePath }: { pagePath: string }) {
  const selected = useInspector((state) => state.selected);
  const inspecting = useInspector((state) => state.inspecting);
  const [request, setRequest] = useState("");
  const [feedback, setFeedback] = useState("");
  async function copyReference() {
    if (!selected) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify({
        page: pagePath, ...selected, requestedChanges: request,
      }, null, 2));
      setFeedback("Copied");
    } catch {
      setFeedback("Clipboard unavailable. Select and copy the details manually.");
    }
  }
  return (
    <aside className="ds-inspector" aria-label="Element inspector">
      <h2><Scan size={16} /> Inspector</h2>
      {!selected ? <p>{inspecting ? "Select a marked element on the canvas." : "Enable Inspect to select design elements."}</p> : (
        <>
          <h3>{selected.name}</h3>
          <code>{selected.id}</code>
          <dl>{Object.entries(selected.properties).map(([key, value]) => (
            <div key={key}><dt>{key}</dt><dd>{value}</dd></div>
          ))}</dl>
          <h3>Declared tokens</h3>
          <dl>{Object.entries(selected.tokens).map(([key, value]) => (
            <div key={key}><dt>{key}</dt><dd>{value}</dd></div>
          ))}</dl>
          <label htmlFor="ds-request">Requested changes</label>
          <textarea id="ds-request" value={request} onChange={(event) => setRequest(event.target.value)} rows={4} />
          <button type="button" onClick={copyReference}><Copy size={14} /> Copy reference</button>
          <p role="status">{feedback}</p>
        </>
      )}
    </aside>
  );
}
