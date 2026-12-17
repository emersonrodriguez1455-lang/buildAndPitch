import { FULL_REMOTE_URL, FULL_URL, LITE_URL, type Tier } from "./tier";
import { infoFor } from "../catalog";

const MEAN = [0.485, 0.456, 0.406];
const STD = [0.229, 0.224, 0.225];
const CACHE = "agroalerta-models-v1";

export type LocalAlt = { label: string; pct: number };

export type LocalHit = {
  className: string;
  label: string;
  light: "ok" | "watch" | "act" | "wait";
  today: string[];
  days: number;
  clear: boolean;
  top: LocalAlt[];
};

let session: { run: (feeds: Record<string, unknown>) => Promise<{ logits?: { data: Float32Array } } | unknown> } | null = null;
let sessionTier: Tier | null = null;

function isNative(): boolean {
  return typeof window !== "undefined" && Boolean((window as Window & { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.());
}

export async function cachedModel(tier: Tier): Promise<boolean> {
  if (tier === "lite") return true; // incluido en la app
  if (typeof caches === "undefined") return false;
  const cache = await caches.open(CACHE);
  const hit = await cache.match(tier === "full" ? FULL_URL : LITE_URL);
  return Boolean(hit);
}

export async function liteFileExists(): Promise<boolean> {
  return true; // el modelo liviano viene dentro de la app
}

export async function downloadModel(tier: Tier, onProgress: (ratio: number) => void): Promise<void> {
  const url = tier === "full" ? FULL_URL : LITE_URL;
  const cache = await caches.open(CACHE);
  if (await cache.match(url)) {
    onProgress(1);
    return;
  }
  const source = tier === "full" && isNative() ? FULL_REMOTE_URL : url;
  const response = await fetch(source);
  if (!response.ok || !response.body) throw new Error("No se pudo bajar el modelo.");
  const total = Number(response.headers.get("content-length") || 0);
  const reader = response.body.getReader();
  const parts: Uint8Array[] = [];
  let got = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      parts.push(value);
      got += value.byteLength;
      if (total) onProgress(got / total);
    }
  }
  const blob = new Blob(parts as BlobPart[], { type: "application/octet-stream" });
  if (blob.size < 100000) throw new Error("El archivo del modelo no está.");
  await cache.put(url, new Response(blob, { headers: { "content-type": "application/octet-stream", "content-length": String(blob.size) } }));
  onProgress(1);
  session = null;
}

async function bufferFor(tier: Tier): Promise<ArrayBuffer> {
  const url = tier === "full" ? FULL_URL : LITE_URL;
  const cache = typeof caches === "undefined" ? null : await caches.open(CACHE);
  const hit = cache ? await cache.match(url) : undefined;
  if (hit) return hit.arrayBuffer();
  if (tier === "full") throw new Error("Falta el modelo mejorado en este teléfono.");
  const local = await fetch(LITE_URL); // incluido: viene en la app (APK) o en la caché del sitio
  if (!local.ok) throw new Error("Falta el modelo en este teléfono.");
  return local.arrayBuffer();
}

export async function removeModel(tier: Tier): Promise<void> {
  if (tier === "lite" || typeof caches === "undefined") return;
  const cache = await caches.open(CACHE);
  await cache.delete(FULL_URL);
  if (sessionTier === "full") session = null;
}

export async function ensureSession(tier: Tier): Promise<void> {
  if (session && sessionTier === tier) return;
  const ort = await import("onnxruntime-web");
  ort.env.wasm.wasmPaths = "/ort/";
  ort.env.wasm.numThreads = 1;
  const data = await bufferFor(tier);
  const providers: string[] = [];
  if ("gpu" in navigator) providers.push("webgpu");
  providers.push("wasm");
  try {
    session = await ort.InferenceSession.create(data, { executionProviders: providers });
  } catch {
    session = await ort.InferenceSession.create(data, { executionProviders: ["wasm"] });
  }
  sessionTier = tier;
}

function toTensor(bitmap: ImageBitmap): Float32Array {
  const canvas = document.createElement("canvas");
  canvas.width = 224;
  canvas.height = 224;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Sin lienzo.");
  const scale = Math.max(224 / bitmap.width, 224 / bitmap.height);
  const w = bitmap.width * scale;
  const h = bitmap.height * scale;
  ctx.drawImage(bitmap, (224 - w) / 2, (224 - h) / 2, w, h);
  const pixels = ctx.getImageData(0, 0, 224, 224).data;
  const out = new Float32Array(3 * 224 * 224);
  const plane = 224 * 224;
  for (let i = 0; i < plane; i += 1) {
    for (let c = 0; c < 3; c += 1) out[c * plane + i] = (pixels[i * 4 + c] / 255 - MEAN[c]) / STD[c];
  }
  return out;
}

export async function classifyLeaf(blob: Blob, tier: Tier): Promise<LocalHit> {
  await ensureSession(tier);
  const ort = await import("onnxruntime-web");
  const bitmap = await createImageBitmap(blob);
  const data = toTensor(bitmap);
  bitmap.close();
  const input = new ort.Tensor("float32", data, [1, 3, 224, 224]);
  const output = await (session as { run: (feeds: Record<string, unknown>) => Promise<Record<string, { data: Float32Array }>> }).run({ input });
  const logits = output.logits?.data ?? Object.values(output)[0].data;
  let max = -Infinity;
  let idx = 0;
  for (let i = 0; i < logits.length; i += 1) {
    if (logits[i] > max) {
      max = logits[i];
      idx = i;
    }
  }
  let sum = 0;
  const exp: number[] = [];
  for (let i = 0; i < logits.length; i += 1) {
    const e = Math.exp(logits[i] - max);
    exp.push(e);
    sum += e;
  }
  const names = ["Berry Blotch", "Cercospora Brown Eye Spot", "Healthy", "Leaf Miner", "Phoma", "Red Spider Mite", "Rust"];
  const ranked = names
    .map((name, i) => ({ name, pct: Math.round((exp[i] / sum) * 100) }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 3)
    .map((row) => ({ label: infoFor(row.name).label, pct: row.pct }));
  const prob = exp[idx] / sum;
  const info = infoFor(names[idx] ?? null);
  return { className: names[idx], label: info.label, light: info.light, today: info.today, days: info.days, clear: prob >= 0.45, top: ranked };
}
