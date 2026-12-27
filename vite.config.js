import { defineConfig } from "vite";
import { readdirSync } from "node:fs";
import { resolve, relative, extname, sep } from "node:path";

const root = process.cwd();

function collectHtml(directory = root, found = []) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === "dist" || entry.name === ".vercel") continue;
    const absolute = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      collectHtml(absolute, found);
    } else if (entry.isFile() && extname(entry.name).toLowerCase() === ".html") {
      const key = relative(root, absolute).split(sep).join("/").replace(/\.html$/i, "");
      found.push([key, absolute]);
    }
  }
  return found;
}

const htmlInputs = Object.fromEntries(collectHtml());

export default defineConfig({
  appType: "mpa",
  // React components use the modern automatic JSX runtime; without this,
  // Vite emits classic JSX calls that require a React global in every file.
  esbuild: {
    jsx: "automatic"
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: htmlInputs
    }
  }
});
