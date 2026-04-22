import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  
  // Configuration for the production preview server (npm run start)
  preview: {
    // Explicitly allow the deployed hostnames
    allowedHosts: ['driving-course.onrender.com', 'localhost'], 
    // The port is set via the start script in package.json ($PORT)
  },

  // Ensure the development server also binds to 0.0.0.0 
  // if you were to use `npm run dev` in a container, though 
  // `localhost` is still the default for local browsing.
  server: {
    host: '0.0.0.0'
  }
})