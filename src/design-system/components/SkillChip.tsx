import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { Check, ChevronDown, Trash2, X } from "lucide-react";
import { proficiencyNames } from "./ProficiencyChip";
import type { Proficiency } from "./ProficiencyChip";
import "./components.css";

type SkillChipProps = {
  name: string;
  level: Proficiency;
  onLevelChange: (level: Proficiency) => void;
  /** Adds "Remove skill" to the menu. Omit (or set removeDisabled) when the skill must stay. */
  onRemove?: () => void;
  removeDisabledReason?: string;
  /** Shows a small × next to the chip, for lists being built (add-skills dialog). */
  showRemoveButton?: boolean;
};

const levels = [0, 1, 2, 3, 4, 5] as const;

/**
 * A proficiency chip that edits itself: click the chip and a small menu offers the six
 * levels. The change is applied immediately, so no dialog is needed to adjust a level.
 */
export function SkillChip({ name, level, onLevelChange, onRemove, removeDisabledReason, showRemoveButton }: SkillChipProps) {
  const [open, setOpen] = useState(false);
  const [alignEnd, setAlignEnd] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const items = () => Array.from(menu.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"],[role="menuitem"]:not([aria-disabled="true"])') ?? []);
  const close = (restoreFocus: boolean) => { setOpen(false); if (restoreFocus) trigger.current?.focus(); };

  // Flip the menu left/up when it would be clipped by the row or the scrolling area.
  useLayoutEffect(() => {
    if (!open || !menu.current || !root.current) return;
    const chip = root.current.getBoundingClientRect();
    const box = menu.current.getBoundingClientRect();
    const row = root.current.closest("[data-skill-chip-bounds]")?.getBoundingClientRect();
    setAlignEnd(chip.left + box.width > (row?.right ?? window.innerWidth));
    let scroller: HTMLElement | null = root.current.parentElement;
    while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
    const limit = Math.min(scroller ? scroller.getBoundingClientRect().bottom : window.innerHeight, window.innerHeight);
    const top = scroller ? scroller.getBoundingClientRect().top : 0;
    setOpenUp(chip.bottom + 6 + box.height > limit && chip.top - 6 - box.height >= top);
  }, [open]);

  // Move focus to the selected level when the menu opens.
  useEffect(() => {
    if (!open) return;
    const list = items();
    (list.find(el => el.getAttribute("aria-checked") === "true") ?? list[0])?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  function onMenuKey(event: KeyboardEvent) {
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLElement);
    if (event.key === "Escape") { event.preventDefault(); close(true); }
    else if (event.key === "Tab") setOpen(false);
    else if (event.key === "ArrowDown") { event.preventDefault(); list[(index + 1) % list.length]?.focus(); }
    else if (event.key === "ArrowUp") { event.preventDefault(); list[(index - 1 + list.length) % list.length]?.focus(); }
    else if (event.key === "Home") { event.preventDefault(); list[0]?.focus(); }
    else if (event.key === "End") { event.preventDefault(); list[list.length - 1]?.focus(); }
  }

  function choose(next: Proficiency) { if (next !== level) onLevelChange(next); close(true); }

  const description = level ? "Level " + level + ", " + proficiencyNames[level] : "No level set";
  return <span className="rk-skill-chip-wrap" ref={root} data-design-id="skill-chip">
    <button ref={trigger} type="button" className={"rk-proficiency rk-skill-chip rk-proficiency-" + level} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? menuId : undefined}
      aria-label={name + ", " + description + ". Change proficiency"} onClick={() => setOpen(v => !v)}
      onKeyDown={event => { if (event.key === "ArrowDown" && !open) { event.preventDefault(); setOpen(true); } }}>
      <span className="rk-skill-chip-name">{name}</span>
      {level > 0 && <span className="rk-proficiency-level">Lvl {level}</span>}
      <ChevronDown size={13} aria-hidden="true" className={"rk-skill-chip-caret" + (open ? " rk-chevron-open" : "")} />
    </button>
    {showRemoveButton && onRemove && <button type="button" className="rk-skill-chip-remove" aria-label={"Remove " + name} onClick={onRemove}><X size={13} aria-hidden="true" /></button>}
    {open && <div ref={menu} id={menuId} role="menu" aria-label={"Proficiency for " + name} className={"rk-skill-menu" + (alignEnd ? " rk-skill-menu-end" : "") + (openUp ? " rk-skill-menu-up" : "")} onKeyDown={onMenuKey}>
      <p className="rk-skill-menu-title">Proficiency</p>
      {levels.map(value => <button key={value} type="button" role="menuitemradio" aria-checked={value === level} tabIndex={-1} className="rk-skill-menu-item" onClick={() => choose(value)}>
        <span className={"rk-skill-menu-level rk-proficiency-" + value}>{value ? value : "–"}</span>
        <span className="rk-skill-menu-label">{proficiencyNames[value]}</span>
        {value === level && <Check size={14} aria-hidden="true" />}
      </button>)}
      {onRemove && !showRemoveButton && <>
        <div className="rk-skill-menu-divider" role="separator" />
        <button type="button" role="menuitem" tabIndex={-1} className="rk-skill-menu-item rk-skill-menu-remove" aria-disabled={!!removeDisabledReason} title={removeDisabledReason}
          onClick={() => { if (removeDisabledReason) return; onRemove(); setOpen(false); }}>
          <Trash2 size={14} aria-hidden="true" /><span className="rk-skill-menu-label">Remove skill</span>
        </button>
        {removeDisabledReason && <p className="rk-skill-menu-note">{removeDisabledReason}</p>}
      </>}
    </div>}
  </span>;
}
