// Configure Vite to use the official React plugin for JSX transformation.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Export the development and production build configuration.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: false }
});
