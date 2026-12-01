"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Camera, Check, Cloud, Sprout } from "lucide-react";
import { Logo } from "../brand/Logo";
import { infoFor, voiceLine, type Light } from "../../lib/catalog";
import { buildBackup, replaceWithBackup, type BackupFile } from "../../lib/backup";
import { getDb, type Farm, type Plot, type Scan } from "../../lib/db";
import { clearDemo, loadDemo } from "../../lib/demo";
import { countsByLabel, farmCards } from "../../lib/stats";
import { flushQueue } from "../../lib/sync";
import { classifyLeaf, cachedModel, downloadModel, liteFileExists } from "../../lib/model/run";
import { FULL_BYTES, LITE_BYTES, mbLabel, suggestTier, type Tier } from "../../lib/model/tier";

type Tab = "scan" | "cafe" | "history" | "more" | "settings" | "ask" | "named" | "mode" | "guide" | "place" | "result" | "model";

const LIGHT_CLASS: Record<Light, string> = {
  ok: "bg-ok",
  watch: "bg-watch",
  act: "bg-act",
  wait: "bg-watch",
};

function Photo({ blob, fill = false }: { blob?: Blob; fill?: boolean }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!blob) return;
    const next = URL.createObjectURL(blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [blob]);
  if (!url) return null;
  return <img alt="Hoja que acabás de tomar" className={fill ? "fill-photo" : "max-h-64 w-full rounded-xl object-cover"} src={url} />;
}

function NavGlyph({ name }: { name: "scan" | "cafe" | "history" }) {
  if (name === "cafe") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M12 3c2 3 5 5 5 9a5 5 0 0 1-10 0c0-4 3-6 5-9z" />
      </svg>
    );
  }
  if (name === "history") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M12 8v5l3 2" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M9 4h6l1 2h3v12H5V6h3l1-2zm3 5a4 4 0 1 0 .01 8.01A4 4 0 0 0 12 9z" />
    </svg>
  );
}

