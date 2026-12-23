import { defineConfig } from "vite";

export default defineConfig({
  appType: "mpa",
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: "react.html"
    }
  }
});
