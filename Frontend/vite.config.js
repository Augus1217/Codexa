import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from "path"
export default defineConfig({
  plugins: [react()],
  preview: {
    allowedHosts: [
      "www.codexa.in",
      "codexa.in",
      "https://codexa.in",
      "https://www.codexa.in",
      "codexa-main-backend.onrender.com",
      "https://codexa-main-backend.onrender.com"
    ]
  },
  // Add this block to bypass the broken fsevents macOS binary
  server: {
    watch: {
      usePolling: true,
      interval: 100
    }
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})