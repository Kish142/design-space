import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { Trash2 } from "lucide-react";
import "./components.css";

export function ConfirmDialog({ title, children, confirmLabel, onConfirm, onCancel }: { title: string; children: ReactNode; confirmLabel: string; onConfirm: () => void; onCancel: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} className="rk-confirm-dialog" aria-labelledby={id} onCancel={event => { event.preventDefault(); onCancel(); }}>
    <span className="rk-confirm-icon"><Trash2 size={24} /></span>
    <h2 id={id}>{title}</h2>
    <div className="rk-confirm-content">{children}</div>
    <div className="rk-confirm-actions"><button type="button" autoFocus onClick={onCancel}>Cancel</button><button type="button" className="rk-confirm-danger" onClick={onConfirm}>{confirmLabel}</button></div>
  </dialog>;
}
