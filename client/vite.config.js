import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages serves a project site from /<repo>/, so the workflow passes the
// repository name in PAGES_REPO when it builds. Local dev keeps the root path.
// (A bare name avoids Git Bash turning a value like /repo/ into a Windows path.)
export default defineConfig({
  base: process.env.PAGES_REPO ? `/${process.env.PAGES_REPO}/` : "/",
  plugins: [react()],
  server: { host: "127.0.0.1", port: 5173 },
});
