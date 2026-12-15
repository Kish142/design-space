import type { ComponentPropsWithoutRef } from "react";
import "./components.css";

type SurfaceCardProps = ComponentPropsWithoutRef<"article">;

/** Shared saved-card surface. Content and interaction belong to the caller. */
export function SurfaceCard({ className, children, ...props }: SurfaceCardProps) {
  return <article {...props} className={["rk-surface-card", className].filter(Boolean).join(" ")}>{children}</article>;
}
