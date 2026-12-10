import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Only used on your own computer (npm run dev).
// Requests to /api are passed on to the FastAPI backend, so the frontend can fetch "/api/cv"
// in the same way as on the server.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://127.0.0.1:8000",
    },
  },
});
