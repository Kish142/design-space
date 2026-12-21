import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { DragEvent, KeyboardEvent } from "react";
import { Check, ChevronDown, GripVertical, X } from "lucide-react";
import type { Proficiency } from "./ProficiencyChip";
import { levelMeanings } from "./proficiency-levels";
import "./components.css";

type SkillChipProps = {
  name: string;
  level: Proficiency;
  onLevelChange: (level: Proficiency) => void;
  /** Adds "Remove" to the level menu. */
  onRemove?: () => void;
  removeDisabledReason?: string;
  /** "split" (default): name plus a white level button. "lane": a level-tinted chip with grip and × for the add-skills lanes. */
  variant?: "split" | "lane";
  /** The skill is not in the Skills list: shown dashed and muted until a level is chosen. */
  unlinked?: boolean;
  dragging?: boolean;
  onDragStart?: (event: DragEvent<HTMLElement>) => void;
  onDragEnd?: () => void;
};

const rungs = [1, 2, 3, 4, 5] as const;

/**
 * A skill chip that edits its own level. Split chip: skill name on the level tint and a white
 * "Lvl n" button that opens the level menu. Lane chip: click the chip to open the same menu.
 * Changes apply immediately. In the menu, keys 1–5 set a level and 0 clears it.
 */
export function SkillChip({ name, level, onLevelChange, onRemove, removeDisabledReason, variant = "split", unlinked, dragging, onDragStart, onDragEnd }: SkillChipProps) {
  const [open, setOpen] = useState(false);
  const [alignEnd, setAlignEnd] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const lane = variant === "lane";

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

  function choose(next: Proficiency) { if (next !== level) onLevelChange(next); close(true); }

  function onMenuKey(event: KeyboardEvent) {
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLElement);
    if (event.key === "Escape") { event.preventDefault(); close(true); }
    else if (event.key === "Tab") setOpen(false);
    else if (event.key === "ArrowDown") { event.preventDefault(); list[(index + 1) % list.length]?.focus(); }
    else if (event.key === "ArrowUp") { event.preventDefault(); list[(index - 1 + list.length) % list.length]?.focus(); }
    else if (event.key === "Home") { event.preventDefault(); list[0]?.focus(); }
    else if (event.key === "End") { event.preventDefault(); list[list.length - 1]?.focus(); }
    else if (/^[0-5]$/.test(event.key)) { event.preventDefault(); choose(Number(event.key) as Proficiency); }
  }

  const description = level ? "Level " + level : "No level set";
  const triggerProps = {
    ref: trigger, type: "button" as const, "aria-haspopup": "menu" as const, "aria-expanded": open, "aria-controls": open ? menuId : undefined,
    "aria-label": name + ", " + description + ". Change level", onClick: () => setOpen(v => !v),
    onKeyDown: (event: KeyboardEvent) => { if (event.key === "ArrowDown" && !open) { event.preventDefault(); setOpen(true); } },
  };
  const caret = <ChevronDown size={13} aria-hidden="true" className={"rk-skill-caret" + (open ? " rk-chevron-open" : "")} />;

  return <span className={"rk-skill-chip-wrap" + (lane ? " rk-skill-lane" : " rk-skill-split") + " rk-proficiency-" + level + (dragging ? " rk-skill-dragging" : "") + (unlinked ? " rk-skill-unlinked" : "")} ref={root} data-design-id="skill-chip" title={unlinked ? name + " is not in your Skills list. Choose a level to add it." : undefined}
    draggable={lane && !!onDragStart} onDragStart={lane ? onDragStart : undefined} onDragEnd={lane ? onDragEnd : undefined}>
    {lane ? <>
      <GripVertical size={14} aria-hidden="true" className="rk-skill-grip" />
      <button {...triggerProps} className="rk-skill-lane-name"><span>{name}</span></button>
      {onRemove && <button type="button" className="rk-skill-lane-remove" aria-label={"Remove " + name} onClick={onRemove}><X size={14} aria-hidden="true" /></button>}
    </> : <>
      <span className="rk-skill-split-name">{name}</span>
      <button {...triggerProps} className={"rk-skill-split-level" + (level ? "" : " rk-skill-split-unset")}>{level ? "Lvl " + level : "Level"}{caret}</button>
    </>}
    {open && <div ref={menu} id={menuId} role="menu" aria-label={"Level for " + name} className={"rk-skill-menu" + (alignEnd ? " rk-skill-menu-end" : "") + (openUp ? " rk-skill-menu-up" : "")} onKeyDown={onMenuKey}>
      <div className="rk-skill-menu-head"><span className="rk-skill-menu-skill">{name}</span><span className="rk-skill-menu-pill">{level ? "Lvl " + level : "Not set"}</span></div>
      <div className="rk-skill-list">
        {rungs.map(value => <button key={value} type="button" role="menuitemradio" aria-checked={value === level} tabIndex={-1} className={"rk-skill-rung rk-proficiency-" + value} onClick={() => choose(value)}>
          <i className="rk-skill-dot" aria-hidden="true" />
          <span className="rk-skill-rung-text"><b>Level {value}</b><small>{levelMeanings[value]}</small></span>
          {value === level && <Check size={14} aria-hidden="true" className="rk-skill-tick" />}
        </button>)}
      </div>
      {(level > 0 || onRemove) && <div className="rk-skill-menu-foot">
        {level > 0 && <button type="button" role="menuitem" tabIndex={-1} className="rk-skill-menu-clear" onClick={() => choose(0)}>Clear level</button>}
        {onRemove && <button type="button" role="menuitem" tabIndex={-1} className="rk-skill-menu-remove" aria-disabled={!!removeDisabledReason} title={removeDisabledReason}
          onClick={() => { if (removeDisabledReason) return; onRemove(); setOpen(false); }}>Remove</button>}
      </div>}
      {removeDisabledReason && onRemove && <p className="rk-skill-menu-note">{removeDisabledReason}</p>}
    </div>}
  </span>;
}

/** Read-only split chip (name | level) for places where levels are not edited, such as Resume Studio. Optional × removes the skill from the list. */
export function SkillChipStatic({ name, level, onRemove }: { name: string; level: Proficiency; onRemove?: () => void }) {
  return <span className={"rk-skill-chip-wrap rk-skill-split rk-skill-static rk-proficiency-" + level} data-design-id="skill-chip-static" title={level ? name + " · Level " + level + " (from your profile)" : name + " · no level"}>
    <span className="rk-skill-split-name">{name}</span>
    <span className={"rk-skill-split-level" + (level ? "" : " rk-skill-split-unset")}>{level ? "Lvl " + level : "No level"}</span>
    {onRemove && <button type="button" className="rk-skill-static-remove" aria-label={"Remove " + name} onClick={onRemove}><X size={12} aria-hidden="true" /></button>}
  </span>;
}
