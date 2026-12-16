import { Info } from "lucide-react";
import "./forms.css";

/** Non-interactive, persistent contextual guidance below a field. */
export function FieldHint({id,children}:{id?:string;children:string}){
  return <span id={id} className="rk-field-hint"><Info size={13} aria-hidden="true"/><span>{children}</span></span>;
}
