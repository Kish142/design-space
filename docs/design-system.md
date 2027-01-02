# ResKit design system

Before designing any screen, read design-rules.md (anti-AI-slop rules and review checklist).

Existing color values are mirrored in src/design-system/tokens.css from previously discussed ResKit variables. CSS names are normalized to lowercase; this does not rename Figma variables. Verify against the latest Figma token export before treating this as a canonical synchronized copy.

Typography uses the existing Geist and Manrope style sizes. Line heights are implementation defaults (not verified Figma style metadata).

No new product color tokens are introduced in this foundation. Workspace-specific layout dimensions and inspection outlines are not product tokens; the outline reuses info.

When adding a product token, document its proposed Figma group/name, value, purpose and reason existing tokens are insufficient here before requesting Figma synchronization.

Every design module owns its pages and local components. Register pages in the module index and modules in src/designs/registry.ts. Default desktop frame is 1366 by 768 CSS pixels (compact scale: controls 40px, body 14px, titles 28/22/20/18, sidebar 256–272px; values were reduced ~10% from the former 1512 × 982 frame, and text above 14px was stepped down). Numbers quoted below in older sections reflect the pre-1366 scale. Use stable data-design-id, data-design-name and data-design-tokens attributes on inspectable elements. Token metadata is explicitly declared, not inferred by matching colors.

## Pending Figma tokens — Welcome card palettes

Existing green, blue, amber and rose families reuse Success, Info, Warning and Error values for decorative cards (not status indicators). The exported ResKit palette lacks violet and teal families. Add these decorative color variables to Figma only after review:

| Proposed Figma name | CSS variable | Hex     | Purpose                           |
| ------------------- | ------------ | ------- | --------------------------------- |
| Violet/violet-100   | --violet-100 | #6D40CB | Interview Hub icon                |
| Violet/violet-200   | --violet-200 | #DDD2FA | Interview Hub icon tile and wave  |
| Violet/violet-300   | --violet-300 | #F3EFFB | Interview Hub gradient            |
| Teal/teal-100       | --teal-100   | #087A70 | Career Library icon               |
| Teal/teal-200       | --teal-200   | #BCEBE4 | Career Library icon tile and wave |
| Teal/teal-300       | --teal-300   | #EAF8F6 | Career Library gradient           |

Card gradient: 45% tint mixed with white at start, full tint at end, 115 degrees. Wave uses two overlapping cubic Bézier paths, 35% and 65% opacity. Existing token values unchanged.

## Design variants

A page may register a `variants` array of { id, title, component } and a `defaultVariant` in its module index. Existing pages with one component require no changes. Use stable variant IDs; the workspace resolves an explicit valid `?variant=b` URL first, then the browser-local saved default, then the registered default, then the first variant. The sidebar opens the base page URL, so revisiting the page opens its default. Merely switching variants does not change the saved default; click Set as default to do so. Preferences are per page and browser origin, not shared with other team members. Inspector requests include the variant URL and selection is cleared when switching. Register only implemented variants; no empty C/D placeholders.

Personal Information: A preserves the centered 900px single-column layout; B is the approved two-column proposal (360px photo card, flexible details card, 24px gap, equal natural desktop card heights, live name/photo preview and automatic initials fallback, blue info chip using info-300/info-100). Shared form logic and preview data are reused; the sample draft and uploaded photo are held in memory, not localStorage or a backend. The registered default is A until the reviewer explicitly selects another default. No new color tokens. The 900px form-width guidance in the UX playbook applies to A, not B.

## Shared form controls

Use src/design-system/forms/FormControls.tsx and forms.css for new product forms. FormField owns label, required/optional markers, helper text and error presentation; TextField, SelectField, TextAreaField, PhoneField, SelectionCard and Checkbox provide reusable controls. Page CSS owns layout and variant-specific geometry, not shared input appearance or focus styling. Use stable designId props for inspector metadata. Use native labels and keyboard interactions; keep a single visible focus boundary and retain keyboard focus cues. Text and photo data remain controlled by the page. Personal Information A/B and Career Setup A/B consume the shared controls. File upload and buttons remain separate existing components/markup pending further extraction. No new tokens.

## Professional Background — approved first increment

Professional Background uses the shared bordered Tabs component (Option C), shared EmptyState and EmptyStateIllustration, and the approved inline Add Work Experience form. Reuse the same empty-state SVG throughout the application; only the copy and actions change. AdvancedFields provides MonthYearField, SwitchField, RadioCardGroup, TagInput and RepeatableFieldList with drag-and-drop and keyboard-accessible move buttons. InfoNote supports neutral and info tones. Use the neutral note for the My Profile/internal promotions message. Personal Information now has Country and City directly after phone, without a separate Location heading. Native select controls use a shared chevron and calling-code spacing. No new color tokens.

The preview saves experience entries in memory and shows a temporary summary only. Final populated/edit/import-review/delete designs, Skills, Education and Additional content remain pending review. No production API or resume extraction integration. Build and browser verification pending.

## Approved saved experience cards

Use shared InitialsAvatar, EntryCard and ConfirmDialog. The avatar uses the first two word initials and a deterministic existing color palette. The collapsed card shows job title, company, location and date range with inclusive calendar-month duration. Edit/delete are top-right; neutral View details is right-aligned with location and dates. Details expand independently and omit absent sections. Editing preserves entry identity; delete requires confirmation. Entries are sorted current-first, then by start date. All data remains in the in-memory design prototype. This supersedes the temporary saved-entry summary. Import review and other tabs remain pending. No new tokens or dependencies.

## Refined experience card — approved gradient

