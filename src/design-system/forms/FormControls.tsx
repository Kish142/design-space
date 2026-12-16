import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";
import { LockKeyhole } from "lucide-react";
import { FieldHint } from "./FieldHint";
import "./forms.css";

type FieldProps = { id: string; label: string; required?: boolean; optional?: boolean; help?: string; error?: string; children: ReactNode };
export function FormField({ id, label, required, optional, help, error, children }: FieldProps) {
  return <div className="rk-field">
    <label htmlFor={id}>{label}{required && <span className="rk-required"> *</span>}{optional && <span> (Optional)</span>}</label>
    {children}
    {help && <FieldHint id={id + "-help"}>{help}</FieldHint>}
    {error && <small id={id + "-error"} className="rk-field-error" role="alert">{error}</small>}
  </div>;
}

type TextFieldProps = Omit<ComponentProps<"input">, "id"> & { id?: string; label: string; optional?: boolean; help?: string; error?: string; designId?: string; locked?: boolean };
export function TextField({ id, label, optional, help, error, designId, locked, required, readOnly, ...props }: TextFieldProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const describedBy = [help && fieldId + "-help", error && fieldId + "-error", props["aria-describedby"]].filter(Boolean).join(" ") || undefined;
  return <FormField id={fieldId} label={label} required={required} optional={optional} help={help} error={error}>
    <div className={locked ? "rk-locked" : undefined}>
      <input {...props} className={"rk-control " + (props.className ?? "")} id={fieldId} required={required} readOnly={locked || readOnly} aria-invalid={error ? true : props["aria-invalid"]} aria-describedby={describedBy} data-design-id={designId} data-design-tokens={locked || readOnly ? "--surface-muted --form-border --text-secondary" : "--surface-card --form-border --text-primary"} />
      {locked && <LockKeyhole size={16} aria-hidden="true" />}
    </div>
  </FormField>;
}

export function SelectField({ id, label, optional, help, error, designId, required, children, ...props }: Omit<ComponentProps<"select">, "id"> & { id?: string; label: string; optional?: boolean; help?: string; error?: string; designId?: string }) {
  const generated = useId();
  const fieldId = id ?? generated;
  return <FormField id={fieldId} label={label} optional={optional} required={required} help={help} error={error}>
    <select {...props} id={fieldId} className={"rk-control " + (props.className ?? "")} required={required} aria-invalid={error ? true : props["aria-invalid"]} aria-describedby={[help && fieldId + "-help", error && fieldId + "-error", props["aria-describedby"]].filter(Boolean).join(" ") || undefined} data-design-id={designId} data-design-tokens="--surface-card --form-border --text-primary">{children}</select>
  </FormField>;
}

export function TextAreaField({ id, label, optional, help, error, designId, required, ...props }: Omit<ComponentProps<"textarea">, "id"> & { id?: string; label: string; optional?: boolean; help?: string; error?: string; designId?: string }) {
  const generated = useId();
  const fieldId = id ?? generated;
  return <FormField id={fieldId} label={label} optional={optional} required={required} help={help} error={error}>
    <textarea {...props} id={fieldId} className={"rk-control " + (props.className ?? "")} required={required} aria-invalid={error ? true : props["aria-invalid"]} aria-describedby={[help && fieldId + "-help", error && fieldId + "-error", props["aria-describedby"]].filter(Boolean).join(" ") || undefined} data-design-id={designId} data-design-tokens="--surface-card --form-border --text-primary" />
  </FormField>;
}

export function PhoneField({ id = "phone", label = "Phone number", optional, code, value, codes, onCodeChange, onChange }: { id?: string; label?: string; optional?: boolean; code: string; value: string; codes: readonly string[]; onCodeChange: (code: string) => void; onChange: (value: string) => void }) {
  return <FormField id={id} label={label} optional={optional}>
    <div className="rk-phone" data-design-id="phone-number-field" data-design-tokens="--form-border --surface-card">
      <select aria-label="Country calling code" value={code} onChange={e => onCodeChange(e.target.value)} data-design-id="phone-country-code">{codes.map(item => <option key={item}>{item}</option>)}</select>
      <input id={id} type="tel" autoComplete="tel-national" value={value} onChange={e => onChange(e.target.value)} placeholder="Enter phone number" data-design-id="phone-number-input" />
    </div>
  </FormField>;
}

export function SelectionCard({ name, value, checked, onChange, disabled, className, designId, children }: { name: string; value: string; checked: boolean; onChange: () => void; disabled?: boolean; className?: string; designId?: string; children: ReactNode }) {
  return <label className={"rk-selection-card " + (checked ? "rk-selected " : "") + (className ?? "")} data-design-id={designId} data-design-tokens="--surface-card --primary --border-default">
    <input type="radio" name={name} value={value} checked={checked} disabled={disabled} onChange={onChange} />
    {children}
  </label>;
}

export function Checkbox({ children, ...props }: Omit<ComponentProps<"input">, "type" | "children"> & { children: ReactNode }) {
  return <label className="rk-checkbox"><input {...props} type="checkbox" />{children}</label>;
}
