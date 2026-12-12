import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ command, isPreview }) => {
  const base = command === 'build' || isPreview ? '/abyssal-arsenal/' : '/'

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        scope: base,
        manifest: {
          name: 'ABYSSAL ARSENAL',
          short_name: 'Abyssal',
          lang: 'ja',
          start_url: base,
          scope: base,
          theme_color: '#08090C',
          background_color: '#08090C',
          display: 'standalone',
        },
      }),
    ],
  }
})
