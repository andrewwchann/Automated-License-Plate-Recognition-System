import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/alpr-cloud-api": {
        target: "https://lrxxawq4kk.execute-api.us-east-1.amazonaws.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/alpr-cloud-api/, ""),
      },
    },
  },
});
