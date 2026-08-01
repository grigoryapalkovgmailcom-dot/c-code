/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";
import { enableTailwind } from '@remotion/tailwind-v4';

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// кадры с полноэкранным смазом рендерятся долго, дефолтных 30 секунд мало
Config.setDelayRenderTimeoutInMilliseconds(120_000);
// Rspack включён выше, поэтому override идёт через bundler-, а не webpack-API
Config.overrideBundlerConfig(enableTailwind);
