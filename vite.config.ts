import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      manifest: {
        name: 'ABYSSAL ARSENAL',
        short_name: 'Abyssal',
        lang: 'ja',
        theme_color: '#08090C',
        background_color: '#08090C',
        display: 'standalone',
      },
    }),
  ],
})
