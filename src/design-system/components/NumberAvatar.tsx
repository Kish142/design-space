import "./components.css";

export function NumberAvatar({ number }: { number: number }) {
  return <span className="rk-number-avatar" aria-hidden="true" data-design-id="number-avatar">{String(number).padStart(2, "0")}</span>;
}
