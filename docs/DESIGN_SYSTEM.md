# Design system direction

No components or tokens have been implemented. Use original mobile-first
layouts, Tailwind CSS and reusable semantic tokens for light and dark themes.

- Plan for English and Odia Unicode text. Check glyph shaping, line height,
  wrapping and enlarged text with both languages before approving typography.
- Aim for WCAG 2.2 AA. Provide visible keyboard focus, labelled controls and
  status cues that do not depend on color. Test contrast in both themes.
- Keep the test timer, navigation, review flags and save status easy to find.
  Distinguish pending saves from confirmed saves during connection loss.
- Design loading, empty, success, error and retry states. Test on narrow screens
  and limited connections before introducing heavy assets.
