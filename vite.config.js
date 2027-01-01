import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import content from "./src/content/vite-plugin-content.js";

export default defineConfig({
  plugins: [react(), content()],
});
