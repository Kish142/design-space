# ResKit design system

Existing color values are mirrored in src/design-system/tokens.css from previously discussed ResKit variables. CSS names are normalized to lowercase; this does not rename Figma variables. Verify against the latest Figma token export before treating this as a canonical synchronized copy.

Typography uses the existing Geist and Manrope style sizes. Line heights are implementation defaults (not verified Figma style metadata).

No new product color tokens are introduced in this foundation. Workspace-specific layout dimensions and inspection outlines are not product tokens; the outline reuses info.

When adding a product token, document its proposed Figma group/name, value, purpose and reason existing tokens are insufficient here before requesting Figma synchronization.

Every design module owns its pages and local components. Register pages in the module index and modules in src/designs/registry.ts. Default desktop frame is 1512 by 982 CSS pixels. Use stable data-design-id, data-design-name and data-design-tokens attributes on inspectable elements. Token metadata is explicitly declared, not inferred by matching colors.
