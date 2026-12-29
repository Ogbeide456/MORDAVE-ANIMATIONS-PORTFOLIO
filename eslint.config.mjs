import { defineConfig, globalIgnores } from "eslint/config"; // Import ESLint flat config helpers
import nextVitals from "eslint-config-next/core-web-vitals"; // Import Next.js Core Web Vitals rules
import nextTs from "eslint-config-next/typescript"; // Import Next.js TypeScript lint rules

const eslintConfig = defineConfig([ // Build the combined ESLint configuration array
  ...nextVitals, // Apply Next.js and React best-practice rules
  ...nextTs, // Apply TypeScript lint rules
  // Override default ignores of eslint-config-next.
  globalIgnores([ // Ignore generated build outputs and type declarations
    // Default ignores of eslint-config-next:
    ".next/**", // Ignore Next.js build cache/output
    "out/**", // Ignore static export output
    "build/**", // Ignore compiled build folder
    "next-env.d.ts", // Ignore Next.js auto-generated env types
  ]), // End globalIgnores
]); // End defineConfig

export default eslintConfig; // Export ESLint flat config
