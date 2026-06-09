import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  resolve: {
    tsconfigPaths: true,
  },
  ssr: {
    // js-sdk 2.15.5 ships one extensionless ESM import ("./rbac-role") that
    // Node's resolver rejects — bundle it so Vite resolves it instead.
    noExternal: ["@medusajs/js-sdk"],
  },
});
