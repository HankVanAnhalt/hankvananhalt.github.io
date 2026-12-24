// https://nuxt.com/docs/api/configuration/nuxt-config
import { execSync } from 'node:child_process'
import { rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { portfolioTabs } from './app/data/portfolio'

const siteUrl = 'https://hankvananhalt.github.io'
const siteTitle = 'HÆNK. – Developer & Designer'
// Date of the last commit rather than the build time, so re-running the deploy without changes keeps the date.
// Falls back to now when git is unavailable.
const lastUpdated = (() => {
  try {
    return execSync('git log -1 --format=%cI', { encoding: 'utf8' }).trim() || new Date().toISOString()
  } catch {
    return new Date().toISOString()
  }
})()

const siteDescription = 'HÆNK is a Berlin-based developer and sound designer working across microcontroller audio, DSP, game engines, immersive media and shipped apps.'

// Shared by <NuxtImg preset="..."> and the prerender routes below, so both always produce the same IPX URL.
const imagePresets = {
  cover: { modifiers: { format: 'webp', width: 1200, quality: 82 } },
  card: { modifiers: { format: 'webp', width: 640, quality: 82 } }
}

const portfolioCovers = portfolioTabs.flatMap(tab => tab.projects.map(project => project.cover))

const { format, width, quality } = imagePresets.cover.modifiers
const portfolioImageRoutes = portfolioCovers.map(cover => `/_ipx/f_${format}&w_${width}&q_${quality}${cover}`)

// Reads each cover's real width/height so the UI can reserve layout space
// (aspect-ratio) without anyone hand-maintaining pixel dimensions in the data file.
const portfolioAspectRatios = Object.fromEntries(
  await Promise.all(
    portfolioCovers.map(async (cover) => {
      const { width, height } = await sharp(fileURLToPath(new URL(`./public${cover}`, import.meta.url))).metadata()
      return [cover, `${width} / ${height}`]
    })
  )
)

await writeFile(
  fileURLToPath(new URL('./app/data/portfolio-aspect-ratios.generated.json', import.meta.url)),
  JSON.stringify(portfolioAspectRatios, null, 2)
)

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: [
    '@nuxt/ui',
    'nuxt-svgo-loader',
    '@nuxt/image'
  ],
  css: ['~/assets/css/main.css'],
  // Inter is downloaded at build time and served from /_fonts by @nuxt/fonts (bundled with Nuxt UI).
  // Only weights listed here are generated: 200 = font-extralight, 900 = font-black.
  fonts: {
    families: [{ name: 'Inter', weights: [200, 400, 500, 600, 700, 900] }]
  },
  runtimeConfig: {
    public: {
      lastUpdated
    }
  },
  icon: {
    // Every icon ships in the client bundle (see clientBundle below), so the site never
    // contacts the public Iconify API and visitors' IPs stay away from third parties.
    fallbackToApi: false,
    // Keeps the full icon collections out of the server bundle; inlining them
    // (noto alone is ~24MB) made the Nitro build run out of memory.
    serverBundle: {
      externalizeIconsJson: true
    },
    clientBundle: {
      // Default globs skip .ts, so icons referenced only in app/data (e.g. portfolio tools)
      // would be missing from the bundle and fail to render on client-only tabs.
      scan: {
        globInclude: ['**/*.{vue,jsx,tsx,md,mdc,mdx,yml,yaml}', '**/data/**/*.ts']
      }
    }
  },
  svgoLoader: {
    defaultImport: 'component' 
  },
  vite: {
    optimizeDeps: {
      include: [
        '@vue/devtools-core',
        '@vue/devtools-kit',
      ]
    }
  },
  ssr: true, // required for Nuxt Image to do its optimization at build
  image: {
    // Sources are at most 1600px wide; a 2x variant would only upscale.
    densities: [1],
    presets: imagePresets
  },
  nitro: {
    prerender: {
      // Portfolio covers only render for the active tab at build time (UTabs),
      // so IPX won't generate variants for the rest without being told explicitly.
      routes: portfolioImageRoutes
    }
  },
  hooks: {
    // public/covers holds the full-resolution sources for <NuxtImg>. Nuxt Image copies its source dirs
    // into the deploy, so once prerendering has generated the WebP variants, drop the originals:
    // visitors only ever get the resized versions. Images that must stay reachable by URL go in public/icons.
    'nitro:init'(nitro) {
      // 'compiled' fires after prerendering and after the public dir has been copied ('prerender:done' is too early).
      nitro.hooks.hook('compiled', async () => {
        if (nitro.options.dev) return
        await rm(join(nitro.options.output.publicDir, 'covers'), { recursive: true, force: true })
      })
    }
  },
  app: {
    head: {
      title: siteTitle,
      htmlAttrs: {
        lang: 'en'
      },
      link: [
        { rel: 'icon', type: 'image/png', href: '/icons/Logo_Filled.png' }
      ],
      meta: [
        {
          name: 'google-site-verification',
          content: 'XMM0NQIpeaKxWbUDIwedsJXvhI7ndEcslEBhco_aVn0'
        },
        {
          name: 'description',
          content: siteDescription
        },
        { property: 'og:title', content: siteTitle },
        {
          property: 'og:description',
          content: siteDescription
        },
        // Crawlers (LinkedIn, Discord, ...) need absolute URLs here.
        // 1200x630, rendered by scripts/og-image.mjs.
        { property: 'og:image', content: `${siteUrl}/icons/og-image.png` },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: 'HÆNK. logo next to the text: cross-domain Developer & Designer' },
        { property: 'og:url', content: `${siteUrl}/` },
        { property: 'og:type', content: 'website' },
        // Large preview banner instead of a small square thumbnail.
        { name: 'twitter:card', content: 'summary_large_image' }
      ]
    }
  }
})