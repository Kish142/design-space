# ResKit UX research and design playbook

Research review: 2026-12-15. Scope: design-space only. These are working recommendations, not findings from ResKit user testing or changes to approved product requirements. Read this alongside design-system.md before designing or revising a screen.

## Product principles

- ResKit is a career workspace, not merely a resume editor. Prioritize the user's next meaningful task, not feature discovery for its own sake.
- Preserve the approved mandatory onboarding flow: Welcome (intro, not a numbered setup step), Personal Information, Career Setup, Professional Background, Career Preferences, Role Profiles. No global skip. Optional fields remain optional; review which information genuinely must precede product access.
- Use a question protocol: for each field record why it is needed, how it is used, whether it is necessary now, and whether it can be reused or collected later. Explain sensitive requests. Never force users to supply experience they do not have.
- Use progressive disclosure, conditional questions and contextual help instead of upfront tutorials. Group related questions; single primary column, paired fields only where strongly related. Preserve edits on Back and resume interrupted setup where application support exists.
- Make progress honest: completed required steps / five setup steps; distinguish active, completed, upcoming and optional skipped states. Do not imply profile completeness or elapsed time from step count.
- Offer a useful next action after setup: e.g. start a first resume or receive career guidance appropriate to the user's goal. Define and test activation separately from completing onboarding.

## Visual system

- Approved desktop review frame 1512 x 982; 300px onboarding sidebar. Shared inset step header 32px outer spacing, 180px min height, 16px radius, AI constellation. Center form, 900px max width; left-aligned content within form. Welcome remains separate.
- Hierarchy: page purpose > section title > field label/value > supporting text; a single dominant primary action per task. Use grouping and whitespace rather than extra borders, cards or competing badges. Decoration never obstructs content.
- Use Geist headings and Manrope functional text. Current usage: welcome 40/48 semibold, step title 32/40 semibold, section heading 24/32 semibold, subsection 18/26 semibold, body 16/24 or 14/20 regular, labels/actions 14/20 semibold, help 12/16 regular. These are usage proposals/implemented defaults, not verified new Figma styles. Existing Caption/Default is semibold; regular help text is a separate usage, pending style review.
- Prefer 4px-based spacing, with 8/12/16/24/32px grouping as appropriate; preserve approved exceptions. Use consistent field and button heights (44px standard), labels above controls, clear required/optional text, meaningful placeholders only as examples, not labels.
- Keep product surfaces quiet and use primary green for main actions. Decorative card palettes are distinct from status semantics. Do not introduce color without checking existing variables. Document proposed name, value, role, contrast, reason, and Figma synchronization status for any new token.
- Design loading, empty, partial, success, failure, disabled, read-only, hover, focus and recovery states as relevant. AI flows need clear generation status, cancel/retry where supported, review/edit before applying changes, and no unconfirmed factual additions to career history.

## Accessibility and contrast review

Target WCAG 2.2 AA: 4.5:1 ordinary text, 3:1 large text and necessary non-text UI boundaries/states; visible keyboard focus, focus not obscured by sticky elements, 24x24 CSS px minimum targets subject to WCAG exceptions; prefer 44px controls where practical. Test keyboard, screen reader, zoom, reflow, and validation. Do not rely only on color. Use actual labels and semantic controls. Verify every foreground/background pair including gradients.

Calculated using WCAG relative luminance on existing CSS hex values (solid backgrounds only):
- primary #044635 / text-inverse #F8FBF9: 10.43:1, passes normal text.
- text-muted #687C71 / white: 4.46:1, misses normal text AA; on primary-300 #E0F0E8: 3.78:1. Prefer text-secondary for essential small text; do not silently change the token.
- text-disabled #98A79F / white: 2.51:1; reserve for genuinely inactive controls (WCAG exemption), not important instructions.
- form-border #AEB9C1 / white: 2.00:1; primary-200 #77B69D / white: 2.34:1. When boundary or focus cue is necessary for identification, use an existing darker suitable color and test contrast; review with user before changing approved design.
- error #D34B53 / white: 4.28:1; warning #BF7B1A: 3.46:1; info #327FAF: 4.38:1. Strong variants error-100, warning-100, info-100 yield 6.35, 5.80, 6.39 respectively on white; prefer for ordinary feedback text. Success #218653: 4.57:1 on white; success-100: 6.52:1.
These are not a full accessibility audit. No token values were modified by this research.

