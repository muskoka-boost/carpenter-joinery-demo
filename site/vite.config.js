import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  base: "/carpenter-joinery-demo/",
  build: {
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), "index.html")
      }
    }
  }
});
