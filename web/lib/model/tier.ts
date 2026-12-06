export type Tier = "full" | "lite";

export const FULL_URL = "/models/convnext-small-int8.onnx";
export const LITE_URL = "/models/convnext-atto-int8.onnx";
export const FULL_BYTES = 50223438;
export const LITE_BYTES = 5 * 1024 * 1024;

export function mbLabel(bytes: number): string {
  return `${Math.max(1, Math.round(bytes / (1024 * 1024)))} MB`;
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

export type Runner = "full" | "lite" | "queue";

/**
 * Qué hacer con la foto según el teléfono:
 * - "full"/"lite": diagnosticar en el teléfono con ese modelo (ya bajado).
 * - "queue": guardar la foto y mandarla al servidor cuando haya señal (2ª opinión).
 * Un teléfono "lite" sin modelo liviano publicado NO cae al completo (50 MB, se puede trabar):
 * va a la cola. El completo solo se usa si el teléfono ya lo tiene bajado y se lo eligió.
 */
export function chooseRunner(input: {
  tier: Tier;
  liteAvailable: boolean;
  fullCached: boolean;
  liteCached: boolean;
}): Runner {
  const { tier, liteAvailable, fullCached, liteCached } = input;
  if (tier === "full") return fullCached ? "full" : "queue";
  if (liteAvailable && liteCached) return "lite";
  return "queue";
}
