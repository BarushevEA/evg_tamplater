import {AppWindow} from "./browserVariables";
import {getStrongCrypto} from "../utils/idGenerator";

export const isIframe = AppWindow.top !== AppWindow;
export const APP_RANDOM_STR = `${getStrongCrypto()}`;
export const clsSeparator = ":";
export const ifDoubleInitVar = "_______$$bool";

// emptyArr удалён 2026-12-17 (таск rootutils-minor-fixes, эпик
// render-core-hardening): единственный потребитель — detectForCycle в
// rootUtils.ts — заменён на локальный массив.
export let txtValBuffer: HTMLElement[] = [];
export const txtValBufferLength = 10000;
export const MAX_Z_INDEX = 2147483647;

// Dev-диагностика (неизвестные qsi-* атрибуты). webpack 5 подставляет
// process.env.NODE_ENV через DefinePlugin по --mode сборки; в production
// проверка становится мёртвым кодом и вырезается терсером.
export const isDevMode = process.env.NODE_ENV !== "production";

