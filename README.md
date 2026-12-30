# nicobar

Run `npm ci` and `npm run dev -- --port 5187`. Build with `npm run build` and serve dist as static files. No server credentials are needed.

## Adding apps

Create a React component and register its unique id, label, icon, color and view in src/apps.ts. The shell handles the dock, positioning and window controls. Views can accept an open callback to launch another app. Minimizing keeps the component mounted. Closing unmounts it.

Edit links and projects in src/profile.ts. The terminal includes a puzzle discoverable via ls -a. Activity loads public daily counts from github-contributions-api.jogruber.de and falls back to a GitHub link.

## Checks

Run npm run lint. With Vite running on port 5187, run npx playwright install chromium then node scripts/check.mjs. The live activity check requires network access.

## Desktop features

Press Command-K or Ctrl-K to search. Settings in the menu bar stores appearance preferences in this browser. The profile, skills, education and project descriptions live in src/profile.ts. Run projects redline, projects fuda, projects kotoba or projects atlas in Terminal. Contact and the guestbook command link to the public GitHub discussion.

Run help for the game commands or arcade for the menu. Launch snake, dino (also dyno), tictactoe, lights, pairs or relay directly. Use arrows for Snake, Space or tap to jump in Dino dash, and P to pause either game.

Contact previews up to three recent public replies from the guestbook at Vite startup or build time using the signed-in GitHub CLI. Only author names and short text excerpts are included. Without CLI access, Contact shows the discussion link alone. No credentials are sent to browsers.
