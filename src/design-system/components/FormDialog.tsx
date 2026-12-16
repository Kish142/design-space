import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { X } from "lucide-react";
import "./components.css";

export function FormDialog({ title, description, children, submitLabel, submitDisabled=false, onSubmit, onCancel }: { title: string; description?: string; children: ReactNode; submitLabel: string; submitDisabled?:boolean; onSubmit: () => void; onCancel: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} className="rk-form-dialog" aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined} onCancel={event => { event.preventDefault(); onCancel(); }} data-design-id="form-dialog">
    <form className="rk-dialog-form" noValidate onSubmit={event => { event.preventDefault(); if(!submitDisabled)onSubmit(); }}>
      <header className="rk-form-dialog-header" data-design-id="form-dialog-header" data-design-tokens="--surface-green-soft --primary-300 --border-strong --primary">
        <div><h2 id={titleId}>{title}</h2>{description && <p id={descriptionId}>{description}</p>}</div>
        <button type="button" className="rk-form-dialog-close" aria-label="Close dialog" onClick={onCancel}><X size={20}/></button>
      </header>
      <div className="rk-form-dialog-body">{children}</div>
      <footer className="rk-form-dialog-footer">
        <button type="button" className="rk-form-dialog-cancel" onClick={onCancel}>Cancel</button>
        <button type="submit" className="rk-form-dialog-submit" disabled={submitDisabled}>{submitLabel}</button>
      </footer>
    </form>
  </dialog>;
}
