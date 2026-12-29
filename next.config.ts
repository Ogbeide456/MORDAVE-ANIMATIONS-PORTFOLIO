import type { NextConfig } from "next"; // Import Next.js configuration type definition

const nextConfig: NextConfig = { // Define Next.js build and runtime configuration
  /* config options here */ // Placeholder note from Next.js template
  cacheComponents: true, // Enable Next.js Cache Components feature
  partialPrefetching: true, // Enable partial prefetching for faster route transitions
  turbopack: { // Configure Turbopack bundler options
    rules: { // Custom loader rules
      "*.css": { // Match all CSS files
        loaders: ["@tailwindcss/turbopack"], // Process Tailwind CSS v4 with Turbopack loader
        as: "*.css", // Emit processed output as CSS
      }, // End *.css rule
    }, // End rules
  }, // End turbopack config
}; // End nextConfig

export default nextConfig; // Export configuration for Next.js CLI