## Evidence and application

- NN/g visual hierarchy: use contrast, grouping and scale to make information priority apparent. https://www.nngroup.com/articles/visual-hierarchy-ux-definition/
- NN/g form cognitive load: organize relevant questions, communicate progress and expectations, distinguish optional fields. https://www.nngroup.com/articles/4-principles-reduce-cognitive-load/
- NN/g progressive disclosure and contextual help: defer complexity until needed. https://www.nngroup.com/articles/progressive-disclosure/ and https://www.nngroup.com/articles/onboarding-tutorials/
- GOV.UK form structure: question protocol and focused pages. https://www.gov.uk/service-manual/design/form-structure
- Baymard checkout research: avoid extensive multi-column layouts and clarify required/optional fields. Checkout evidence is relevant by analogy, not direct evidence about career onboarding. https://baymard.com/research-articles/avoid-multi-column-forms and https://baymard.com/research-articles/required-optional-form-fields
- IBM Carbon and Material 3: role-based type and color systems. https://www.carbondesignsystem.com/building-blocks/foundations/typography/overview ; https://www.carbondesignsystem.com/building-blocks/foundations/color/overview ; https://developer.android.com/codelabs/m3-design-theming
- W3C WCAG 2.2 normative accessibility reference: https://www.w3.org/TR/WCAG22/
- Appfire (Amplitude customer article): funnel measurement revealed drop-off before complex configuration; separate experiment reported 117% more users reaching signup. Lesson: locate friction before redesigning. https://amplitude.com/blog/appfire-amplitude-activation
- Correcto (Amplitude customer article): activation rose 17.4% July 2024 to 53.5% March 2025 amid multiple onboarding and acquisition changes. Lesson: measure first useful action; do not attribute all uplift to visuals. https://amplitude.com/blog/correcto-boosted-activation
- Xapo Bank (Amplitude case study): regional document options and step sequencing were investigated; conversion doubled in the new onboarding process per the case study. Lesson: support international variations and test step order. https://amplitude.com/case-studies/xapo-bank
Customer/vendor case studies are self-reported and context-specific, not expected ResKit outcomes.

## Review and measurement workflow

Before implementation: define user goal and entry/exit conditions; map happy path and alternatives; justify required data; reuse components and tokens; check hierarchy, copy, accessibility, responsiveness; agree visual direction with user. After implementation: run build/lint, browser and keyboard checks; review actual screen; document differences and new tokens. Do not claim testing without running it.

Proposed instrumentation (not implemented): onboarding_started, step_viewed, step_completed, validation_error (field key only), onboarding_completed, first_value_completed, time_to_first_value, resume_after_exit. Avoid capturing field values, resume contents, photos, email or phone in analytics. Measure step conversion, completion time, errors, first useful action and retention. Observe representative job seekers including freshers, experienced professionals, career changers, keyboard users, and international users. Use small formative studies to find usability issues and larger appropriate experiments to estimate impact. No completion-time claims before measurement.

## Current review priorities (recommendations, not yet implemented)

1. Personal Information: question whether country is genuinely required at this stage; retain current behavior until approved. Photo and phone optional; distinguish account email from future resume contact information.
2. Fix low-contrast essential hint text and verify input/focus boundaries using existing suitable tokens before adding new ones.
3. Career Setup: define goal and stage branching before designing fields; don't ask redundant questions.
4. Professional Background: support no experience and career breaks; avoid requiring an entire CV before first value.
5. Career Preferences and Role Profiles: distinguish global preferences from role-specific details; reuse known information.
6. Validate saved progress and real activation handoff in product; design-space is a prototype, not production.
