# ResKit design rules: looking designed, not generated

Read this with design-system.md and ux-research-playbook.md before designing or reviewing any screen. These are working rules, grounded in what ResKit already ships (forest green primary, Mineral Blue secondary, Geist + Manrope, 44px controls, quiet surfaces) and in published "AI slop" catalogs (see Sources). They are not user-tested findings.

The core idea: a screen looks generated when decoration is repeated without a reason. Every element must answer "what job does this do for the user?" If it has no answer, remove it.

## 1. Before designing: write the screen brief

State in three lines before any pixels: who is here and what is their next task; the one primary action; what real data is shown (real field names, realistic job titles, believable counts). Lorem ipsum, "John Doe", round numbers and invented testimonials or statistics are slop signals. Use realistic sample data, and mark it as sample.

## 2. Rules

**Color**
- Use only tokens in `src/design-system/tokens.css`. Primary forest green carries primary actions; Mineral Blue is a supporting surface; semantic colors only for status.
- No purple-to-blue gradients, neon accents, glow on dark, or gradient text (headings and metrics included). Existing violet/teal are decorative accents on small tiles only.
- Neutrals are already tinted (green/ivory-leaning). Never use raw `#000` or `#fff` text/borders where a token exists.
- Essential small text uses `text-secondary` or darker, not `text-muted` or `text-disabled` (see contrast table in the playbook).

**Typography**
- Geist for headings, Manrope for functional text. Do not introduce Inter, Roboto, Arial or a second display face.
- Hierarchy comes from size and weight steps already defined (40/32/24/18/16/14/12). Do not invent in-between sizes. Avoid thin oversized headlines and all-caps eyebrow labels above every heading.
- Never restate a heading in the sentence under it.

**Layout and cards**
- Do not box everything. Group with spacing and a heading first; add a card only when the content is a discrete, actionable object (a saved experience, a role profile).
- No nested cards beyond the existing SurfaceCard plus one inset panel.
- No identical 3-up icon/heading/text grids and no hero-metric template (huge number, tiny label, accent bar). Vary the layout to match content priority.
- Do not center everything. Left-align forms and reading text.
- Spacing follows the 4px scale, but rhythm should vary: tight inside a group, generous between groups. Uniform padding everywhere reads as a template.

**Decoration**
- One icon family, one stroke weight. Icons only when they aid scanning; no rounded icon tile above every heading, no sparkle icons except the established AI mark where AI is actually acting.
- No glassmorphism, floating blobs, generic 3D art, or decorative sparklines without data.
- Do not use a thick colored left border on rounded cards as a default. The current saved-card accent edge is a documented trial; do not spread it to new components without review.
- Maximum one gradient per surface, using the existing named gradients. Shadows are rare: borders define surfaces here.
- Badges and pills carry state or counts, not marketing ("New", "AI-powered") labels.

**Buttons and interaction**
- One primary button per task. Secondary and tertiary actions must look visibly lower. No arrow icon on every button.
- Button labels are verb plus object ("Save experience", "Generate summary"), never "Submit" or "Get started" unless it truly is the start.
- Prefer inline editing or the existing FormDialog; do not add modals for trivial choices.
- Every interactive element has hover, focus-visible, disabled and error states; lists have empty, loading and failure states. Missing states are the clearest sign of unfinished work.

**Motion**
- Animate `transform` and `opacity` only, 120 to 200ms, ease-out. No bounce or elastic easing, no scroll-triggered entrance animations, no blinking dots. Respect `prefers-reduced-motion`.

**Copy and content**
- Write for a specific job seeker, with concrete outcomes ("Tailored to the 6 skills in this job post"), not "Unlock your potential" or "Supercharge your career".
- Avoid "It's not X, it's Y" constructions, stacked triplets ("fast, simple, powerful"), em-dash-heavy sentences, and exclamation marks.
- Never fabricate statistics, testimonials, logos or user counts. Never let AI-generated resume text add facts the user did not enter.
- Use the same term for the same thing everywhere (Role Profile, Career Library, My Profile).

**Code**
- Reuse shared components (FormControls, SurfaceCard, ActionGroup, FormDialog) before writing new markup. No one-off colors, radii or font sizes in page CSS.
- Radius is currently inconsistent (4 to 16px, with 8px most common). Standardize on a small set when next touched: 8px controls, 12px cards, 16px dialogs and page headers, 999px pills only.
- No dead code, commented-out experiments, placeholder `TODO` text or unused props shipped with a design.

## 3. Self-review checklist (run before handing over)

1. Squint test: is the primary action and the page purpose obvious in two seconds?
2. Delete test: remove each decorative element. If nothing is lost, leave it removed.
3. Could this screen belong to any other SaaS product if the logo changed? If yes, add something specific to a career workflow: real resume fields, real job-application statuses, real match reasons.
4. Is every color, size and radius a token or an existing scale value?
5. Are all states present (empty, loading, error, disabled, focus)?
6. Does all text pass WCAG 2.2 AA with the existing tokens?
7. Is the copy specific, free of filler, and free of invented numbers?
8. Does it work at the 1512 by 982 frame and narrower widths without losing features?

## 4. Process: how to feed design context

- Give every design task three references: this file, design-system.md, and 2 or 3 screenshots of the closest approved existing screen. Concrete references beat adjectives like "clean and modern".
- Study real products in the category (Linear, Notion, Greenhouse, Teal, Huntr, Simplify) and Mobbin or Refero screens for the same task. Borrow structure and states, not styling.
- Review in a real browser at the target frame, not only from code. Compare to the nearest approved screen side by side.
- Keep an approved/rejected log of design decisions in design-system.md so rejected directions are not proposed again.
- Optional: install the Anthropic `frontend-design` skill and the open-source Impeccable anti-pattern checks as automated reviewers, then adapt them to the tokens above.

## Sources

- Supercharge Design, 60 signs of AI slop in UI design: https://supercharge.design/blog/60-signs-of-ai-slop-in-ui-design
- Impeccable anti-patterns: https://www.mintlify.com/pbakaus/impeccable/concepts/anti-patterns
- Anthropic, Improving frontend design through Skills: https://claude.com/blog/improving-frontend-design-through-skills
- Spot the slop (Kosta Canatselis): https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c
- How to de-slopify your designs (UX Collective): https://uxdesign.cc/how-to-de-slopify-your-designs-4c40c57c1dc9
