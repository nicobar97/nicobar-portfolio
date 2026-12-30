# nicobar

Run `npm ci` and `npm run dev -- --port 5187`. Vite serves the same /api/github handler as Vercel. Static-only hosts can display the build snapshot when available.

## Source layout

- `src/desktop` owns the app registry, window lifecycle, layout, wallpaper and preferences.
- `src/features` groups activity, files, profile and terminal views with their hooks and pure logic. Arcade code lives under terminal.
- `src/content` stores portfolio data. Shared components, translations and URL helpers live in `src/shared`.
- `src/styles` keeps the stylesheet import order explicit to preserve the cascade.

## Adding apps

Create a React component and register its unique id, label, icon, color and view in `src/desktop/apps.ts`. The shell handles the dock, positioning and window controls. Views can accept an open callback to launch another app. Minimizing keeps the component mounted. Closing unmounts it.

Edit links and projects in `src/content/profile.ts`. The terminal includes a puzzle discoverable via ls -a. Activity fetches /api/github. Vercel caches successes for one hour, allows five minutes of background revalidation and requests stale responses on errors for seven days. The browser also saves the last successful response.

The function reads GitHub public contribution pages and public repository languages without credentials. A server-only GITHUB_TOKEN optionally enables GitHub GraphQL. Vite uses the local GitHub CLI when available to generate a build fallback with aggregate counts. The runtime handler reads GitHub’s monthly public activity summaries for active months in the rolling calendar. Restricted contributions remain in daily totals but are excluded from the personal category counts. Visible tabs refresh hourly and recheck when restored. Browser and build fallbacks expire after seven days. No scheduled refresh or manually edited data files are needed.

For a production build with the snapshot, sign in with gh locally and run `npx vercel pull --yes --environment=production` followed by `npx vercel build --prod`. When publishing is authorized, deploy with `npx vercel deploy --prebuilt --prod`. The current Vercel project is nicobar-portfolio. Vercel automatically deploys the main branch of [nicobar97/nicobar-portfolio](https://github.com/nicobar97/nicobar-portfolio). Remote builds without GitHub credentials may lack guestbook previews.

## Checks

Run `npm run build`, `npm run lint` and `node --test scripts/models.test.mjs` with Node 24+.

For visual regression checks, install Chromium and WebKit with `npx playwright install chromium webkit`. With Vite on port 5187, run `node scripts/visual.mjs /tmp/nicobar-baseline capture` before editing, then `node scripts/visual.mjs /tmp/nicobar-baseline compare` after editing on the same machine.

With Vite running on port 5187, run npx playwright install chromium then node scripts/check.mjs. The browser suite mocks /api/github, including outages. Run node scripts/github.mjs with Node 24+ for live token-free integration checks.

## Desktop features

Press Command-K or Ctrl-K to search. Settings in the menu bar stores appearance preferences in this browser. The profile and project descriptions live in `src/content/profile.ts`. Run projects redline, projects fuda, projects kotoba or projects atlas in Terminal. Contact and the guestbook command link to the public GitHub discussion.

Run help for the game commands or arcade for the menu. Launch snake, dyno, tictactoe, lights, pairs or relay directly. Use arrows for Snake, Space or tap to jump in Dyno dash, and P to pause either game.

Contact previews up to three recent public replies from the guestbook at Vite startup or build time using the signed-in GitHub CLI. Only author names and short text excerpts are included. Without CLI access, Contact shows the discussion link alone. No credentials are sent to browsers.

## Desktop URLs

React Router keeps the desktop mounted while the URL follows the foreground window. Refreshing opens that destination. Other open windows and Terminal history are session state and are not encoded in links.

| Path | Destination |
| --- | --- |
| `/`, `/about`, `/contact`, `/settings` | Default desktop, About, Contact or Settings |
| `/files`, `/files/developer` | Files home or Developer folder |
| `/files/developer/inspector`, `/files/developer/toolbox` | Developer tools |
| `/projects`, `/projects/:id` | Project list or a README using the project ID from the profile |
| `/experiences`, `/experiences/:id` | Experience list or a role selected by ID |
| `/activity`, `/activity/personal`, `/activity/professional` | Combined or filtered activity |
| `/terminal`, `/terminal/arcade`, `/terminal/snake`, `/terminal/dyno`, `/terminal/tictactoe` | Shell, arcade menu or game |

Register paths in `src/shared/destination.ts`. If adding a new top-level path, include it in the SPA rewrites in `vercel.json`. Legacy hash links resolve to the equivalent clean URLs. Run `node scripts/routes.mjs` with Vite on port 5187 to test direct visits and navigation in Chromium and mobile WebKit.
