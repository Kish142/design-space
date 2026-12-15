import type { ElementDetails } from "./store";

const properties = [
  "width", "height", "display", "flex-direction", "align-items",
  "justify-content", "gap", "padding", "margin", "font-family",
  "font-size", "font-weight", "line-height", "color", "background-color",
  "background-image", "border", "border-radius", "box-shadow",
];

export function inspectElement(element: Element): ElementDetails {
  const style = getComputedStyle(element);
  const tokenNames = (element.getAttribute("data-design-tokens") ?? "")
    .split(/\s+/).filter(Boolean);
  return {
    id: element.getAttribute("data-design-id") ?? "",
    name: element.getAttribute("data-design-name") ?? element.tagName.toLowerCase(),
    tag: element.tagName.toLowerCase(),
    properties: Object.fromEntries(properties.map((key) => [key, style.getPropertyValue(key)])),
    tokens: Object.fromEntries(tokenNames.map((name) => [name, style.getPropertyValue(name).trim()])),
  };
}
