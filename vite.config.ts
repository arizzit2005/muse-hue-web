import { defineConfig } from "vite";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        home: resolve(root, "index.html"),
        services: resolve(root, "services.html"),
        stylists: resolve(root, "stylists.html"),
        lookbook: resolve(root, "lookbook.html"),
        about: resolve(root, "about.html"),
        contact: resolve(root, "contact.html"),
        book: resolve(root, "book.html")
      }
    }
  }
});