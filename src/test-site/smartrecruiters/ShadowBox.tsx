import { createElement, type ReactNode } from "react";
import { createPortal } from "react-dom";

import atsCss from "../ats/ats.css?inline";
import fieldsCss from "../ats/fields.css?inline";
import comboboxCss from "../shared/combobox.css?inline";
import { useShadowMount } from "../shared/useShadowMount";
import css from "./smartrecruiters.css?inline";

const ALL_CSS = [atsCss, fieldsCss, comboboxCss, css].join("\n");

interface ShadowBoxProps {
  /** The custom element's name. */
  tag: string;
  id?: string;
  children: ReactNode;
}

/** Puts its children in an open shadow root, as every component of the real form does. */
export function ShadowBox({ tag, id, children }: ShadowBoxProps) {
  const { mount, hostRef } = useShadowMount("open", ALL_CSS);
  return createElement(
    tag,
    { ref: hostRef, id, class: "sr-box" },
    mount && createPortal(children, mount),
  );
}
