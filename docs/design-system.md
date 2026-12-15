# ResKit design system

Existing color values are mirrored in src/design-system/tokens.css from previously discussed ResKit variables. CSS names are normalized to lowercase; this does not rename Figma variables. Verify against the latest Figma token export before treating this as a canonical synchronized copy.

Typography uses the existing Geist and Manrope style sizes. Line heights are implementation defaults (not verified Figma style metadata).

No new product color tokens are introduced in this foundation. Workspace-specific layout dimensions and inspection outlines are not product tokens; the outline reuses info.

When adding a product token, document its proposed Figma group/name, value, purpose and reason existing tokens are insufficient here before requesting Figma synchronization.

Every design module owns its pages and local components. Register pages in the module index and modules in src/designs/registry.ts. Default desktop frame is 1512 by 982 CSS pixels. Use stable data-design-id, data-design-name and data-design-tokens attributes on inspectable elements. Token metadata is explicitly declared, not inferred by matching colors.

## Pending Figma tokens — Welcome card palettes

Existing green, blue, amber and rose families reuse Success, Info, Warning and Error values for decorative cards (not status indicators). The exported ResKit palette lacks violet and teal families. Add these decorative color variables to Figma only after review:

| Proposed Figma name | CSS variable | Hex | Purpose |
| --- | --- | --- | --- |
| Violet/violet-100 | --violet-100 | #6D40CB | Interview Hub icon |
| Violet/violet-200 | --violet-200 | #DDD2FA | Interview Hub icon tile and wave |
| Violet/violet-300 | --violet-300 | #F3EFFB | Interview Hub gradient |
| Teal/teal-100 | --teal-100 | #087A70 | Career Library icon |
| Teal/teal-200 | --teal-200 | #BCEBE4 | Career Library icon tile and wave |
| Teal/teal-300 | --teal-300 | #EAF8F6 | Career Library gradient |

Card gradient: 45% tint mixed with white at start, full tint at end, 115 degrees. Wave uses two overlapping cubic Bézier paths, 35% and 65% opacity. Existing token values unchanged.
