export type Tier = "full" | "lite";

export const FULL_URL = "/models/convnext-small-int8.onnx";
export const LITE_URL = "/models/mobilenetv3-large-w8.onnx";
/** Archivo estático (sin cómputo) para la mejora opcional desde Ajustes. Lo usa el APK, que no trae el modelo grande. */
export const FULL_REMOTE_URL = "https://agroalerta-emersonrodriguez1455-4551.vercel.app/models/convnext-small-int8.onnx";
export const FULL_BYTES = 50223438;
export const LITE_BYTES = 4400384;

export function mbLabel(bytes: number): string {
  return `${Math.max(1, Math.round(bytes / 1_000_000))} MB`;
}

export function tierFromSignals(input: {
  mem?: number;
  cores: number;
  webgpu: boolean;
  ms: number;
}): Tier {
  const { mem, cores, webgpu, ms } = input;
  if (mem !== undefined && mem >= 8) return "full";
  if (mem !== undefined && mem <= 2) return "lite";
  const quick = ms < 45 && (cores >= 6 || webgpu);
  if (mem === 4 && quick) return "full";
  if (mem === undefined && quick) return "full";
  return ms < 28 && cores >= 8 ? "full" : "lite";
}

export async function tinyBench(): Promise<number> {
  const n = 180;
  const data = new Float32Array(n * n);
  for (let i = 0; i < data.length; i += 1) data[i] = (i % 97) * 0.01;
  const start = performance.now();
  let acc = 0;
  for (let round = 0; round < 6; round += 1) {
    for (let i = 0; i < data.length; i += 1) acc += Math.sqrt(data[i] + round);
  }
  if (acc === Number.NEGATIVE_INFINITY) return 999;
  return performance.now() - start;
}

export async function suggestTier(): Promise<Tier> {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const ms = await tinyBench();
  return tierFromSignals({
    mem: nav.deviceMemory,
    cores: navigator.hardwareConcurrency || 2,
    webgpu: "gpu" in navigator,
    ms,
  });
}

/** El modelo liviano viene incluido (web y APK): siempre se puede revisar sin señal. */
export function effectiveTier(input: { tier: Tier; fullCached: boolean }): Tier {
  return input.tier === "full" && input.fullCached ? "full" : "lite";
}
