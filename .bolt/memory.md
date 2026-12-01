# Project memory

## Product intent & audience

- Mini CRM application (MERN stack). Frontend: React + Vite + Material UI.
- Frontend source lives in `frontend/` subdirectory, not at project root.
- Has authentication flows (login + register screens).

## Brand personality & voice

- Not yet inferred.

## Visual design & UX direction

- UI built with Material UI (MUI) component library.
- Auth screens (login, register) are primary entry points.

## Decisions, constraints & rationale

- Backend deployed on Render: `https://mini-crm-backend-atz2.onrender.com`.
- Frontend env vars for API base: `VITE_API_BASE_URL` is the primary variable read by the API client; `VITE_API_URL` also supported for compatibility. Both confirmed set to the Render backend URL.
- Publisher/static host expects build output in `./dist` at the project root.
- Vite `outDir` configured to output compiled static files (including `index.html`) to root `./dist`; old `frontend/dist` output removed to avoid stale publishes.
- Backend CORS controlled via `CLIENT_URL` env setting — accepts a comma-separated list of allowed origins (e.g. `http://localhost:5173,https://preview-url`).
- Any new frontend host/preview URL must be added to backend `CLIENT_URL` or data requests fail with "Network Error" after login.
- Production build succeeds; `index.html` and assets confirmed in root `dist`.
- Backend uses an API prefix that must match the frontend's expected path structure.

## Open questions & assumptions

- Exact backend API prefix/route structure not fully documented — assumed to match frontend expectations since build passed.
- `CLIENT_URL` on Render may not yet include the Bolt preview origin; needs manual update if data doesn't load.
- No `.bolt/prompt` authoritative instructions exist yet — global constraints may emerge later.