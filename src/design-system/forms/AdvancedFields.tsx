import { useId, useState } from "react";
import type { ReactNode } from "react";
import { ChevronDown, ChevronUp, GripVertical, Plus, Trash2, X } from "lucide-react";
import { FieldHint } from "./FieldHint";
import "./forms.css";

export type MonthYear = { month: string; year: string };
export function MonthYearField({ label, value, onChange, required, disabled, error, designId, disabledLabel = "Present", futureYears = 0 }: { label: string; value: MonthYear; onChange: (value: MonthYear) => void; required?: boolean; disabled?: boolean; error?: string; designId?: string; disabledLabel?: string; futureYears?: number }) {
  const id = useId();
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const year = new Date().getFullYear();
  return <fieldset className="rk-field rk-date" disabled={disabled} data-design-id={designId}>
    <legend>{label}{required && !disabled && <span className="rk-required"> *</span>}</legend>
    {disabled ? <input className="rk-control" aria-label={label} readOnly value={disabledLabel} /> : <div className="rk-date-pair">
      <select className="rk-control" aria-label={label + " month"} aria-invalid={!!error} aria-describedby={error ? id : undefined} value={value.month} onChange={e => onChange({ ...value, month: e.target.value })}><option value="">Month</option>{months.map((m, i) => <option key={m} value={String(i + 1)}>{m}</option>)}</select>
      <select className="rk-control" aria-label={label + " year"} aria-invalid={!!error} aria-describedby={error ? id : undefined} value={value.year} onChange={e => onChange({ ...value, year: e.target.value })}><option value="">Year</option>{Array.from({ length: 77 + futureYears }, (_, i) => year + futureYears - i).map(y => <option key={y} value={String(y)}>{y}</option>)}</select>
    </div>}
    {error && <small className="rk-field-error" id={id} role="alert">{error}</small>}
  </fieldset>;
}

export function SwitchField({ label, checked, onChange, designId }: { label: string; checked: boolean; onChange: (value: boolean) => void; designId?: string }) {
  return <label className="rk-switch-field" data-design-id={designId}><input type="checkbox" role="switch" checked={checked} onChange={e => onChange(e.target.checked)} /><span className="rk-switch-track" aria-hidden="true"><span /></span><span>{label}</span></label>;
}

export function RadioCardGroup({ label, options, value, onChange, optional }: { label: string; options: readonly string[]; value: string; onChange: (value: string) => void; optional?: boolean }) {
  const name = useId();
  return <fieldset className="rk-field rk-radio-group"><legend>{label}{optional && <span> (Optional)</span>}</legend><div className="rk-radio-options">
    {options.map(option => <label key={option} className="rk-radio-option"><input type="radio" name={name} value={option} checked={value === option} onChange={() => onChange(option)} />{option}</label>)}
    {optional && value && <button type="button" className="rk-inline-button" onClick={() => onChange("")}>Clear</button>}
  </div></fieldset>;
}

export function TagInput({ label, optional, values, onChange, placeholder = "Search or add a skill", help, onOpenSuggestions }: { label: string; optional?: boolean; values: string[]; onChange: (values: string[]) => void; placeholder?: string; help?:string; /** Called when the input is clicked, or ArrowDown is pressed in it: opens a suggestion panel. */ onOpenSuggestions?: () => void }) {
  const id = useId();
  const [text, setText] = useState("");
  function add() {
    const value = text.trim();
    if (value && !values.some(v => v.toLowerCase() === value.toLowerCase())) onChange([...values, value]);
    setText("");
  }
  return <div className="rk-field" data-design-id="tag-input"><label htmlFor={id}>{label}{optional && <span> (Optional)</span>}</label><div className="rk-tag-input"><input className="rk-control" id={id} aria-describedby={help?id+"-help":undefined} onClick={onOpenSuggestions} value={text} placeholder={placeholder} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); add(); } else if (e.key === "ArrowDown" && onOpenSuggestions) { e.preventDefault(); onOpenSuggestions(); } }} /><button className="rk-inline-button" type="button" disabled={!text.trim()} onClick={add}><Plus size={14} /> Add</button></div>
    {values.length > 0 && <div className="rk-tags">{values.map(value => <span key={value} className="rk-tag">{value}<button type="button" aria-label={"Remove " + value} onClick={() => onChange(values.filter(v => v !== value))}><X size={13} /></button></span>)}</div>}
    {help&&<FieldHint id={id+"-help"}>{help}</FieldHint>}
  </div>;
}

export type RepeatableItem = { id: string; value: string };
export function RepeatableFieldList({ label, itemLabel, values, onChange, placeholder, children, help }: { label: string; itemLabel: string; values: RepeatableItem[]; onChange: (values: RepeatableItem[]) => void; placeholder: string; children?: ReactNode; help?:string }) {
  const helpId=useId();
  const [dragged, setDragged] = useState<string | null>(null);
  function move(from: number, to: number) {
    if (from === to || from < 0 || to < 0 || to >= values.length) return;
    const next = [...values]; const [item] = next.splice(from, 1); next.splice(to, 0, item); onChange(next);
  }
  return <fieldset className="rk-field rk-repeatable"><legend>{label}<span> (Optional)</span></legend>{children}
    {values.map((item, index) => <div className="rk-repeat-row" key={item.id} onDragOver={e => { if (dragged) e.preventDefault(); }} onDrop={e => { e.preventDefault(); if (dragged) move(values.findIndex(v => v.id === dragged), index); setDragged(null); }}>
      <span className="rk-grip" draggable onDragStart={e => { setDragged(item.id); e.dataTransfer.setData("text/plain", item.id); e.dataTransfer.effectAllowed = "move"; }} onDragEnd={() => setDragged(null)} title="Drag to reorder"><GripVertical size={16} /></span>
      <textarea className="rk-control rk-repeat-input" rows={1} aria-label={itemLabel + " " + (index + 1)} aria-describedby={help?helpId:undefined} placeholder={placeholder} value={item.value} onChange={e => onChange(values.map(v => v.id === item.id ? { ...v, value: e.target.value } : v))} />
      <div className="rk-reorder-buttons"><button type="button" aria-label={"Move " + itemLabel + " up"} disabled={index === 0} onClick={() => move(index, index - 1)}><ChevronUp size={13} /></button><button type="button" aria-label={"Move " + itemLabel + " down"} disabled={index === values.length - 1} onClick={() => move(index, index + 1)}><ChevronDown size={13} /></button></div>
      <button type="button" className="rk-remove" aria-label={"Remove " + itemLabel + " " + (index + 1)} onClick={() => onChange(values.filter(v => v.id !== item.id))}><Trash2 size={14} /></button>
    </div>)}
    {help&&<FieldHint id={helpId}>{help}</FieldHint>}
    <button type="button" className="rk-inline-button rk-repeat-add" onClick={() => onChange([...values, { id: crypto.randomUUID(), value: "" }])}><Plus size={14} /> Add {itemLabel}</button>
  </fieldset>;
}
