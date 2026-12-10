import path from "path";
import { fileURLToPath } from "url";

import { vanillaExtractPlugin } from "@vanilla-extract/vite-plugin";
import { mergeConfig } from "vite";

import type { StorybookConfig } from "@storybook/vue3-vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.@(mdx|stories.@(js|jsx|ts|tsx))"],

  addons: [
    "@storybook/addon-links",
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@chromatic-com/storybook",
  ],

  framework: {
    name: "@storybook/vue3-vite",
    options: {},
  },

  viteFinal: async (config) => {
    const storybookDir = path.dirname(fileURLToPath(import.meta.url));
    return mergeConfig(config, {
      plugins: [vanillaExtractPlugin()],
      alias: {
        "@": path.resolve(storybookDir, "../src"),
      },
      resolve: {
        alias: {
          // storycap 5 のデコレーターは Storybook 8 までの @storybook/preview-api を import する。
          // Storybook 10 では同じ API が storybook/preview-api にあるので、そちらに向ける
          "@storybook/preview-api": "storybook/preview-api",
        },
      },
      base: "./",
    });
  },

  staticDirs: [
    {
      from: "./assets",
      to: "/public",
    },
  ],

  docs: {
    defaultName: "Docs",
  },
};

export default config;
