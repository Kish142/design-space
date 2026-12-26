import { fileURLToPath } from "node:url";
import { defineConfig, type Connect, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** Serves every /test-site/... route from its own HTML page, so it never loads the design workspace. */
function testSiteRoutes(): Plugin {
  const rewrite: Connect.NextHandleFunction = (req, _res, next) => {
    const [path, query] = (req.url ?? "").split("?");
    const isRoute = path === "/test-site" || path.startsWith("/test-site/");
    // The Taleo-style pages have addresses that end in .ftl, as the real ones do.
    if (isRoute && (!path.includes(".") || path.endsWith(".ftl"))) {
      req.url = `/test-site/index.html${query ? `?${query}` : ""}`;
    }
    next();
  };
  return {
    name: "test-site-routes",
    configureServer: (server) => void server.middlewares.use(rewrite),
    configurePreviewServer: (server) => void server.middlewares.use(rewrite),
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), testSiteRoutes()],
  build: {
    rollupOptions: {
      input: {
        main: fromRoot("./index.html"),
        testSite: fromRoot("./test-site/index.html"),
      },
    },
  },
  server: {
    port: 5180,
    strictPort: true,
  },
  preview: {
    port: 5181,
    strictPort: true,
  },
});
