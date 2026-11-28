import uinaf, { env, ignorePatterns } from "@uinaf/oxlint-config/vite-plus";
import { defineConfig } from "vite-plus";

const runIntegrationTests = process.env.PUTIO_SOCKJS_INTEGRATION === "1";

const coverageConfig = {
  exclude: ["src/**/*.spec.*", "src/**/*.integration.spec.*", "dist/**", "coverage/**"],
  include: ["src/**/*.ts"],
  provider: "v8",
  reporter: ["text", "lcov"],
} as const;

export default defineConfig({
  lint: {
    extends: [uinaf],
    env,
    ignorePatterns,
    rules: {
      "uinaf/no-comments": "off",
    },
    overrides: [
      {
        files: ["src/socketEventHandler.ts"],
        rules: {
          "anti-slop/require-safety-comment-for-type-assertion": "off",
          "no-console": "off",
          "typescript/no-unsafe-argument": "off",
          "typescript/no-unsafe-type-assertion": "off",
        },
      },
      {
        files: ["src/types/socketEvents.ts"],
        rules: {
          "quality/no-unsafe-dictionary-type": "off",
        },
      },
      {
        files: ["scripts/**"],
        rules: {
          "no-console": "off",
        },
      },
    ],
  },
  pack: {
    clean: true,
    dts: true,
    entry: ["src/index.ts"],
    format: ["esm", "cjs"],
    outDir: "dist",
    platform: "neutral",
    sourcemap: true,
  },
  staged: {
    "*.{js,ts,tsx,mjs,cjs,mts,cts}": "vp check --fix",
  },
  test: {
    coverage: coverageConfig,
    exclude: runIntegrationTests ? [] : ["src/**/*.integration.spec.ts"],
    include: ["src/**/*.spec.ts"],
  },
});
