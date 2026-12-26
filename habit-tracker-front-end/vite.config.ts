import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
  ],
  // Serve from root for Cloudflare Workers static assets / custom domain hosting
  base: "/",
  server: {
    proxy: {
      "/api": {
        // Must match PORT in habit-tracker-back-end/.env
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
})
