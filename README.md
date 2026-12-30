# nicobar

Run `npm ci` and `npm run dev -- --port 5187`. Build with `npm run build` and serve dist as static files. No server credentials are needed.

## Adding apps

Create a React component and register its unique id, label, icon, color and view in src/apps.ts. The shell handles the dock, positioning and window controls. Views can accept an open callback to launch another app. Minimizing keeps the component mounted. Closing unmounts it.

Edit links and projects in src/profile.ts. The terminal includes a puzzle discoverable via ls -a. Activity loads public daily counts from github-contributions-api.jogruber.de and falls back to a GitHub link.

## Checks

Run npm run lint. With Vite running on port 5187, run npx playwright install chromium then node scripts/check.mjs. The live activity check requires network access.
