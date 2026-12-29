# CourseMate React migration status

Branch: `react-migration`
Last updated: 29 December 2026

## Current migration state

- React 19, React DOM, React Router and Vite are configured.
- The original 34 application page URLs have React component mappings in `src/App.jsx`.
- The additional `student/dashboard-legacy.html` backup now mounts React and maps to `StudentDashboard`.
- The additional `test-pdf.html` page now mounts React and maps to `LandingPage`. Its previous content was a duplicate landing-page implementation; no PDF-specific logic was found in that file.
- The HTML files remain as lightweight Vite multi-page entry shells for URL compatibility and document metadata. The actual application interfaces are rendered by React.
- The root route and `/index.html` render `LandingPage`.

## Scope boundary

This phase is focused on converting page interfaces and their entry points to React while preserving existing URLs, screens, design and navigation. Security remediation, functionality changes and new product features are separate later phases.

## Production safety

- All migration changes remain on `react-migration`.
- The `main` branch and `https://coursemate-tutorial.vercel.app/` remain untouched.
- Do not merge to `main` or deploy the React version to production until the full migration is verified and the user explicitly approves.

## Remaining migration work

1. Confirm every HTML entry file is only a lightweight shell and mounts the React bootstrap.
2. Compare the React components against the original application screens to identify any UI or navigation pieces that have not yet been represented.
3. Complete desktop and mobile visual-parity checks.
4. Complete browser route coverage and migration build checks.
5. Only after page migration and parity are complete, move to the separately agreed security, functionality and new-feature phases.

## Verification limitations

Source-level route mappings do not prove browser rendering, responsive parity or full user-flow correctness. These require preview testing with appropriate accounts and safe test data. No production branch changes, real payments, real orders or outbound emails are part of this page-conversion phase.
