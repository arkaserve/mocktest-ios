import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// MockTest iOS app — the only build config (this project is the app; the website is arkaserve/mocktest-user).
// - No PWA / service worker.
// - index.html is stripped of website-only SEO / Open Graph / PWA / structured-data markup at build time.
// - Output goes to dist/, which `npx cap sync ios` copies into the iOS app.
// - Settings come from .env.<mode>: VITE_ACCESS_API_URL (Node users server — sign-in, data and, through it,
//   the question/test API) and VITE_PAYMENTS_API_URL (payments server). The app calls nothing else.

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'native-html-strip',
      transformIndexHtml(html) {
        return html
          // Remove HTML comments (e.g. "<!-- Crawlable H1 -->")
          .replace(/<!--[\s\S]*?-->/g, ' ')
          // Remove PWA manifest link
          .replace(/<link\s[^>]*rel=["']manifest["'][^>]*>/gi, '')
          // Remove service-worker registration script
          .replace(/<script[^>]*registerSW[^>]*>[\s\S]*?<\/script>/gi, '')
          .replace(/<script[^>]*id=["']vite-plugin-pwa[^>]*>[\s\S]*?<\/script>/gi, '')
          // Remove SEO meta tags (description, keywords, robots, geo, twitter:*, apple-mobile-web-app-*)
          .replace(/<meta\s[^>]*name=["'](description|keywords|author|robots|language|geo\.[^"']*|mobile-web-app-capable|apple-mobile-web-app[^"']*|twitter:[^"']*)["'][^>]*>/gi, '')
          // Remove Open Graph (property="og:*")
          .replace(/<meta\s[^>]*property=["']og:[^"']*["'][^>]*>/gi, '')
          // Remove canonical, apple-touch-startup-image links
          .replace(/<link\s[^>]*rel=["'](canonical|apple-touch-startup-image)["'][^>]*>/gi, '')
          // Remove JSON-LD structured data
          .replace(/<script\s[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi, '')
          // Remove the hidden crawlable H1
          .replace(/<h1\s[^>]*>[\s\S]*?<\/h1>/gi, '')
          // Clean up the title
          .replace(/<title>[^<]*<\/title>/i, '<title>MockTest</title>')
          // Dark status-bar theme for the app
          .replace(/content="#FF653F"/i, 'content="#0f172a"')
      },
    },
  ],

  server: {
    port: 3004,
    host: '0.0.0.0',
  },

  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('katex'))       return 'katex'
          if (id.includes('recharts'))    return 'charts'
        },
      },
    },
  },
})
