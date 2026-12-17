// Build estático para el APK: la raíz "/" es la app (no la landing) y el modelo grande no va dentro.
import { execSync } from "node:child_process";
import { existsSync, readdirSync, renameSync, writeFileSync, rmSync, unlinkSync } from "node:fs";

const page = "app/page.tsx";
const bak = "app/page.landing.tsx.bak";
const og = "app/opengraph-image.tsx";
const ogBak = "app/opengraph-image.tsx.bak";
renameSync(page, bak);
if (existsSync(og)) renameSync(og, ogBak);
writeFileSync(page, `import AppSectionLayout from "./app/layout";
import AppPage from "./app/page";

export default function Page() {
  return (
    <AppSectionLayout>
      <AppPage />
    </AppSectionLayout>
  );
}
`);
try {
  rmSync("out", { recursive: true, force: true });
  // next/font a veces falla al bajar Google Fonts en paralelo (TypeError reading '1'): reintento.
  for (let attempt = 1; ; attempt += 1) {
    try {
      execSync("next build", { stdio: "inherit", env: { ...process.env, AGRO_APK: "1" } });
      break;
    } catch (err) {
      if (attempt >= 4) throw err;
      console.warn("next build falló, reintento " + (attempt + 1) + "/4");
    }
  }
} finally {
  unlinkSync(page);
  renameSync(bak, page);
  if (existsSync(ogBak)) renameSync(ogBak, og);
}
// El modelo mejorado (≈50 MB) se baja opcional desde Ajustes; no va dentro del APK.
rmSync("out/models/convnext-small-int8.onnx", { force: true });
// Copia del wasm que webpack emite y no se usa (ort carga desde /ort/). Las fuentes de media se quedan.
for (const f of readdirSync("out/_next/static/media")) if (f.endsWith(".wasm")) rmSync("out/_next/static/media/" + f, { force: true });
// onnxruntime-web usa la variante jsep (WebGPU + wasm); la variante simple no se carga.
rmSync("out/ort/ort-wasm-simd-threaded.wasm", { force: true });
rmSync("out/ort/ort-wasm-simd-threaded.mjs", { force: true });
console.log("APK web listo en out/");
