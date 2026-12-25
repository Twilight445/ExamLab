# Design system direction

Use the development route /design-system to compare components in both themes.
The global stylesheet in apps/web/src/styles defines semantic variables. Add a
variable to :root and .dark, check contrast against both surface and background,
then add its name to the preview palette. Use secondary for small text and muted
for control borders. Keep status names visible alongside colored indicators.

Use the Tailwind spacing scale (4px per unit), 12px cards and 44px default actions.
Use h1 for page titles, h2 for sections, Label for fields and .caption for notes.
Inter and Noto Sans Oriya are bundled variable fonts with system fallbacks.

Create named components in components/ui using native semantics or the existing
Radix patterns. Put composed states in components/shared. Add preview examples
and test interactive behavior in tests/foundation.spec.ts. Prefer keyboard
accessible native controls and pass an accessible name to each trigger.

Extend the message shape and both dictionaries in src/config/site.ts together.
Use the matching lang attribute for localized fragments. Keep exam translations
in future versioned content records, separate from these interface strings.

- Plan for English and Odia Unicode text. Check glyph shaping, line height,
  wrapping and enlarged text with both languages before approving typography.
- Aim for WCAG 2.2 AA. Provide visible keyboard focus, labelled controls and
  status cues that do not depend on color. Test contrast in both themes.
- Keep the test timer, navigation, review flags and save status easy to find.
  Distinguish pending saves from confirmed saves during connection loss.
- Design loading, empty, success, error and retry states. Test on narrow screens
  and limited connections before introducing heavy assets.

## Public and student layouts

Reuse BrandMark, Preferences and the Radix Sheet navigation drawer.
Public links live in components/layout/navigation. Student items and the
compact label mapping live in components/layout/student. Dashboard and Settings are student destinations. Planned items have no href. Profile opens a menu.
Below 1024px, use the mobile drawer and student bottom bar with safe-area padding.

Use ExamGrid and ExamCard for catalog displays, with an explicit status label.
The hero uses an original inline illustration. Keep page-specific tokens in
styles/shell.css. Add English and Odia pairs in config/copy.ts and catalog
names in features/exams/catalog.ts. Keep the existing gallery messages intact.
Odia interface copy is provisional and needs human editorial review.

## Accounts

Guest forms use a single mobile-first card, visible labels, native autocomplete,
an operable password visibility button and inline live feedback. Settings
separates preferences from recovery and sign-out. Onboarding shows saved step
progress and allows zero targets. Keep interface pairs in
features/account/messages.ts. Preserve the focus indicator in both themes.
Use an initial for the profile icon. Avatar uploads remain out of scope.