Shared EntryCard uses the approved solid extra-light ivory surface-light-ivory (#FCFAF5) background, without a gradient, in both collapsed and expanded states. Disclosure is transparent info-100 text, 12px semibold, 14px chevron, 4px gap and 24px minimum target height. Expanded experience uses a 284px role-information panel and flexible narrative column with 24px gap; when either column is absent, remaining content fills width. Role panel uses 80% surface-card mixed with transparent. Technology tags use info-300/info-100, 6px radius, 4px 10px padding; show six initially with independent expansion. Omit empty fields/sections and hide disclosure when all details are absent. Achievements use warning-300 and preserve original user-entered text (no metric extraction). Responsibilities use info accents. Surface tokens: surface-warm-ivory (#F8F5ED), surface-champagne (#F2E9D8), and retained surface-pearl (#F4F1F8); pending Figma synchronization. The previous ivory, champagne and pearl tokens are retained; EntryCard now uses the new surface-light-ivory (#FCFAF5) token, pending Figma synchronization. Narrative order is Role overview, Responsibilities, Achievements / Impact. All narrative headings have matching icon tiles and bottom separators (neutral border-default, warning-200 for impact). Persistent preview save/delete banners are removed. No new dependencies. Build/browser verification pending.

## Skills — category cards and proficiency chips

Skills tab uses light ivory category cards, category icon tiles, edit/add/delete actions, counts, wrapping ProficiencyChip components, and a 12-chip initial display with independent expansion. Numeric Lvl 1–5 badges use neutral, warning, info, violet, success palettes respectively; optional unspecified proficiency uses neutral without a badge. Inline multi-row form uses a native datalist for searchable category suggestions and custom names, shared text/select fields and optional level 0–5. Category names and skill names within each category are case-insensitive unique. Edit supports renaming and removing rows; category deletion requires confirmation. Drafts and saved categories are in memory. While editing, save/cancel before changing tabs; form actions replace normal footer. Test data adapter is active for Skills while that tab is mounted; JSON supports categories and draft. No new tokens or dependencies. Native datalist appearance varies by browser; build/browser verification pending.

## Education — approved Design A

Education cards use the existing extra-light ivory surface, 56px graduation icon, degree-first identity, institution, optional field/location, date range and the approved compact AcademicScore strip below edit/delete, with award icon, vertical separator, violet-300/100/200, 32px minimum height and content-driven width; disclosure aligns with the metadata row. Hide score when unspecified and disclosure when no coursework, activities or description exists. Reuse entry collapse styles, heading icon tiles, separators, shared fields and confirmation dialog. Inline add/edit includes institution, qualification, start/end (or current study), optional grade with selectable grading system and validated numeric scale/percentage, optional expandable academic details. Current-first, then latest completion date. Test data adapter active on Education tab; supports samples, draft, reset and validated JSON. Native confirmation for discarding form; save or cancel before switching tabs. In-memory preview only; no new tokens or dependencies. Build/browser verification pending.

## Saved card surface — Dusty Cyan trial

Replace extra-light ivory on shared EntryCard (including Education) and Skills category cards with surface-dusty-cyan (#F1F6F7). Keep primary green, existing borders, icons, semantic chips and academic score styling unchanged. Previous ivory tokens remain available. This is a trial surface; the broader Dusty Cyan secondary palette has not been introduced as brand tokens. Figma synchronization and browser verification pending.

## Approved secondary palette — Mineral Blue

Secondary (#476B77), Secondary-100 (#92B1BC), Secondary-200 (#D4E3E7), Secondary-300 (#EEF4F6). Use secondary-300 for saved Experience, Skills and Education cards, replacing the Dusty Cyan trial. Retain older surface tokens for compatibility. Primary forest green and existing semantic colors, borders, icons and academic score styles remain unchanged. Secondary darker tones are available for future supporting accents, not applied globally. Figma synchronization and build/browser verification pending.

## Refined Mineral Blue surfaces

Lighten secondary-300 to #F6FAFB; add secondary-400 (#D7E3E8) for saved card outlines and avatar-border (#D3E0E5) for initials and category/education icon tiles. Apply consistently across Experience, Skills and Education. Existing tile fills and typography remain unchanged. These values supersede the earlier secondary-300 value. Figma sync and browser verification pending.

## Saved cards — gradient and layered content refinement

Approved combination of B and C: shared saved cards use a subtle 125deg Mineral Blue gradient from secondary-gradient-start (#E6EFF2) to secondary-300 (#F6FAFB) at 55%, with a fixed 160px background image height to avoid stretching on expansion. Skills category cards additionally use an inset white chip panel, with 16px padding, 9px radius and secondary-400 outline, replacing the header divider. The Skills summary is a compact two-metric strip with icons, dynamic totals, labels and a vertical separator. Existing chips, card actions, borders and functionality remain unchanged. No new dependencies. Figma sync of new color and gradient style and browser/build verification pending.

### Softer saved-card gradient

Refine secondary-gradient-start from #E6EFF2 to #EDF4F6. Keep the existing #F6FAFB end, 125deg angle, 55% transition and fixed 160px background height. Applies to Experience, Skills and Education through the shared gradient token. Figma sync and browser verification pending.

### Saved card accent edge trial

Add a 4px inset left accent in the existing Mineral Blue secondary (#476B77) to shared entry cards and Skills category cards. Retain the thin outer border, soft gradient and rounded corners. Use an inset shadow for the accent so padding and card dimensions remain unchanged. Browser verification pending.

## Reusable SurfaceCard

`src/design-system/components/SurfaceCard.tsx` is the shared article wrapper for saved cards. It owns the visual surface through `.rk-surface-card`: 24px padding, 12px radius, secondary-400 outer border, secondary-300 base, saved-card-gradient (fixed 160px height), and inset 4px secondary left accent. Accepts normal article props, className and arbitrary children; section-specific layout remains with callers. EntryCard, Skills category cards and EducationCard use it. Future Additional expandable cards should compose SurfaceCard. No visual changes intended; build/browser verification pending.

## Additional overview and Certifications

Additional uses reusable ExpandableSectionCard (composes SurfaceCard) and AdditionalEntryCard (white inset entry, shared edit/delete actions and optional details). Five independent category disclosures with dynamic metrics; Certifications supports add/edit/delete, optional issue/expiration, no-expiration flag, credential URL/ID, skills and description. Expiration status is month-based: current month through two months ahead is expiring soon, past month expired. Missing dates have no status unless explicitly non-expiring. HTTP(S) links only. Sample credentials are fictional preview records, without invented URLs. Save expands Certifications. MonthYearField supports optional futureYears and disabledLabel without changing existing defaults. Test-data adapter is scoped to Additional. Projects, Publications, Awards & Honors and Volunteer Experience are visible placeholders pending individual design reviews. No new color tokens or dependencies. Build/browser verification pending.

## Additional entry numbers and form dialogs

AdditionalEntryCard accepts an optional number, rendered using reusable NumberAvatar (48px square, 10px radius, avatar-border, secondary-gradient-start fill, secondary text, Geist 20px semibold). Certifications are numbered from 01 within their own category; deletion renumbers by current list order. Add/Edit use reusable FormDialog, a native modal with 800px maximum width, 90vh maximum height, 16px radius, 35% black backdrop, fixed 110px minimum header with 135deg secondary-200 to secondary-300 gradient, title/description and close control only. Scrollable body, fixed footer, Escape and explicit Cancel/Close use the discard check. Background click does not dismiss. Overview stays mounted; save expands the category and updates counts. Other onboarding sections keep their inline forms. No new color tokens or dependencies. Browser/build verification pending.

### FormDialog header — approved green variant

Supersedes the Mineral Blue dialog header. Use a 135deg gradient from surface-green-soft (#F6FBF5) at the start to primary-300 (#E0F0E8) at the end, border-strong (#C9D5CE) bottom border and primary (#044635) close icon. Keep saved-card Mineral Blue styling and all dialog layout/behavior unchanged. Existing tokens only. Browser verification pending.

## Completed Additional groups

Projects, Publications, Awards & Honors, and Volunteer Experience now share the same overview, expandable SurfaceCard categories, numbered AdditionalEntryCard, green-header FormDialog, and delete confirmation as Certifications. Projects include title, role, type, associated organization, optional dates/ongoing, project and repository URLs, technologies, description and contributions. Publications include title, type, venue, authors, optional publication date, URL and summary. Awards include name, issuer, optional date, reference URL and description. Volunteer entries include organization and required role, cause, optional dates/current, URL, skills, description and impact. All categories support CRUD, date/order and HTTP(S) validation, optional details, dynamic counts and category-local numbering. Test data supports seven sample entries across five groups, populate last selected category, reset and validated JSON import/export; older certification-only JSON is supported. Prototype data remains in memory. No new tokens/dependencies. Build and browser testing pending.

### Additional empty states

All five categories use a spacious white empty-state panel (260px minimum height, 32px vertical padding), 64px tinted icon tile, 16px heading, 14px supporting copy, and a centered primary Add action inside the panel. The separate dashed Add row is reserved for populated categories. Existing tokens and dialogs are retained. Browser verification pending.

### Additional empty-state icon removal

Remove the decorative icon tile from all five empty-state panels. Retain centered text, primary Add action and generous existing spacing. Category header icons remain unchanged. Browser verification pending.

### Expanded Additional details visual refinement

Use violet skills/technology icons, teal author icons, neutral description icons, outlined Mineral Blue tags, and a soft green bordered contribution/impact panel with check-circle markers. Remove heading-level repetitive dividers and retain a single separator before non-leading descriptions. Scope all styling to Additional expanded details, reuse existing tokens, keep editing and shared components unchanged. Browser verification pending.

### Additional expanded details — text-only headings

All expanded content headings (including Credential ID, skills, authors, description, summary and contributions/impact) use bold 16px headings with a thin divider immediately underneath and content below. Remove decorative heading icons and the duplicate description separator. Keep outlined tags, green impact panel, list markers, category header icons and entry actions unchanged. No new tokens. Browser verification pending.

### Additional accordion divider refinement

Remove the outer accordion top divider for Additional saved entries only. Retain each inner heading's bottom divider and existing spacing. Experience and Education remain unchanged. Browser verification pending.

### Career Preferences — final onboarding step

Approved main layout C + Career Vision A, 1512×982 frame, 300px sidebar, 32px margins, 24px column gap, 350px sticky live preview. Optional direction (Rocket for growth), roles, industries, seniority, work modes, locations, relocation, priorities, and collapsed employment/availability/compensation/expectations. Preview derives directly from form state, hides unanswered groups and uses a compass empty illustration. Header uses existing step banner with optional final-step label and illustration. No AI or backend calls. Role Profiles removed from onboarding; four setup steps, 25% increments. Compensation validates range and currency/frequency when amounts supplied. Relocation is an optional three-choice select rather than default-false switch to preserve unanswered state. Free-text tags do not query a search service. Test data supports sample/populate/reset and JSON import/export. Complete setup displays an in-session completion state with 100% progress; dashboard routing deferred until a dashboard exists. No new palette tokens or dependencies. Browser/build verification pending.

### Career Preferences header refinement

Restore the shared AI constellation step-header artwork. Remove the compass icon from the Career Vision header and use three evenly spaced concentric circular rings with soft opacity. Preserve the compass empty-state illustration and career-direction icon. No new tokens. Browser verification pending.

### Shared onboarding My Profile note

All four setup steps use the common OnboardingStepHeader's warm ivory informational chip below the description (Welcome excluded). Reuse surface-warm-ivory #F8F5ED; add border-warm-ivory #E2DDD0 and text-warm-neutral #74674F. Manrope 12/20 medium, My Profile semibold, 16px Info icon, 8px gap, 8px 12px padding, pill radius, 16px top margin. Header grows naturally; AI artwork retained. Remove duplicate profile-edit reminders from individual screens and keep distinct contextual tips. Figma synchronization and browser/build verification pending.

### Optional onboarding header note

The warm ivory chip is now opt-in via OnboardingStepHeader's optional infoMessage prop. No onboarding page supplies a message for now, so the chip is hidden across all steps with no reserved space. Retain its styles and tokens for future contextual messages. Browser verification pending.

### Onboarding completion — variants B and C

Standalone full-frame completion page, no numbered step/sidebar. Design B (default): 650px branded green panel with original logo and AI Constellation, personalized greeting from personal draft, three informational next-move cards. Design C: dark green backdrop, success mark and adaptive career snapshot using actual in-session preferences; omit unanswered groups and display welcoming empty state when no core preferences exist. Rocket reused for career growth. Both share a primary Explore my workspace action and secondary Review preferences link. Career Preferences complete action validates compensation then navigates to completion; selected default variant follows existing workspace mechanism. C supports test-data samples/reset/import/export. Dashboard is not yet designed: primary action displays explicit prototype notice rather than pretending to navigate. No production persistence or AI requests, no new tokens/dependencies. Build, lint and browser verification pending.

### Refined Career Launchpad (Design C)

Approved screenshot layout: personalized heading, concentric success mark with sparkles, 1024px white career snapshot, foundation metric cards from saved experience/skill/education/additional counts (omit zero counts), ambitions with goal and seniority highlight, target roles and industries, work preferences and checkmarked priorities. Hide unanswered groups and omit snapshot entirely when there is no optional content. No fabricated counts or separate empty state. White primary CTA and closing tagline; Design B unchanged. Design C is registry default, existing locally saved variant preference still takes precedence. Test data on completion changes career preferences only; populate foundation records in their respective Professional Background tabs. Dashboard action remains prototype notice. No new tokens. Build and browser verification pending.

### Completion — simple sparkles and target compensation

Design C uses solid four-point sparkles beside the success mark, not the AI icon. Show optional compensation in the ambition details, below target opportunities when present. Annual amounts use Target CTC; monthly/hourly amounts use Expected compensation. Format actual minimum/maximum, currency and pay period, including one-sided ranges; hide absent or invalid amounts. No conversion or fabricated values. Reuse green surface and success border tokens. Design B unchanged. Browser/build verification pending.

## Application shell — refined layout

The application layout is registered at `/designs/application-layout/shell` and uses the existing 1512 × 982 desktop frame. Reuse `ApplicationLayout` with page children and an active navigation item for subsequent application designs. The 264px sidebar preserves the grouped navigation and inset header/content cut from the layout reference. Sidebar uses the onboarding forest-green gradient, 20px navigation icons, 44px rows, 24px group spacing, 12px sage group labels, and a 4px mint inset accent for the active item. The header uses a 64px minimum height, 44px search/date surfaces, a 10px search radius, keyboard shortcut cue, soft green date, compact notification and account controls. The content surface has a 10px top-left radius and remains blank for layout review. The existing logo and shared color/typography tokens are reused; no new tokens or dependencies. Account initials and date are sample data. Navigation, search, calendar, notifications, and account controls are visual-only in this increment; no production routing or behavior. Build/browser verification pending.

### Application header and sidebar hover refinement

Approved Option B for date and profile: white 44px date surface with Mineral Blue outline, 9px radius, 32px soft green calendar icon tile, stacked weekday/date typography, and chevron. Account remains unboxed, with existing avatar and name plus a compact warm-ivory Free Plan badge using the existing warm-neutral text and warm-ivory border tokens. The header, separators, layout cut and overall navigation structure remain unchanged. Inactive navigation items use approved Option B gradient glow on hover: 100deg translucent primary-200 fading to transparent, subtle primary-200 outline, 180ms ease-out opacity/border transition. Reduced-motion preference disables transition. Existing active state retains its stronger tinted surface and 4px right accent, unchanged on hover. No new tokens or dependencies; other header controls are visual-only. Build/browser verification pending.

### Sidebar soft tint and date padding

Switch inactive navigation hover to Option A: solid 7% text-inverse tint, no gradient or added outline, with 180ms ease-out background-color transition. Preserve the existing selected state and reduced-motion behavior. Date selector uses 14px horizontal padding on both sides and retains its 44px height, icon tile, outline and typography. Other header styles are unchanged. Browser verification pending.

## My Profile — application overview

Registered at `/designs/my-profile/overview` inside shared ApplicationLayout. Full-width profile identity, equal two-column Snapshot and Role Profiles and full-width Career Library with vertical navigation. Existing page and card surfaces, typography and 12px card radius are retained. Snapshot uses approved 2×2 layout with 3px gradient top accents (violet, teal, Mineral Blue and warm ivory), no decorative icons. Role profiles use shared NumberAvatar, subtle default row tint and compact badge. Role/profile/summary/links edits are in-memory prototype dialogs; account/photo details and overview metrics are fictional for visual review. Snapshot initially shows illustrative preferences if no onboarding data exists. Actual preference form is reused and updates Snapshot on save. Career Library reuses embedded onboarding Experience, Skills, Education, Projects, Certifications and Preferences components and original forms, omitting onboarding chrome. Additional group-specific view reuses original group store. Publications, awards and volunteer remain in onboarding Additional until application navigation is reviewed. Existing sample/test-data features remain available in reused sections. No new product tokens or dependencies. Build/browser verification pending.

### Shared record actions

Use `ActionGroup` for edit-only, more-only or a combined segmented edit/more control. White surface, border-strong, 44px outer height, 9px radius, internal 24px divider and soft tint hover. More actions open a compact bordered menu; destructive actions use error-100 and preserve existing confirmation dialogs. EntryCard, AdditionalEntryCard, Skills and Education saved cards adopt ActionGroup. Existing add-skill and delete actions are retained in the menu. Other existing unrelated controls remain unchanged.

### My Profile — metric, dialog and scroll refinement

Professional Overview metric values use Geist 22px/28px semibold, keeping their existing labels and Mineral Blue surface. Professional Summary displays read-only text in the existing surface-input background with a border-default outline, 8px radius and 16px padding; the text remains accessible and editable through ActionGroup. All My Profile add/edit actions use FormDialog, reusing the existing Experience, Education, Skills and Career Preferences form fields/validation without nesting forms; Projects, Certifications, personal details, role profiles, links and summary already used dialogs. Career Preferences now displays a read-only overview and the Snapshot edit action directly opens the same preferences dialog. Unsaved modal preference drafts do not modify onboarding state; Save updates the shared preferences and Snapshot. Onboarding retains its existing inline layouts and navigation.

The My Profile scroll wrapper initially scrolls the whole page. The Career Library occupies the available viewport height minus the existing 24px top/bottom gutters. Once the wrapper reaches its bottom, the Library heading stays visible and its left navigation and right content pane become independent vertical scroll containers. Scrolling upward at a pane's top permits scrolling back to the profile cards; selecting another library section resets only the right pane. Sidebar and application header remain fixed. No new color tokens or dependencies; build/browser verification pending.


### My Profile — Career Preferences and Snapshot

Career Preferences uses the approved grouped overview: a soft green career-direction hero, Mineral Blue outlined two-column cards for Target Opportunities, Work Preferences, Employment & Compensation, and Career Priorities, and the existing input-surface treatment for read-only expectations. Lists use compact wrapping chips, short priority rows and ivory compensation metrics. Empty groups use contextual text rather than repeated “Not set” fields. The layout collapses to one column when the details pane is narrow. The shared ActionGroup opens the original full onboarding preferences form in a dialog.

Snapshot edit shows only compensation (currency, pay frequency, range), notice period, work modes and locations, using the same onboarding controls and validations. Saving merges only those preference keys and refreshes both views. The workspace Test data menu supports sample/populate, JSON import/export and reset in Professional Overview and Career Preferences; other library sections retain their existing adapters. Sample data is for preview, not personal information. No new product tokens or dependencies.


### Application sidebar — collapsed and pinned navigation

Retain the 264px expanded rail and add a 72px collapsed rail. The exact original R vector path is extracted from the ResKit wordmark, without any spark or new lettering. The brand and all navigation icons share the same fixed center line in both states. Group headings retain their original height and become subtle separators when collapsed. Navigation rows preserve their height, active gradient and soft tint hover. The bottom toggle pins/unpins the sidebar and remembers the preference locally; the first visit keeps the existing expanded layout. Mouse hover over the collapsed sidebar expands it after 300ms as an overlay, with a 200ms leave delay; only pin/unpin resizes the workspace. A manual collapse suppresses hover until the pointer leaves. Touch input does not trigger mouse hover expansion. Labels fade over 120ms, widths transition over 220ms, and reduced-motion settings disable transitions. Collapsed rows retain their accessible names and have native tooltips with their group name. No new dependencies.


### My Profile — Design B: refined Career Library

Keep Design A as the original. Design B is selectable in the existing workspace variant bar and is the default for My Profile. Shared onboarding page layout and Design A styles are not changed; stronger neutral, Mineral Blue, green, ivory, violet and teal borders are scoped to the B application shell, including its dialogs. Career Library navigation uses darker semibold names, Professional Overview returns to the plain three-column layout with stronger vertical dividers, and section headings use Lucide icons. Education, projects and certifications use a tinted summary header with a white bordered inset detail panel, stronger technology chips and highlighted achievements. The individual project and certification sections remove the redundant nested group accordion in B. Existing action groups and dialog flows remain intact.

Experience B groups roles by explicit companyGroupId (or normalized company name for older imported records) into an outer company timeline and a nested role timeline where there are multiple roles. Add internal promotion in the company action menu starts a new role with the company and work settings prefilled; saving a promotion from a current role closes that role in the preceding month. Existing role edit/delete actions remain available. The B test-data sample contains a promotion. Newly added separate employment records retain separate company group IDs, even for the same company. The stored data format remains backward-compatible.

Project B uses optional PNG/JPG/WebP/GIF thumbnail uploads, capped at 500 KB for preview data, with replace/remove in the existing add/edit dialog and full-size image preview from the card. Without a thumbnail the original number avatar remains. Import/export accepts legacy data without a thumbnail; a code-drawn fictional project thumbnail is included in B's sample. This is local preview data only, not backend file storage. The existing Test data menu JSON file limit still applies. Both variants share preview record stores, but A does not display the new thumbnail or timeline layout. No new dependencies. Build and visual verification remain pending.


### Variant B — timeline and expandable-card polish

Add 20px between the Work Experience section description and the outer timeline. Use neutral gray for nested role accordion headers, slightly deeper when expanded, instead of green. Keep the company-level accents and achievement surface. Enlarge main section icons to 30px; detail-category headings are text-only at semibold weight across Work Experience, Education, Projects and Certifications. Single-role company detail toggles now share the date/location/work mode/duration row and align to the right edge. Project and certification cards use the compact shared metadata/actions row, so their detail toggles do not introduce a second row solely for the toggle. Education retains its existing metadata-row toggle. Variant A and onboarding remain visually unchanged.


### Variant B — neutral Work Experience cards and detail heading pattern

Use one near-white (#FDFEFD) company card surface and matching green accent border for current and previous companies; the Current chip carries status. Nested role summaries use a single solid light gray (#F0F1F2) in both open and closed states. Remove the visual Promoted chip while retaining promotion metadata and add/edit functionality. Use the role accordion's one enclosing border and a simple white detail body without an extra inset outline; single-role company details have only a top separator. Achievement highlights retain a pale green surface and left accent, with no redundant full outline. Expanded category headings across Work Experience, Education, Projects and Certifications use Option A: a 3px short accent, semibold text, and whitespace instead of full-width section divider lines. Both timeline levels draw per-card connectors ending at the next dot, and year labels use an opaque matching surface above the connector so the line cannot cross the text. Design A remains unchanged.


### Variant B — expanded heading style revision

Replace Option A's short accent line with Option B's solid soft-tinted heading strip (#EDF2F0). Keep semibold, icon-free labels and inset values by 10px. Apply consistently to Work Experience, Education, Projects and Certifications. Achievement headings stay text-only within their existing green highlight to avoid an unnecessary second tinted surface. Other card styling and Design A are unchanged.


### Variant B — Sage Green accent cards

Work Experience, Education, Skills, Projects and Certifications now share the approved sage gradient (#EAF3ED to #FAFCF9), left border (#397962) and outer border (#B1C8BA). Both nested role accordion states use solid #F5F8F6. Expanded details, technology chips, avatars, duration badges and academic scores retain their existing treatments. Design A and onboarding colors are unchanged.


### Variant B — near-white accent card surface

Use the approved Option A gradient `linear-gradient(140deg, #FDFFFD, #F8F8F8 72%)` for all saved accent cards. Preserve the existing green border, nested accordion solid #F5F8F6, and other treatments. Design A and onboarding are unchanged.


### Variant B — career preferences and project numbering

Career Preference group panels now share the approved near-white accent-card gradient and sage outer border, retaining the existing icon, chip and compensation metric treatments. Projects with thumbnails retain their sequential NumberAvatar as a compact 27px top-left overlay, without an extra layout column. The overlay does not intercept image preview clicks; projects without thumbnails retain the standard avatar. Design A and onboarding remain unchanged.


### Variant B — project fallback thumbnails

Supersedes the project-specific compact number overlay. All project cards display a 16:9 thumbnail, using the existing fictional workspace illustration when no image is uploaded. The fallback is decorative and not a preview action or stored user upload; real images retain the existing preview control. Projects no longer display number avatars. Other entry cards, Design A and onboarding remain unchanged.


### Variant B — preference palette and neutral nested accordion

Give the four Career Preference category icons distinct violet, teal, amber and rose tints. Retain the existing blue preference chip fill, outline and text color; use semibold (600) chip text throughout Variant B (preference chips, shared tags, skill proficiency and academic score badges). Replace the Career Preference compensation and availability tile backgrounds and outlines with a plain flexible row and short divider only when both values are present. Preserve the original 21px value and 12px label sizes; narrow containers stack with a short horizontal divider. Use solid neutral #F0F1F2 for nested work-role summaries in both states, with neutral #C7CCCA card outline/separator. Preserve the existing #EDF2F0 expanded category strips and achievement highlight. Career Snapshot, Design A and onboarding styling are unchanged.

### Toast Variant C — ivory glow

Third toast variant in Notifications (`/designs/notifications/toasts`, variant C), built as the separate `GlowToast` (`src/design-system/components/GlowToast.tsx`, `glow-toast.css`, classes prefixed `rk-glow-toast`) so Variants A and B are unchanged. Warm ivory surface (surface-card to surface-light-ivory) with a soft tone-colored glow at the top-left, 18px radius and tone-tinted shadow; 52px glass medallion icon with a self-drawing glyph (error shakes, warning sways, halo ring); Geist title, Manrope description; quiet text actions with a sliding arrow; close control; 3px top countdown hairline that pauses on hover. Default auto-dismiss 6s (`duration`, 0 disables), errors use role alert, reduced motion disables animation. Existing tokens only; no new dependencies.

## My Profile Design D — Career Snapshot job pass

Design D keeps Design B's refined page and replaces the Career Snapshot metric grid with a "job pass" ticket: a brand-primary gradient card (primary-100 → primary), Target CTC as the hero value with an uppercase primary-200 kicker, a dashed perforation with card-colored notches, then notice, work mode and locations (first two plus a +N count) in a three-column row. Gradient end, ring and dividers are color-mix tints of primary and text-inverse, not new tokens. Designs A–C are unchanged. No new dependencies. Figma sync pending.

## My Profile Designs E and F — Career Snapshot forest band

Both keep Design B's page and give Career Snapshot a forest green header band (primary-100 → primary, same gradient as the Design D job pass) holding the title, primary-200 gauge icon, inverse description and a translucent edit action. Design E floats four white tiles over the band edge (icon tiles keep the violet/teal/secondary/warm-ivory accents). Design F floats one white ticket: Target CTC on a violet-300 tint with a violet-100 kicker, a dashed border-strong perforation, then notice, work mode and locations (first two plus +N). Tints are color-mix values of primary/inverse, not new tokens. Designs A–D unchanged. No new dependencies. Figma sync pending.

### Toast Variant D — aurora glass

Fourth toast variant in Notifications (`/designs/notifications/toasts`, variant D), built as the separate `AuroraToast` (`src/design-system/components/AuroraToast.tsx`, `aurora-toast.css`, classes prefixed `rk-aurora-toast`); Variants A–C are unchanged. Light frosted surface (85% surface-card with backdrop blur, 16px radius) over a blurred, slowly drifting two-hue aurora: success blends with primary-200, error with warning, info with violet-100, warning with error. 48px white ring icon with a dashed orbit and a moving tone dot; optional uppercase status label with a tone dot; Geist title, Manrope description; dark text-primary main action that shifts to the tone ink on hover, plus quiet secondary actions; close control; 3px two-hue countdown bar along the bottom that pauses on hover. Default auto-dismiss 6s (`duration`, 0 disables), errors use role alert, reduced motion stops the aurora, orbit and timer animations. Existing tokens only; no new dependencies.

### Toast Variant E — border trail

Fifth toast variant in Notifications (`/designs/notifications/toasts`, variant E), built as the separate `TrailToast` (`src/design-system/components/TrailToast.tsx`, `trail-toast.css`, classes prefixed `rk-trail-toast`); Variants A–D are unchanged. The 2px border is the countdown: a two-hue conic gradient (tone to blend: success with primary-200, error with warning, info with violet-100, warning with error) drains clockwise around the card into border-default over the duration and pauses on hover (registered `--trail-toast-progress` property, masked ring). Surface fades from surface-card into a light tone tint; 18px radius, tone-tinted shadow. 46px glossy gradient icon tile with a top highlight; Geist title, Manrope description; gradient-text actions with a sliding arrow plus quiet secondary actions; close control. Default auto-dismiss 6s (`duration`, 0 shows a static border), errors use role alert, reduced motion stops the animations. Existing tokens only; no new dependencies.

### Toast Variant F — ring timer

Sixth toast variant in Notifications (`/designs/notifications/toasts`, variant F), built as the separate `RingToast` (`src/design-system/components/RingToast.tsx`, `ring-toast.css`, classes prefixed `rk-ring-toast`); Variants A–E are unchanged. Surface fades from surface-card into a light tone-300 tint with a tone-200 border, 20px radius and tone-tinted shadow. 34px solid tone badge with white glyph inside a 44px countdown ring that drains over the duration and pauses on hover. Geist title, Manrope description, solid tone pill main action (darkens to tone-100 on hover) and an outlined white secondary pill; round close control. Shown as a full card from the start (no expand). Default auto-dismiss 6s (`duration`, 0 hides the ring), errors use role alert, reduced motion stops animation. Existing tokens only; no new dependencies.

## My Profile Design G — Forest profile card

Design G keeps Design B's page and turns the profile information card into a forest ID card (primary-100 → primary, the same gradient as the Design D job pass): translucent avatar ring, primary-200 "ResKit profile" kicker, name, current role and company headline, and location, email and phone as labeled columns with primary-200 icons; translucent edit action top right. No tear line. The Career Snapshot currently uses the default metric grid; a lighter snapshot to pair with this card is under review. Tints are color-mix values of primary/inverse, not new tokens. Designs A–F unchanged. No new dependencies. Figma sync pending.

## My Profile Designs H and I — Forest profile card with clean band ticket

Both combine the Design G forest profile card with the band + ticket Career Snapshot (Design F layout) without the perforation. Design H keeps the forest band with a primary-300 ticket top tint, success kicker, primary pay and primary icons. Design I uses Mineral Blue so it does not compete with the forest card: secondary band header, secondary-300 ticket top tint, secondary kicker and icons, text-primary pay value; no green in the snapshot. Designs A–G unchanged. No new tokens or dependencies. Figma sync pending.

## Skills — split chip, level menu and add-skills lanes

Finalized with KISH after several design rounds (mockups in the project files, `skills-redesign/`).

- **Split chip** (`SkillChip`, `rk-skill-split`): 8px rounded rectangle. The skill name sits on the level tint (L1 gray, L2 amber, L3 blue, L4 violet, L5 green, unset gray) in dark text; a white level button on the right reads "Lvl n ⌄", or a dashed "Level ⌄" when unset. Used in the category cards of Onboarding and My Profile.
- **Level menu**: a plain list, no timeline. Header with the skill name and a "Lvl n / Not set" pill, then Level 1–5 rows, each with a level-colour dot, the name and a one-line meaning (`levelMeanings` in `proficiency-levels.ts`). The current level is ticked and a hovered row takes that level's tint. Footer: "Clear level" (hidden when unset) and "Remove" (disabled with a reason for the last skill in a category). Keys 1–5 set the level and 0 clears it. The change applies immediately. On hover the white level button of the split chip fades to a lighter version of the chip tint.
- **Add skills dialog** (`SkillLanes`, E1 lanes): one input row ("Add a skill", "Add to level", Add; commas add several) above one lane per level, 5 down to Not set. Each lane is a small "Level n" header with the chips below it (no meter or description), and ends with "+ Add", which sets the level and focuses the input. Chips in a lane are level-tinted with a grip and ×. Drag a chip to another lane (the target shows "Drop here to set Level n" and the source chip turns into a dashed ghost), or click it for the level menu, which is the keyboard path. Lanes carry no per-level counts; the panel header shows the total.
- **Linked skills** (`skill-store.ts`, `LinkedSkillChips`): all skills with levels live in one record. The tech stack of a role, project or certificate shows the same split chip, reading its level by skill name from that record. Changing a level on a role edits the one record, so the Skills page, My Profile and every role update together. A skill that is not in the record yet starts unset; choosing a level adds it to the category `suggestSkillCategory` picks, or "Others" when nothing fits. That function is a prototype keyword stand-in for the AI call. Removing a skill from a role (in its edit form) only removes it from that role. A skill that is not in the record (never added, or deleted from Skills) stays on the role as an unlinked chip: dashed outline, muted fill, "Level ⌄" button and the tooltip "… is not in your Skills list. Choose a level to add it." Deleting a category warns how many role, project and certificate uses will stay without a level.
- **Tech stack field and floating menu** (`TechStackField`, `SkillPicker`): clicking the field of a role, project or certificate (or ArrowDown) floats a menu under it, closing on outside click or Esc. Colours: the selected tab is light gray with dark text, selected rows a light gray (a hovered selected row goes slightly darker, never back to white), checkboxes are green (#27845F), and the "Add n" button is the primary green dimmed slightly (`color-mix` 82% primary) with white text, full primary on hover. Tabs and the button are slightly larger (36px / 38px). It has filter pills with counts (All, one per category), one "Select all" / "Clear" for the current filter, rows with a checkbox, name and level pill (highest level first, skills already on the item show "Added"), and a footer with "n selected" and "Add n". Typing filters it, and a typed name with no match offers "Add “x” as a new skill". Chips below are split chips (name | level) whose level comes from the Skills record; remove one from its level menu. Skills not in the record are dashed with "Level ⌄".
- **Chip order everywhere:** Level 5 first down to Level 1, then unset and unlisted skills last, keeping the original order within a level (`sortNamesByLevel`; category cards sort the same way).
- The Resume Studio keeps its own separate skills editor.

- **Resume Studio skills** (`ResumeSkillEditor`): chips are a read-only white chip with a level-coloured border and a tinted level pill (`SkillChipStatic`); a × to remove the skill from the resume appears on hover, ordered Level 5 to 1. Levels come from the career profile and are edited only there. "Add skill" opens the same floating suggestion menu (`SkillPicker`, `source` = the profile's categories); picked skills are added with their profile level, and a typed name not in the profile is added with no level.

### Interview Hub — home

Registered at `/designs/interview-hub/overview` inside the shared ApplicationLayout, with a populated state and a new-user state as variants. Order: continue card and overall performance, four practice types (multiple choice, written, interview, coding), practise for a job, skill analysis, and assessments filtered by ongoing, pending or completed. All totals, averages and skill levels are calculated from the records in `hub-data.ts`, so numbers agree across sections. A skill with fewer than 8 answered questions shows "Not enough data" instead of a level. Practice types use the violet, info, teal and warning tint families. No new tokens. Practice setup, session and results screens are separate steps; until then their actions show a preview toast.

### Interview Hub — next interview banner options

The hub is being redesigned one section at a time, led by the user's next interview. Designs B (isometric skill skyline, tower height is the score), C (half-circle gauge with one segment per required skill) and D (interview pass with a skill route) show section 1 only and share the same job, plan and skill data. Each handles a job with no interview date. A skill that has not been tested is always outlined or dotted, so color is never the only cue.

### Interview Hub — light, illustrated directions

Designs E and F replace the dark banner direction with the light Ask ResKit Aurora style: soft mint, lavender, sky and peach washes, 18–24px corners, outlined cards and custom illustrations per practice type (`HubArt`). E is a practice studio led by one readable sentence (skill, practice type, job) that stays in sync with the illustrated type cards. F is an illustrated road through the skills a job needs, ending at the interview flag. Skill pins show the score as a ring and as text. Illustration-only colors are kept inside the scene components. No new product tokens.

### Interview Hub — Be the boss of AI and Proof Resume

The user leads an AI helper: check its work against trusted facts, explain the changes by video, voice or text, then see each mistake with its reason. Lines are full-width buttons that open an inline editor. Flagged, caught, missed and wrongly flagged states always use a label and an icon as well as color. Never tell the user how many mistakes exist before the result. A score of 60% earns a Proof Resume line. New proof starts private, unproven lines say so, and the proof card shows that identity is not checked. The same flow works for tech and non-tech roles through `boss-data.ts`. No new product tokens.

### Interview Hub — job preparation and Resume Defence

Design G is organised around one job. Rounds sit at the top and can differ for every employer. The resume is shown as a page, and each claim is marked like a highlighter: green when the user can defend it, amber when it needs evidence, a violet underline when it is not practised. Status always has a text label too. The readiness map uses four named levels per area instead of one percentage, highlights what the selected round tests, and never predicts hiring. Resume Defence asks one question at a time, asks one follow-up when an answer lacks detail, and offers safer resume wording instead of inventing evidence. Interviewers are always labelled as fictional. No new product tokens.

### Interview Hub — Design H (start screen) and Design I (interview room)

Both keep text short and lead with pictures. H follows the Ask ResKit Aurora layout: orb greeting, one start card (job, video, voice or written), six illustrated practice cards, a For you column and an icon rail. I lets the user pick one of three labelled fictional interviewers, each showing a sample question, then start by video, voice or written. No new product tokens.

### Interview Hub — Design J (complete hub)

- **One flow:** choose interviewers, answer live, get a rated report, practise the weakest part. Create Interview, Live Interview, Interview Report, Multiple Choice and Coding are also separate pages in the review workspace.
- **People:** `Portrait` draws fictional interviewers in soft office light. Never use a real person's photo or likeness. Never place text over a face.
- **Designs J and K:** J uses professional portraits only. K is J with a choice of cartoon characters or professional portraits, and starts on cartoon.
- **Key moments ribbon:** the interview as one line of time. Each part is as wide as it is long. The same ribbon appears in the plan, the live interview and the report.
- **Colour:** light surfaces and deep green ink. Dark surfaces are only for the video stage and code. Green, amber and red mean a rating, and always come with its number.
- **Behaviour metrics:** show only what can be measured: speaking pace, looking at the camera, filler words and unsure phrases. Tone means the tone of the words. Never infer emotion, personality or ability from a face, voice or accent. Hide camera and pace results when the user did not use them.
- **Ratings:** out of 5, for this practice only. Never present them as a chance of being hired.
- **Fresh questions:** never show an answered question again. When a level runs out, say so.

### Interview Hub — Design L (interview journey, default)

- **One job, one route:** the hub opens on the job's rounds as a line with stations. The selected station shows who the user meets, the skills it tests and one primary action.
- **Sections:** My journey, Interview room, Practise, Stories, Replay, Readiness, Career Intelligence. Edit rounds is its own screen.
- **Interview room:** up to three of six fictional interviewers; professional, cartoon, initials or voice only; manner; video call, meeting room or phone; adaptive follow-ups.
- **Honesty:** readiness is practice performance, never a hiring chance. Recordings are optional and can be deleted. Matching, scenario scores and playback are samples.
- Class prefix is `ivj-`. `jr-` belongs to Job Applications.

### Interview Hub — Design P (interview table)

- Design L with a new interview room: the panel sits at a drawn table, and the setting changes the scene (meeting room, video call, phone).
- **Colour has a job:** each interviewer keeps one colour (card, name plate), and the manner sets the mood of the room (friendly amber, neutral green, tough rose, quiet blue). Colour is always paired with a label.
- Three quick starts fill in the settings: Warm up, Like the real day, Stress test.
- **Two casts at the table:** ten people and six AI characters (`cast-data.ts`), which can be mixed. AI characters have a glass head with no face, so nobody mistakes them for a person. Each one is a way of asking (why, quick, other views, proof, job ad, slow), not a personality.
- **Practise page:** one pick for the weakest skill, a time filter and "Surprise me", then a tile per way to practise. Each tile has its own colour and shows the real thing (a question to answer, a statement to flag, the first line of a situation). Case study and Presentation are listed as coming next.

### Interview Hub — Design Q (no illustrations)

- **Do not use cartoon or drawn people and scenery** in new Interview Hub work (the user rejected both). Show interviewers as initials with one colour each.
- The interview room is a plan: a panel list with each person's opening question, and a sheet showing who asks, for how long, and the settings.
- Visuals must carry information: time shares, skill levels, code, real questions.
- Design Q is Design P without drawings. Older variants stay for reference.

### Interview Hub — Design R (3D AI characters)

- Design P with six rendered AI characters who ask, talk, listen, nod, think, smile and doubt (`Character.tsx`, frames in `src/designs/interview-hub/characters/`). They stand still when the person prefers reduced motion.
- **One control** ("3D characters, Professional, Cartoon, Initials, Voice only") sets both the look and who can be picked. Do not add a second people/AI switch.
- A character's reaction follows the chosen manner. It must never suggest a judgement of the user's face, accent or feelings.
- "What happens after each answer?" shows follow-ups and tips as steps in order, each with a switch and an example.
- Say plainly that the characters are AI and not real people.
- The faces are stylised like an animated film: large eyes, full brows, even skin and a slight turn to one side. Avoid near-real faces, which look stiff.
- `CharacterCards` shows all six in one line with the whole head in view. Pointing at one makes it ask its question. Do not crop hair or shrink a face to a thumbnail there.

### Interview Hub — Design S (Start here, default)

- Design R with a Start here page first (the page people see is called "Start here"; the code still says `explore`: `Explore.tsx`, `SkillTests.tsx`, data in `explore-data.ts` and `skill-tests.ts`).
- Start here has three parts: Roles, Companies and Skill tests. All three use plain white cards with a thin border and grey icon tiles. Do not use a colour for each field, industry or test group. Green marks only the choice you made.
- Do not put the 3D characters on Start here. They belong in the interview room.
- Skill practice (`SkillPractice.tsx`) replaces Practise in Design S. People pick one of six skills, and the best exercise for it opens on the same page. The weakest skill for the next round is picked first.
- Full interviews belong in the Interview room, so Skill practice has no mock interview.
- The 60-second answer is never recorded or scored. People check their own answer.
- Replay (`ReplayReview.tsx`): choose an answer, hear it with the words lighting up, jump to each filler or unsure phrase, then write or say a second try. Only words, numbers and pace are counted. Never judge looks, emotion or accent. People can always delete a recording.
- My journey (`JourneyPlan.tsx`, `day-plan.ts`): choose a round, see the days left, and get one small task for each day. The weakest skill comes first and the day before is a rehearsal. A round with no date asks for one. A finished round asks what they asked you.
- Edit rounds (`RoundsEditor.tsx`): the rounds are on the left and one round is open on the right. Changes save as you make them, and a removed round can be undone.
- Stories (`StoryShelf.tsx`): questions on the left, your story on the right. People can link a story they have, or write a new one, one part at a time. Never write or score the story for them.
- Readiness (`ReadyBoard.tsx`): skills sit under their level, and a chosen round tints the skills it checks. Always say that it is not the chance of being hired.
- These four pages have one deep green area each, for what matters now. Everything else is white. No characters.
- Interview room (`InterviewSetup.tsx`): one screen. Press a seat, then a person, to change who sits there. Every setting changes the room in front of you. The room is a deep green stage and is the one highlighted area; settings are white tiles, bars and a line, where green marks the choice. Saving a recording is a switch that starts off. In the live interview the question comes first.
- Career Intelligence (`JobMatch.tsx`): the job description is the main control. Skills in the text can be pressed: a filled word has proof, a dashed word has none. People add a true example, practise the question, and see what the text leaves out. Never invent proof or claim to know the real questions.
- Use ResKit's own green, tints and wording. Never copy the colours, card layout, list order or text of another product, even when it is the reference.
- A chosen job or company shows in the bar at the bottom. Any typed job title or company works.
- Every role opens a complete interview (`interviewFor`). Companies show their name, never a logo, and the page says that ResKit isn't linked to them.
- Skill tests explain every answer. Show the true number of questions. Personality questionnaires are explained but never scored.

### Practice Hub: Home

Practice Hub is the new name of Interview Hub. Its tabs are Home, Practice plan, Skills and Mock interviews. The module is `src/designs/practice-hub`, and the older Interview Hub designs stay in their own module for reference.

- **Each Home case is its own page, not a variant:** new user, new user with a plan, no interview yet, interview in 4 days, interview today, after the interview. "I've finished my interview" and the answers after an interview open the matching page.
- **Everything is made from all profiles and all skills.** Choosing an application or an interview makes the whole page fit that job.
- **One card for every interview case.** The chosen interview is on the left with the other ones below it, and the right side shows one next step. Do not add a second header card for another case.
- **"2 of 4 done" counts finished plan steps.** It is not a score, and no percentage of readiness is shown.
- **Topic wheel:** one set of up to 8 topics. The next set comes from the topic library by fixed rules in `data/topic-sets.ts`, in this order: asked in a real interview, asked by the job, to fix, from a mock interview, basics, from a project, next level.
- **Levels:** Starting is below 50% of the topics the job needs, Developing is 50% or more, and Ready is 80% or more plus a good mock interview answer.
- No characters on Home for now. Results are samples until the check screens are designed. The topic library is sample content.
- Class prefix is `phh-`. The page follows its own width with a container query. No new product tokens; the sky colours of the top card are local to this page.
- A new user starts with "Make my plan". The plan cards and "Start" appear on Home after the four questions are answered.

### Practice Hub: Practice plan

The tab is called Practice plan, not My plan, because "My plan" can be read as the paid plan next to the "Free Plan" label in the top bar.

- **Each case is its own page:** first questions, the plan is ready, no interview yet, a new interview is found, interview in 4 days, interview today, after the interview.
- **Four first questions, one at a time:** role, interview, time and days, and what feels hardest. The profile fills in what it can, and the user can skip them. Each answer can be changed later under "Made for", one question at a time.
- **One big Start.** The top card shows today, and "Coming up" lists the other days. "Move" shows the days under the step, and "Remove" takes it out.
- **Interviews lead the plan.** Interview steps come first and end on the day before. Other steps leave the last 7 days before an interview free. With 4 or more days left there are 4 steps, with 2 or 3 days there are 3, with 1 day there are 2, and on the day itself only a short warm-up.
- **A new interview is never added without asking.** ResKit shows what it found, and the user adds it. After every change the page says what changed and offers Undo.
- Two interviews: the nearest one comes first, and a step that both need is done once.
- The day never goes over the chosen minutes unless an interview is near, and then the page says so.
- The rules are in `data/schedule.ts` and the steps in `data/plan.ts`. Styles are in `pages/my-plan.css`, with the Home classes as the base.

### Practice Hub: Skills

Skills answers two questions: what am I good at, and what should I practise next. The Practice plan chooses for the user, and here the user can see everything and choose.

- **Each case is its own page:** new user, no interview yet, interview in 4 days, interview today, after the interview, one skill, and My examples with and without saved examples.
- **One skill to work on now.** A question from a real interview comes first, then a mistake, then the skill that is furthest along. On the interview day nothing new is suggested.
- **"For" changes the whole tab.** With all profiles it shows all 14 skills. With a job it shows only the skills that count for that job.
- **One skill page** uses the same topic wheel as Home (`TopicWheel solo`), with every topic below it in three groups.
- **Practise your answers** follows the chosen job, its next round and the resume. Each question says why it is there. Results are Clear, Nearly there or Needs work, never a score.
- **My examples** are five real moments in three parts: what happened, what I did, the result. ResKit asks a question to help, and the user always writes the facts. A question that needs an unwritten example shows "Write example" first.
- The rules are in `data/skills.ts`, and styles are in `pages/skills.css` with the prefix `phs-`.

### Practice Hub: Skill test

The skill test checks what the user really knows. It uses the full page under the application header, without the Practice Hub title and tabs, so it feels like a real test.

- **Each case is its own page:** start, one page for each of the six question types, before you finish, three results, and a right and a wrong answer.
- **Side by side.** The question and its code are on the left, on a soft grey gradient. Everything the user can press is on the right, on white. On a phone the question comes first.
- **Six question types:** pick one, pick all that apply, read the code, find the mistake (press the line), fill the gap, and put in order. Skills without code use only pick one, pick all and put in order. Speaking is part of Practise your answers, and writing code comes with the code editor in the next phase.
- **Answers show only at the end.** During the test nothing says what is right. The user can go back, skip, mark a question for later and change an answer. There is no time limit, only the time used.
- **Before finishing**, one screen lists the questions with no answer and the marked ones. A question with no answer counts as not right.
- **The result has no percentage.** It shows the level or Strong / Needs practice, "2 of 2 right" for each topic, and one next step. A test that started in Home or the Practice plan leads back there.
- **After the test**, every question shows the user's answer, the right answer, the reason and its source. A topic that needs practice comes back in the plan after two days, with new questions.
- Code always uses the Ask ResKit code colours (`CodeLine`).
- Sample questions are in `data/checks.ts`. People must check every real question before it is used. Styles are in `pages/test.css` with the prefix `pht-`.

### Practice Hub: Speaking practice

The user answers one interview question out loud, reads the feedback and tries again. It uses the same full page as the skill test (`Split`), with the question on the left.

- **Each case is its own page:** get ready, the user speaks, microphone is off, type instead, the three results, and saved recordings.
- **Notes, not a script.** A question with an example shows the facts that the user wrote in My examples. Other questions show three parts to cover. The notes can be hidden, and they start closed after the first try.
- **The transcript shows live** while the user speaks, and they can hide it. In the feedback it shows the time of each line, marks on the exact words, and a quiet mark on words such as "um". The user can listen, copy the text, and correct a word that ResKit heard wrong.
- **Feedback comes straight after each answer:** Clear, Nearly there or Needs work, never a score. It shows which parts were said, one thing to change, and what went well.
- **Recordings are saved** with their transcript, so the user can come back to every try. They can delete a try at any time, and ResKit asks once before it does. The screen says this before the user speaks.
- **Typing always works** for users who can't speak now, or whose microphone is off.
- It opens from Practise your answers, My examples, Home and the Practice plan, and it leads back to where it started. An answer that is not clear yet comes back in the plan after two days.
- The sample answers are in `data/speaking.ts`, and styles are in `pages/speaking.css` with the prefix `phv-`.
