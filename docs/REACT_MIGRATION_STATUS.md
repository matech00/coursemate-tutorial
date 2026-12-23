# React migration foundation status

Branch: `react-migration`

## Added
- React 19 and React DOM dependencies.
- React Router.
- Vite development and production build scripts.
- Separate `react.html` entry and `src/main.jsx` bootstrap.
- Initial React application shell in `src/App.jsx`.
- Existing shared stylesheet imported from `css/style.css`.
- Isolated migration styles in `src/styles.css`.

## Safety boundary
- The existing root `index.html` has not been replaced.
- Existing HTML pages, API routes, Supabase integration, payment flows, and production branch have not been migrated or modified as part of this foundation.
- Do not deploy this foundation as the production site. It is not yet a complete replacement for the legacy multi-page application.
- The npm lockfile was removed because it did not contain the new React/Vite dependencies. Run `npm install` and commit the regenerated `package-lock.json` before relying on reproducible CI installs.

## Next implementation work
1. Regenerate and commit the npm lockfile in an environment with npm registry access.
2. Build a legacy-page preservation strategy so all current public, student, admin, seller, and logbook routes remain available in preview.
3. Migrate the existing landing page markup and behaviour into React without changing its visual design.
4. Compare the old and React landing pages at desktop and mobile widths.
5. Migrate authentication and dashboard routes only after their existing behaviour is mapped and tested.
6. Deploy preview only; keep `main` and `coursemate-tutorial.vercel.app` unchanged until acceptance.

## Current limitation
The React entry is an isolated foundation, not yet a complete migration. Legacy routes are not all available from the React entry, and visual parity has not yet been established.
