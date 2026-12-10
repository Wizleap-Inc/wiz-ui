import path from "path";
import { fileURLToPath } from "url";

import { vanillaExtractPlugin } from "@vanilla-extract/vite-plugin";
import { mergeConfig } from "vite";

import type { StorybookConfig } from "@storybook/react-vite";
import type { Plugin, PluginOption } from "vite";

const WORKSPACE_DIST = /\/packages\/[^/]+\/dist\//;

// Storybook の react-docgen は node_modules 以外の JS をすべて解析する。vite 8 (oxc) で minify した
// workspace パッケージ (constants / styles / utils) の dist は、引数に外側の変数と同じ名前を使い回していて、
// react-docgen がその名前を自分自身への参照として辿り続け、ビルドが Maximum call stack size exceeded で落ちる。
// dist にはコンポーネントが無いので、そこだけ解析を飛ばす
const skipDocgenForWorkspaceDist = async (
  plugins: PluginOption[] = []
): Promise<PluginOption[]> =>
  (await Promise.all(plugins.flat(Infinity as 1))).map((plugin) => {
    const p = plugin as Plugin | null | false;
    if (!p || p.name !== "storybook:react-docgen-plugin") return plugin;
    const transform = p.transform as (...args: unknown[]) => unknown;
    return {
      ...p,
      transform(this: unknown, code: string, id: string, ...rest: unknown[]) {
        return WORKSPACE_DIST.test(id)
          ? null
          : transform.call(this, code, id, ...rest);
      },
    } as Plugin;
  });

const config: StorybookConfig = {
  stories: ["../src/**/*.@(mdx|stories.@(js|jsx|ts|tsx))"],
  addons: [
    "@storybook/addon-links",
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@chromatic-com/storybook",
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  viteFinal: async (config) => {
    const storybookDir = path.dirname(fileURLToPath(import.meta.url));
    const plugins = await skipDocgenForWorkspaceDist(config.plugins);
    return mergeConfig(
      { ...config, plugins },
      {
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
      }
    );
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

  typescript: {
    reactDocgen: "react-docgen-typescript",
  },
};

export default config;