function ago(iso: string): string {
  const days = Math.round((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return "hoy";
  if (days === 1) return "ayer";
  return `hace ${days} días`;
}

export function AgroApp() {
  const [tab, setTab] = useState<Tab>("ask");
  const [ready, setReady] = useState(false);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [plots, setPlots] = useState<Plot[]>([]);
  const [scans, setScans] = useState<Scan[]>([]);
  const [voice, setVoice] = useState(true);
  const [mode, setMode] = useState<"parcela" | "fincas" | "">("");
  const [active, setActive] = useState<Scan | null>(null);
  const [plotId, setPlotId] = useState<number | null>(null);
  const [parentId, setParentId] = useState<number | null>(null);
  const [farmFilter, setFarmFilter] = useState<number | "all">("all");
  const [online, setOnline] = useState(true);
  const [note, setNote] = useState("");
  const [newName, setNewName] = useState("");
  const [tier, setTier] = useState<Tier>("full");
  const [modelReady, setModelReady] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [liteReady, setLiteReady] = useState(false);
  const [farmName, setFarmName] = useState("");
  const [farmSize, setFarmSize] = useState("Mediana");
  const [onStep, setOnStep] = useState(1);
  const [pick, setPick] = useState<"" | "si" | "no">("");
  const [hintOff, setHintOff] = useState(false);
  const [cam, setCam] = useState<"unknown" | "ok" | "no">("unknown");
  const [stepTick, setStepTick] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const api = process.env.NEXT_PUBLIC_API_URL ?? "";

  const reload = useCallback(async () => {
    const db = getDb();
    const [f, p, s, meta] = await Promise.all([
      db.farms.toArray(),
      db.plots.toArray(),
      db.scans.toArray(),
      db.meta.toArray(),
    ]);
    setFarms(f);
    setPlots(p);
    setScans(s.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    const map = Object.fromEntries(meta.map((item) => [item.key, item.value]));
    setVoice(map.voice !== "0");
    setMode((map.mode as "parcela" | "fincas") || "");
    if (map.modelTier === "lite" || map.modelTier === "full") setTier(map.modelTier);
    setModelReady(map.modelReady === "1");
    setHintOff(map.modelHint === "0");
    return map;
  }, []);

  useEffect(() => {
    let live = true;
    (async () => {
      const map = await reload();
      if (!live) return;
      if (map.onboarded !== "1") setTab("ask");
      else {
        if (map.modelTier !== "full" && map.modelTier !== "lite") {
          const suggested = await suggestTier();
          await getDb().meta.put({ key: "modelTier", value: suggested });
          setTier(suggested);
        }
        setTab("scan");
      }
      setLiteReady(await liteFileExists().catch(() => false));
      setReady(true);
      setOnline(navigator.onLine);
    })();
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      live = false;
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, [reload]);

  useEffect(() => {
    if (!ready || !online) return;
    flushQueue(api).then((n) => {
      if (n) void reload();
    });
  }, [api, online, ready, reload]);

  const cards = useMemo(
    () =>
      farmCards(
        farms.map((f) => ({ id: f.id!, name: f.name, place: f.municipality || f.department })),
        scans.map((s) => ({
          farmId: s.farmId,
          createdAt: s.createdAt,
          light: s.light,
          label: s.label,
          example: s.example,
          reminderAt: s.reminderAt,
        })),
        new Date().toISOString(),
      ),
    [farms, scans],
  );

  async function chooseMode(next: "parcela" | "fincas") {
    const db = getDb();
    await db.meta.put({ key: "mode", value: next });
    await db.meta.put({ key: "onboarded", value: "1" });
    if (next === "parcela" && (await db.farms.count()) === 0) {
      const farmId = await db.farms.add({
        name: "Mi parcela",
        department: "Guatemala",
        municipality: "",
        location: "",
        areaHa: null,
        description: "",
        createdAt: new Date().toISOString(),
      });
      await db.plots.add({
        farmId,
        name: "Mi parcela",
        variety: "",
        areaHa: null,
        altitude: null,
        notes: "",
        createdAt: new Date().toISOString(),
      });
    }
    setMode(next);
    await reload();
    const stored = await db.meta.get("modelTier");
    if (stored?.value !== "full" && stored?.value !== "lite") {
      const suggested = await suggestTier();
      await db.meta.put({ key: "modelTier", value: suggested });
      setTier(suggested);
    }
    setTab("scan");
  }

  async function startScan(follow?: number) {
    setParentId(follow ?? null);
    setNote("");
    setTab("guide");
    streamRef.current?.getTracks().forEach((track) => track.stop());
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      setCam("ok");
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch {
      setCam("no");
    }
  }

  useEffect(() => {
    if (!reviewing) return;
    setStepTick(0);
    const a = window.setTimeout(() => setStepTick(1), 450);
    const b = window.setTimeout(() => setStepTick(2), 900);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [reviewing]);

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    const db = getDb();
    let chosen = plotId;
    const allPlots = await db.plots.toArray();
    if (!chosen) {
      if (mode === "fincas" && allPlots.length !== 1) {
        setPlotId(null);
        const blob = file.slice(0, file.size, file.type);
        sessionStorage.setItem("pending-photo", "1");
        (window as Window & { __photo?: Blob }).__photo = blob;
        setTab("place");
        return;
      }
      chosen = allPlots[0]?.id ?? null;
    }
    if (!chosen) {
      setTab("place");
      (window as Window & { __photo?: Blob }).__photo = file.slice(0, file.size, file.type);
      return;
    }
    await saveScan(chosen, file);
  }

  async function saveScan(chosenPlot: number, file: Blob) {
    const db = getDb();
    const plot = await db.plots.get(chosenPlot);
    if (!plot) return;
    const id = await db.scans.add({
      farmId: plot.farmId,
      plotId: chosenPlot,
      blob: file,
      status: "pendiente",
      className: null,
      label: "En espera",
      light: "wait",
      confidence: null,
      today: ["La foto quedó en tu teléfono.", "Cuando vuelva la señal, pedimos una segunda opinión.", "No eches nada solo por esta espera."],
      days: 0,
      createdAt: new Date().toISOString(),
      reminderAt: null,
      example: false,
      parentId,
      note,
    });
    const saved = await db.scans.get(id);
    setActive(saved ?? null);
    setTab("result");
    setReviewing(true);
    const startedAt = Date.now();
    try {
      if (await cachedModel(tier)) {
        const hit = await classifyLeaf(file, tier);
        const when = new Date();
        when.setDate(when.getDate() + hit.days);
        await db.scans.update(id, {
          status: "listo",
          className: hit.className,
          label: hit.label,
          light: hit.light,
          today: hit.clear ? hit.today : ["Hay duda. Sacá otra foto con más luz.", ...hit.today.slice(0, 2)],
          days: hit.days,
          reminderAt: when.toISOString(),
          alts: hit.top,
        });
      }
    } catch {
      // Teléfono sin memoria o modelo roto: la foto sigue en espera.
    }
    if (navigator.onLine && api) {
      try {
        const body = new FormData();
        body.append("image", file, "hoja.jpg");
        const response = await fetch(`${api.replace(/\/$/, "")}/api/diagnose`, { method: "POST", body });
        if (response.ok) {
          const data = (await response.json()) as { predicted_class?: string };
          const server = infoFor(data.predicted_class ?? null);
          const current = await db.scans.get(id);
          if (current?.status === "pendiente" && server.light !== "wait") {
            const when = new Date();
            when.setDate(when.getDate() + server.days);
            await db.scans.update(id, {
              status: "listo",
              className: data.predicted_class ?? null,
              label: server.label,
              light: server.light,
              today: server.today,
              days: server.days,
              reminderAt: when.toISOString(),
              secondLabel: server.label,
            });
          } else if (server.light !== "wait") {
            await db.scans.update(id, { secondLabel: server.label });
          }
        }
      } catch {
        // Sin servidor: queda la revisión del teléfono o la cola.
      }
    }
    await reload();
    const again = await db.scans.get(id);
    if (again) setActive(again);
    const waited = Date.now() - startedAt;
    if (waited < 1100) await new Promise((resolve) => setTimeout(resolve, 1100 - waited));
    setReviewing(false);
  }

  function speak(scan: Scan) {
    if (!voice || !window.speechSynthesis) return;
    const utter = new SpeechSynthesisUtterance(voiceLine(scan.label, scan.today));
    utter.lang = "es-GT";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  }

  async function addPlace(name: string) {
    const db = getDb();
    const farmId = await db.farms.add({
      name,
      department: "Por anotar",
      municipality: "",
      location: "",
      areaHa: null,
      description: "",
      createdAt: new Date().toISOString(),
    });
    const id = await db.plots.add({
      farmId,
      name,
      variety: "",
      areaHa: null,
      altitude: null,
      notes: "",
      createdAt: new Date().toISOString(),
    });
    await reload();
    const photo = (window as Window & { __photo?: Blob }).__photo;
    if (photo) {
      (window as Window & { __photo?: Blob }).__photo = undefined;
      await saveScan(id, photo);
    } else {
      setPlotId(id);
    }
  }

  async function exportFile() {
    const file = await buildBackup();
    const blob = new Blob([JSON.stringify(file)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "respaldo.agroalerta";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importFile(file: File | undefined) {
    if (!file) return;
    const text = await file.text();
    await replaceWithBackup(JSON.parse(text) as BackupFile);
    await reload();
    setTab("scan");
  }

  const latest = scans[0];
  const shownHistory = scans.filter((s) => farmFilter === "all" || s.farmId === farmFilter);
  const byLabel = countsByLabel(
    scans.map((s) => ({
      farmId: s.farmId,
      createdAt: s.createdAt,
      light: s.light,
      label: s.label,
      example: s.example,
      reminderAt: s.reminderAt,
    })),
  );

  if (!ready) {
    return <p className="p-6 text-lg">Cargando tu café…</p>;
  }

  return (
    <div id="app-root" className="lens-app mx-auto flex min-h-dvh max-w-5xl flex-col text-ink lg:grid lg:grid-cols-[220px_1fr]">
      <header className="flex items-center justify-between px-4 py-3 lg:col-start-2">
        <Logo size={32} word pill />
        <button type="button" className="btn-ghost" onClick={() => setTab("settings")}>
          Ajustes
        </button>
      </header>
      <nav className={`app-nav ${tab === "ask" || tab === "named" || tab === "guide" || tab === "result" ? "hidden" : ""}`} aria-label="Secciones">
        {(
          [
            ["scan", "Escanear"],
            ["cafe", "Mi café"],
            ["history", "Historial"],
          ] as const
        ).map(([id, label]) => (
          <button key={id} type="button" className={`nav-btn ${tab === id ? "nav-btn-on" : ""}`} onClick={() => setTab(id)}>
            <NavGlyph name={id} />
            {label}
          </button>
        ))}
      </nav>
      <main className="app-main flex-1 px-4 pt-2 lg:col-start-2">
        {tab === "ask" && (
          <section className="grid gap-4">
            <div className="progress" aria-hidden="true"><span style={{ width: "40%" }} /></div>
            <h1 className="font-display text-4xl">¿Tenés fincas o parcelas?</h1>
            <button type="button" className={pick === "si" ? "choice on" : "choice"} onClick={() => setPick("si")}>
              <span className="icon-bubble"><Sprout size={28} /></span>
              <span className="choice-copy"><strong>Sí</strong><span>Tengo dónde guardar las hojas.</span></span>
              {pick === "si" ? <span className="mark"><Check size={14} /></span> : <span className="ring" />}
            </button>
            <button type="button" className={pick === "no" ? "choice on" : "choice"} onClick={() => setPick("no")}>
              <span className="icon-bubble"><Camera size={28} /></span>
              <span className="choice-copy"><strong>No, solo quiero escanear</strong><span>Sin armar fincas ahora.</span></span>
              {pick === "no" ? <span className="mark"><Check size={14} /></span> : <span className="ring" />}
            </button>
            <button type="button" className="btn-primary" disabled={!pick} onClick={() => (pick === "si" ? setTab("named") : chooseMode("parcela"))}>Seguir</button>
            <button type="button" className="btn-ghost" onClick={() => chooseMode("parcela")}>Saltar</button>
          </section>
        )}
        {tab === "named" && (
          <section className="grid gap-4">
            <div className="progress" aria-hidden="true"><span style={{ width: "100%" }} /></div>
            <h1 className="font-display text-4xl">¿Cómo se llama?</h1>
            <input className="field" value={farmName} onChange={(e) => setFarmName(e.target.value)} placeholder="Nombre" />
            <div className="flex flex-wrap gap-2">
              {["Chica", "Mediana", "Grande"].map((size) => (
                <button key={size} type="button" className={farmSize === size ? "btn-primary" : "chip"} onClick={() => setFarmSize(size)}>{size}</button>
              ))}
            </div>
            <button type="button" className="btn-primary" disabled={!farmName.trim()} onClick={async () => {
              const db = getDb();
              const farmId = await db.farms.add({
                name: farmName.trim(),
                department: "Por anotar",
                municipality: "",
                location: farmSize,
                areaHa: farmSize === "Chica" ? 1 : farmSize === "Grande" ? 8 : 3,
                description: "",
                createdAt: new Date().toISOString(),
              });
              await db.plots.add({ farmId, name: farmName.trim(), variety: "", areaHa: null, altitude: null, notes: "", createdAt: new Date().toISOString() });
              await db.meta.put({ key: "mode", value: "fincas" });
              await db.meta.put({ key: "onboarded", value: "1" });
              await reload();
              setTab("scan");
            }}>Seguir</button>
            <button type="button" className="btn-ghost" onClick={() => chooseMode("parcela")}>Saltar</button>
          </section>
        )}
        {tab === "mode" && (
          <section className="grid gap-4">
            <h1 className="font-display text-3xl">¿Una parcela o varias fincas?</h1>
            <button type="button" className="card text-left" onClick={() => chooseMode("parcela")}>
              <strong className="block text-2xl">Tengo mi parcela</strong>
              <span>Una sola hoja de ruta. Menos botones.</span>
            </button>
            <button type="button" className="card text-left" onClick={() => chooseMode("fincas")}>
              <strong className="block text-2xl">Manejo varias fincas</strong>
              <span>Elegís de qué finca es la hoja.</span>
            </button>
          </section>
        )}
        {tab === "model" && (
          <section className="grid gap-4">
            <p className="eyebrow">Modelo en el teléfono</p>
            <h1 className="font-display text-4xl">{tier === "full" ? "Modelo completo" : "Modelo ligero"}</h1>
            <p className="text-xl">
              {tier === "full"
                ? `Pesa ${mbLabel(FULL_BYTES)}. Se baja una vez. Después la hoja se mira sin señal.`
                : liteReady
                  ? `Pesa cerca de ${mbLabel(LITE_BYTES)}. Es más chico y un poco menos fino.`
                  : "El modelo ligero todavía no está. La foto espera y el servidor la mira cuando hay señal."}
            </p>
            {progress > 0 && progress < 1 ? (
              <div>
                <p>Bajando… {Math.round(progress * (tier === "full" ? FULL_BYTES : LITE_BYTES) / (1024 * 1024))} MB</p>
                <div className="track"><div className="track-fill" style={{ width: `${Math.round(progress * 100)}%` }} /></div>
              </div>
            ) : null}
            {tier === "full" || liteReady ? (
              <button type="button" className="btn-primary" onClick={() => {
                setProgress(0.01);
                downloadModel(tier, setProgress).then(async () => {
                  await getDb().meta.put({ key: "modelReady", value: "1" });
                  await getDb().meta.put({ key: "modelTier", value: tier });
                  setModelReady(true);
                  setTab("scan");
                }).catch(() => setProgress(0));
              }}>Bajar {tier === "full" ? mbLabel(FULL_BYTES) : mbLabel(LITE_BYTES)}</button>
            ) : (
              <button type="button" className="btn-primary" onClick={async () => {
                await getDb().meta.put({ key: "modelReady", value: "1" });
                await getDb().meta.put({ key: "modelTier", value: "lite" });
                setModelReady(true);
                setTab("scan");
              }}>Seguir sin bajar nada</button>
            )}
          </section>
        )}
        {tab === "scan" && (
          <section className="lens-home">
            <button type="button" className="lens" onClick={() => startScan()}>
              <img src="/photos/roya.jpg" alt="Hoja de ejemplo con roya" />
              <span className="dots" />
              <i className="corner a" /><i className="corner b" /><i className="corner c" /><i className="corner d" />
              <span className="bbox"><span className="tag">Ejemplo · Roya 92%</span></span>
              <span className="lens-cta"><Camera size={22} /> Escaneá una hoja</span>
            </button>
            <label className="text-link">
              Subir foto
              <input className="sr-only" type="file" accept="image/*" onChange={(e) => onPhoto(e.target.files?.[0])} />
            </label>
            <article className="summary">
              <h2>Mi café</h2>
              <p>{farms.length ? `${farms.length} finca${farms.length === 1 ? "" : "s"}` : "Todavía sin fincas"}</p>
              <p className="status-line">
                <i className={`dot ${latest?.light === "ok" ? "dot-ok" : latest?.light === "act" ? "dot-act" : "dot-watch"}`} />
                {latest ? `Última hoja: ${latest.label}` : "Sin hojas todavía"}
              </p>
            </article>
            <article className="alert-card">
              <p className="eyebrow">Aviso de ejemplo</p>
              <h2>Roya cerca de Chimaltenango</h2>
              <p>Revisá el envés de las hojas de abajo.</p>
            </article>
            {!modelReady && !hintOff ? (
              <article className="summary hint-card">
                <p>Para revisar sin señal, bajá el revisor ({mbLabel(tier === "full" ? FULL_BYTES : LITE_BYTES)}, una vez).</p>
                <div className="hint-row">
                  <button type="button" className="btn-primary" onClick={() => setTab("model")}>Bajar</button>
                  <button type="button" className="btn-ghost" onClick={async () => {
                    setHintOff(true);
                    await getDb().meta.put({ key: "modelHint", value: "0" });
                  }}>Ahora no</button>
                </div>
              </article>
            ) : null}
          </section>
        )}
        {tab === "guide" && cam === "unknown" && (
          <p className="py-16 text-xl">Abriendo la cámara…</p>
        )}
        {tab === "guide" && cam === "no" && (
          <section className="grid gap-4 py-8">
            <Cloud size={48} />
            <h1 className="font-display text-4xl">No hay cámara ahora</h1>
            <p>Podés subir una foto de la galería. Una hoja, de cerca, con luz.</p>
            <label className="btn-primary">
              Subir foto de la galería
              <input className="sr-only" type="file" accept="image/*" onChange={(e) => onPhoto(e.target.files?.[0])} />
            </label>
            <button type="button" className="btn-ghost" onClick={() => setTab("scan")}>Volver</button>
          </section>
        )}
        {tab === "guide" && cam === "ok" && (
          <section className="finder">
            <video ref={videoRef} className="fill-photo" autoPlay playsInline muted />
            <p className="finder-tip">Una hoja, de cerca, con luz</p>
            <div className="leaf-frame" aria-hidden="true" />
            <div className="finder-bar">
              <label className="text-link">
                Galería
                <input className="sr-only" type="file" accept="image/*" onChange={(e) => onPhoto(e.target.files?.[0])} />
              </label>
              <label className="finder-go" aria-label="Tomar foto">
                <input className="sr-only" type="file" accept="image/*" capture="environment" onChange={(e) => onPhoto(e.target.files?.[0])} />
              </label>
              <button type="button" className="text-link" onClick={() => setTab("scan")}>Cerrar</button>
            </div>
          </section>
        )}
        {tab === "place" && (
          <section className="grid gap-3">
            <h1 className="font-display text-3xl">¿De dónde es la hoja?</h1>
            <div className="flex flex-wrap gap-2">
              {plots.map((plot) => (
                <button
                  key={plot.id}
                  type="button"
                  className="chip"
                  onClick={() => {
                    const photo = (window as Window & { __photo?: Blob }).__photo;
                    if (photo && plot.id) void saveScan(plot.id, photo);
                  }}
                >
                  {farms.find((f) => f.id === plot.farmId)?.name} · {plot.name}
                </button>
              ))}
            </div>
            <label className="grid gap-2">
              Otra
              <input className="field" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Nombre" />
            </label>
            <button type="button" className="btn-primary" disabled={!newName.trim()} onClick={() => addPlace(newName.trim())}>
              Guardar y seguir
            </button>
          </section>
        )}
        {tab === "result" && active && (
          <section className="finder result-stage">
            <Photo blob={active.blob} fill />
            {reviewing ? <div className="scanline" /> : null}
            {reviewing ? (
              <div className="sheet" aria-live="polite">
                <p className="text-xl">Revisando tu hoja...</p>
                <ul className="checks">
                  {["Mirando la hoja", "Buscando manchas", "Comparando con roya y otras"].map((line, index) => (
                    <li key={line} className={index <= stepTick ? "done" : ""}>{index <= stepTick ? "✓" : "○"} {line}</li>
                  ))}
                </ul>
              </div>
            ) : active.light === "wait" ? (
              <div className="sheet calm">
                <Cloud size={36} />
                <h1 className="font-display text-4xl">En espera</h1>
                <p>La foto quedó guardada. La miramos cuando haya señal.</p>
                <button type="button" className="btn-primary" onClick={() => startScan()}>Escanear otra</button>
              </div>
            ) : (
              <div className="sheet">
                <Photo blob={active.blob} />
                <p className={`status-pill status-${active.light}`}>{active.light === "ok" ? "Sano" : active.light === "watch" ? "Atención" : "Urgente"}</p>
                <h1 className="font-display text-4xl">{active.label}</h1>
                <div className="roast" aria-hidden="true"><i className={active.light === "ok" ? "at-1" : active.light === "watch" ? "at-2" : "at-3"} /></div>
                <h2>Qué hacer hoy</h2>
                <ol className="steps">
                  {active.today.slice(0, 3).map((step, index) => (
                    <li key={step}><b>{index + 1}</b>{step}</li>
                  ))}
                </ol>
                <button type="button" className="btn-primary" onClick={() => setTab("cafe")}>Guardar en mi finca</button>
                <button type="button" className="btn-secondary" onClick={() => startScan()}>Escanear otra</button>
                <button type="button" className="btn-ghost" onClick={() => startScan()}>Creo que está mal</button>
                <button type="button" className="text-link" onClick={() => speak(active)}>Escuchar</button>
                <p>No reemplaza al técnico.</p>
              </div>
            )}
          </section>
        )}
        {tab === "cafe" && (
          <section className="grid gap-4">
            <h1 className="font-display text-4xl">Mi café</h1>
            {cards.length === 0 ? <p>Todavía no hay fincas. Escaneá la primera hoja.</p> : null}
            {cards.map((card) => (
              <article key={card.farmId} className={`card ${LIGHT_CLASS[card.light]}`}>
                <h2 className="text-2xl">{card.name}</h2>
                <p>{card.place}</p>
                <p className="text-xl">{card.light === "ok" ? "Se ve bien" : card.light === "wait" ? "Hay fotos en espera" : card.light === "watch" ? "Hay que vigilar" : "Hay que actuar"}</p>
                <p>{card.monthCount} hojas este mes · {card.arrowText}</p>
                {card.alerts > 0 ? <p>{card.alerts} revisiones pendientes</p> : null}
              </article>
            ))}
            <button type="button" className="btn-secondary" onClick={() => setTab("more")}>
              Ver más
            </button>
          </section>
        )}
        {tab === "more" && (
          <section className="grid gap-4">
            <h1 className="font-display text-3xl">Ver más</h1>
            <ul className="grid gap-2">
              {byLabel.map((row) => (
                <li key={row.label} className="card flex items-center justify-between">
                  <span>{row.label}</span>
                  <strong>{row.count}</strong>
                </li>
              ))}
            </ul>
            <h2 className="text-2xl">Por finca</h2>
            <ul className="grid gap-2">
              {cards.map((card) => (
                <li key={card.farmId} className="card">
                  {card.name}: {card.monthCount} este mes. {card.arrowText}.
                </li>
              ))}
            </ul>
          </section>
        )}
        {tab === "history" && (
          <section className="grid gap-3">
            <h1 className="font-display text-3xl">Historial</h1>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="chip" onClick={() => setFarmFilter("all")}>Todas</button>
              {farms.map((farm) => (
                <button key={farm.id} type="button" className="chip" onClick={() => setFarmFilter(farm.id!)}>
                  {farm.name}
                </button>
              ))}
            </div>
            {shownHistory.map((scan) => (
              <button key={scan.id} type="button" className={`card text-left ${LIGHT_CLASS[scan.light]}`} onClick={() => { setActive(scan); setTab("result"); }}>
                <strong>{scan.label}</strong>
                <span className="block">{ago(scan.createdAt)}{scan.example ? " · ejemplo" : ""}</span>
              </button>
            ))}
          </section>
        )}
        {tab === "settings" && (
          <section className="grid gap-4">
            <h1 className="font-display text-3xl">Ajustes</h1>
            <label className="card flex items-center justify-between gap-3">
              Voz al escuchar
              <input type="checkbox" checked={voice} onChange={async (e) => {
                setVoice(e.target.checked);
                await getDb().meta.put({ key: "voice", value: e.target.checked ? "1" : "0" });
              }} />
            </label>
            <fieldset className="card grid gap-3">
              <legend className="text-xl">Modelo: completo / ligero</legend>
              <p>Ahora: {tier === "full" ? `completo, ${mbLabel(FULL_BYTES)}` : `ligero, cerca de ${mbLabel(LITE_BYTES)}`}. {modelReady ? "Listo en el teléfono." : "Todavía no bajó."} Con señal, el servidor da una segunda opinión.</p>
              {(["full", "lite"] as const).map((option) => (
                <button key={option} type="button" className={tier === option ? "btn-primary" : "btn-secondary"} onClick={async () => {
                  setTier(option);
                  await getDb().meta.put({ key: "modelTier", value: option });
                  await getDb().meta.put({ key: "modelTierManual", value: "1" });
                  await getDb().meta.put({ key: "modelReady", value: "0" });
                  setModelReady(false);
                  setProgress(0);
                  setTab("model");
                }}>{option === "full" ? `Completo · ${mbLabel(FULL_BYTES)}` : `Ligero · ${mbLabel(LITE_BYTES)}`}</button>
              ))}
            </fieldset>
            <button type="button" className="btn-secondary" onClick={() => loadDemo().then(() => reload())}>Cargar ejemplo</button>
            <button type="button" className="btn-ghost" onClick={() => clearDemo().then(() => reload())}>Quitar ejemplo</button>
            <button type="button" className="btn-primary" onClick={() => exportFile()}>Sacar respaldo</button>
            <label className="btn-secondary cursor-pointer">
              Meter respaldo
              <input className="sr-only" type="file" accept=".agroalerta,application/json" onChange={(e) => importFile(e.target.files?.[0])} />
            </label>
            <h2 className="text-2xl">Fincas</h2>
            {farms.map((farm) => (
              <article key={farm.id} className="card grid gap-2">
                <strong>{farm.name}</strong>
                <p>{farm.department} {farm.municipality}</p>
                <label className="grid gap-1 text-base">
                  Cambiar nombre
                  <input className="field" defaultValue={farm.name} onBlur={async (e) => {
                    const name = e.target.value.trim();
                    if (!name || name === farm.name || !farm.id) return;
                    await getDb().farms.update(farm.id, { name });
                    await reload();
                  }} />
                </label>
                <button type="button" className="btn-ghost" onClick={async () => {
                  if (!farm.id) return;
                  const db = getDb();
                  await db.scans.where("farmId").equals(farm.id).delete();
                  await db.plots.where("farmId").equals(farm.id).delete();
                  await db.farms.delete(farm.id);
                  await reload();
                }}>Quitar finca</button>
                <ul>
                  {plots.filter((p) => p.farmId === farm.id).map((plot) => (
                    <li key={plot.id}>{plot.name}{plot.variety ? ` · ${plot.variety}` : ""}</li>
                  ))}
                </ul>
              </article>
            ))}
            <p className="text-base">Hecho con ayuda de herramientas de IA. Equipo del Hackathon Build and Pitch 2026, UVG. Emerson Sontay y HoE18adk.</p>
          </section>
        )}
      </main>
    </div>
  );
}
