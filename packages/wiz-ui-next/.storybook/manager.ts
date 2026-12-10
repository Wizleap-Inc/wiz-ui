import { addons } from "storybook/manager-api";

import wizTheme from "./wizTheme";

// storycap の CLI は manager にこの印があると managed mode（withScreenshot の設定を使う撮影）になる。
// storycap 5 の addon は Storybook 8 までの @storybook/manager-api に依存して読み込めないので、印だけここで立てる
(
  window as Window & { __STORYCAP_MANAGED_MODE_REGISTERED__?: boolean }
).__STORYCAP_MANAGED_MODE_REGISTERED__ = true;

addons.setConfig({
  theme: wizTheme,
});
