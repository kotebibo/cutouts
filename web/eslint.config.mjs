// ESLint flat config (ESLint 9 + eslint-config-next 16): Next's core-web-vitals and TypeScript rule sets.
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // cross-page links are plain <a> on purpose: the static export is served by any host without the client fetching RSC segment files (README)
      "@next/next/no-html-link-for-pages": "off",
    },
  },
  globalIgnores([".next/**", "out/**", "node_modules/**", "scripts/vendor/**", "public/**", "next-env.d.ts"]),
]);
