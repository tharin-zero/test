# UI/UX redesign notes

## Design system
The frontend remains HTML, CSS, Vanilla JavaScript and Vite. The redesign introduces a navy operations sidebar, a clean top bar, a responsive content canvas, teal action accents, amber warning states and restrained red critical states. Shared CSS tokens and existing component class names keep the styling consistent across current modules.

## Existing access model
The frontend route guards and backend policies support the roles Citizen, Volunteer, Coordinator and Admin. Coordinator and Admin share the coordinator workspace routes. The API's reports controller explicitly requires the CoordinatorOrAdmin policy. Citizen profile endpoints are restricted to Citizen. Authentication remains the existing POST /api/auth/login and POST /api/auth/register flow with the existing JWT session storage and API client.

## Scope and honest limitations
This redesign changes the shared layout and styling layer. Existing module renderers and API clients remain in place so their methods, payloads, response handling and validation are not rewritten by a visual pass. The current repository still contains structural placeholders in some areas, including the Admin dashboard and any routes that are not registered in Frontend/src/app/routes.js. API endpoint constants alone do not constitute a working page. No missing workflows are represented as functional by this redesign.

## Verification
The changes are committed on the dedicated branch `uiux/operations-platform-redesign`. This repository-edit workflow does not provide a local browser, Node/Vite runtime or backend/database process, so a production build, browser console inspection, responsive device test and live API workflow test cannot be truthfully reported as run here. Run `npm ci`, `npm test` and `npm run build` from the Frontend directory, then verify the app against the configured ASP.NET Core API.
