// @ts-check

import mdx from "@astrojs/mdx"
import sitemap from "@astrojs/sitemap"
import { defineConfig, fontProviders } from "astro/config"

import react from "@astrojs/react"
import vercel from "@astrojs/vercel"

try {
  process.loadEnvFile()
} catch {}

// https://astro.build/config
export default defineConfig({
  site: "https://blog.greenimpactinnovators.works",
  output: "server",
  integrations: [mdx(), sitemap(), react()],
  vite: { ssr: { noExternal: ["@gii/core"] } },

  // Font files come from the @fontsource-variable packages, so builds need no font CDN
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Inter",
      cssVariable: "--font-inter",
      fallbacks: ["sans-serif"],
      options: {
        variants: [
          {
            src: [
              "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
            ],
            weight: "100 900",
            style: "normal",
          },
          {
            src: [
              "@fontsource-variable/inter/files/inter-latin-wght-italic.woff2",
            ],
            weight: "100 900",
            style: "italic",
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: "Playfair Display",
      cssVariable: "--font-playfair",
      fallbacks: ["serif"],
      options: {
        variants: [
          {
            src: [
              "@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2",
            ],
            weight: "400 900",
            style: "normal",
          },
        ],
      },
    },
  ],

  adapter: vercel({
    webAnalytics: {
      enabled: true,
    },
  }),
})
