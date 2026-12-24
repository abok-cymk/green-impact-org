import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"

// Preload only the body font; it is on every first screen.
const preloadFonts = (): Plugin => ({
  name: "preload-fonts",
  transformIndexHtml: {
    order: "post",
    handler: (_html, ctx) =>
      Object.keys(ctx.bundle ?? {})
        .filter((file) => /inter-latin-wght-normal.*\.woff2$/.test(file))
        .map((file) => ({
          tag: "link",
          attrs: {
            rel: "preload",
            href: `/${file}`,
            as: "font",
            type: "font/woff2",
            crossorigin: "",
          },
          injectTo: "head",
        })),
  },
})

// https://vite.dev/config/
export default defineConfig({
  base: "/", // Crucial: forces absolute path resolution through the Vercel proxy
  plugins: [react(), tailwindcss(), preloadFonts()],
  resolve: {
    alias: {
      // Use import.meta.dirname instead of __dirname
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  server: {
    strictPort: true, // Prevents port collisions while vercel dev connects
  },
})
