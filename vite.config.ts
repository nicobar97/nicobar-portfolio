import { respond, activity } from "./api/github.ts";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { execFileSync } from "node:child_process";

type Reply = {
  author: { login: string } | null;
  bodyText: string;
  isMinimized: boolean;
};
function latestReplies() {
  const query =
    '{repository(owner:"nicobar97",name:"personal-portfolio-hub"){discussion(number:1){comments(last:3){nodes{author{login}bodyText isMinimized}}}}}';
  try {
    const raw = execFileSync(
      "gh",
      ["api", "graphql", "--hostname", "github.com", "-f", "query=" + query],
      { encoding: "utf8", timeout: 4500, stdio: ["ignore", "pipe", "ignore"] },
    );
    const replies: Reply[] =
      JSON.parse(raw).data.repository.discussion.comments.nodes;
    return replies
      .filter(
        (item) => item.author && !item.isMinimized && item.bodyText.trim(),
      )
      .reverse()
      .map(({ author, bodyText }) => ({
        author: author!.login,
        text: bodyText.trim().slice(0, 160),
      }));
  } catch {
    // Static hosting and unauthenticated builds still link to the public thread.
    return [];
  }
}
export default defineConfig(async ({ command }) => {
  let token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (!token)
    try {
      token = execFileSync(
        "gh",
        ["auth", "token", "--hostname", "github.com"],
        { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
      ).trim();
    } catch {
      /* Serve a 503 without credentials. */
    }
  const backup =
    command === "build" && token
      ? await activity(token).catch(() => null)
      : null;
  return {
    plugins: [
      react(),
      {
        name: "local-github",
        configureServer(server: import("vite").ViteDevServer) {
          server.middlewares.use("/api/github", async (req, res) => {
            const response = await respond(
              new Request("http://localhost" + req.url, { method: req.method }),
              token,
            );
            res.statusCode = response.status;
            response.headers.forEach((value, key) => res.setHeader(key, value));
            res.end(await response.text());
          });
        },
      },
    ],
    define: {
      __ACTIVITY_BACKUP__: JSON.stringify(backup),
      __GUESTBOOK_REPLIES__: JSON.stringify(latestReplies()),
    },
  };
});
