import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Toda la app es privada y dinámica (sesión + datos en vivo): sin prerender ni caché de componentes.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
