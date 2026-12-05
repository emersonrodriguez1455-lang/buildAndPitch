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

const DOT_CLASS: Record<Light, string> = {
  ok: "dot-ok",
  watch: "dot-watch",
  act: "dot-act",
  wait: "dot-watch",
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
  return <img alt="Hoja que acabás de tomar" className={fill ? "fill-photo" : "aa-photo"} src={url} />;
}

function NavGlyph({ name }: { name: "scan" | "cafe" | "settings" }) {
  if (name === "cafe") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 20V10M12 20V4M20 20v-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "settings") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="2" />
        <path
          d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"
          fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <g transform="rotate(-20 12 12)">
        <ellipse cx="12" cy="12" rx="6" ry="9" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M12 4c-3 4 3 6 0 9s3 5 0 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function StepIcon({ index }: { index: number }) {
  const common = {
    width: 32,
    height: 32,
    viewBox: "0 0 32 32",
    "aria-hidden": true as const,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  if (index === 1) {
    return (
      <svg {...common}>
        <circle cx="9" cy="23" r="3.5" />
        <circle cx="23" cy="23" r="3.5" />
        <path d="M12.2 20.2 23 6M19.8 20.2 9 6" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg {...common}>
        <path d="M13 8h6l1 3H12l1-3z" />
        <path d="M12 11h8l1.2 14.2a2 2 0 0 1-2 2.2h-6.4a2 2 0 0 1-2-2.2L12 11z" />
        <path d="M16 4v4M12.5 17h7" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M6 14h12l-1.4 11H7.4L6 14z" />
      <path d="M18 15.5c2.2-1 4.4-1 6.2.2M20.2 13.2c1.6-.6 3.2-.5 4.6.4" />
      <path d="M9 14V10a3.2 3.2 0 0 1 6.4 0" />
      <path d="M6 16.5H3.8a2.4 2.4 0 0 0 0 4.8H6.4" />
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
  const [tab, setTab] = useState<Tab>("scan");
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
  const [beanOn, setBeanOn] = useState(false);
  const [leafKey, setLeafKey] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const leafTimer = useRef<number | null>(null);
  const scanLock = useRef(false);
  const api = process.env.NEXT_PUBLIC_API_URL ?? "";

  const goTab = useCallback((next: Tab) => {
    setTab((current) => {
      if (current !== next && (next === "scan" || next === "cafe" || next === "settings")) {
        setLeafKey((key) => key + 1);
        if (leafTimer.current) window.clearTimeout(leafTimer.current);
        leafTimer.current = window.setTimeout(() => setLeafKey(0), 400);
      }
      return next;
    });
  }, []);

  useEffect(() => () => {
    if (leafTimer.current) window.clearTimeout(leafTimer.current);
  }, []);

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
      if (map.modelTier !== "full" && map.modelTier !== "lite") {
        const suggested = await suggestTier();
        await getDb().meta.put({ key: "modelTier", value: suggested });
        setTier(suggested);
      }
      // Siempre abre en Escanear, haya o no registro previo.
      setTab("scan");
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
    goTab("scan");
  }

  async function startScan(follow?: number) {
    if (scanLock.current) return;
    scanLock.current = true;
    setParentId(follow ?? null);
    setNote("");
    setBeanOn(true);
    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) {
      await new Promise((resolve) => window.setTimeout(resolve, 420));
    }
    setTab("guide");
    setCam("unknown");
    streamRef.current?.getTracks().forEach((track) => track.stop());
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      setCam("ok");
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch {
      setCam("no");
    } finally {
      setBeanOn(false);
      scanLock.current = false;
    }
  }

  useEffect(() => {
    if (!reviewing) return;
    setStepTick(0);
    const a = window.setTimeout(() => setStepTick(1), 800);
    const b = window.setTimeout(() => setStepTick(2), 1800);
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
    if (waited < 2500) await new Promise((resolve) => setTimeout(resolve, 2500 - waited));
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
    goTab("scan");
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
  const maxLabel = byLabel.reduce((max, row) => Math.max(max, row.count), 0);
  const navHidden = tab === "guide" || tab === "place" || reviewing || tab === "ask" || tab === "named" || tab === "mode" || tab === "model" || tab === "result";
  const activeNav: "scan" | "cafe" | "settings" = tab === "cafe" || tab === "history" || tab === "more" ? "cafe" : tab === "settings" ? "settings" : "scan";

  if (!ready) {
    return (
      <div className="aa">
        <p className="aa-loading">Cargando tu café…</p>
      </div>
    );
  }

  return (
    <div id="app-root" className="aa">
      <header className="aa-head">
        <span className="aa-brand"><Logo size={28} word /></span>
        <span className={online ? "aa-online" : "aa-online is-off"}>
          <i aria-hidden="true" />
          {online ? "Con señal" : "Sin señal"}
        </span>
      </header>

      <main className="aa-main">
        {tab === "ask" && (
          <section className="aa-screen">
            <div className="progress" aria-hidden="true"><span style={{ width: onStep === 1 ? "40%" : "100%" }} /></div>
            <div className="aa-block">
              <h1 className="aa-title">¿Tenés fincas o parcelas?</h1>
              <p className="aa-sub">Así guardamos cada hoja en su lugar. Es opcional.</p>
            </div>
            <button type="button" className={pick === "si" ? "choice on" : "choice"} onClick={() => { setPick("si"); setOnStep(1); }}>
              <span className="icon-bubble"><Sprout size={28} /></span>
              <span className="choice-copy"><strong>Sí</strong><span>Tengo dónde guardar las hojas.</span></span>
              {pick === "si" ? <span className="mark"><Check size={14} /></span> : <span className="ring" />}
            </button>
            <button type="button" className={pick === "no" ? "choice on" : "choice"} onClick={() => setPick("no")}>
              <span className="icon-bubble"><Camera size={28} /></span>
              <span className="choice-copy"><strong>No, solo quiero escanear</strong><span>Sin armar fincas ahora.</span></span>
              {pick === "no" ? <span className="mark"><Check size={14} /></span> : <span className="ring" />}
            </button>
            <button type="button" className="btn-solid" disabled={!pick} onClick={() => (pick === "si" ? setTab("named") : chooseMode("parcela"))}>Seguir</button>
            <button type="button" className="text-link" onClick={() => chooseMode("parcela")}>Saltar</button>
            <button type="button" className="text-link text-link-quiet" onClick={() => goTab("scan")}>Volver a escanear</button>
          </section>
        )}

        {tab === "named" && (
          <section className="aa-screen">
            <div className="progress" aria-hidden="true"><span style={{ width: "100%" }} /></div>
            <h1 className="aa-title">¿Cómo se llama?</h1>
            <input className="field" value={farmName} onChange={(e) => setFarmName(e.target.value)} placeholder="Nombre de tu finca o parcela" />
            <div className="aa-row">
              {["Chica", "Mediana", "Grande"].map((size) => (
                <button key={size} type="button" className={farmSize === size ? "chip is-on" : "chip"} onClick={() => setFarmSize(size)}>{size}</button>
              ))}
            </div>
            <button type="button" className="btn-solid" disabled={!farmName.trim()} onClick={async () => {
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
              goTab("scan");
            }}>Guardar mi lote</button>
            <button type="button" className="text-link" onClick={() => chooseMode("parcela")}>Saltar</button>
          </section>
        )}

        {tab === "mode" && (
          <section className="aa-screen">
            <h1 className="aa-title">¿Una parcela o varias fincas?</h1>
            <button type="button" className="card" onClick={() => chooseMode("parcela")}>
              <strong className="card-title">Tengo mi parcela</strong>
              <span>Una sola hoja de ruta. Menos botones.</span>
            </button>
            <button type="button" className="card" onClick={() => chooseMode("fincas")}>
              <strong className="card-title">Manejo varias fincas</strong>
              <span>Elegís de qué finca es la hoja.</span>
            </button>
            <button type="button" className="text-link text-link-quiet" onClick={() => goTab("scan")}>Volver</button>
          </section>
        )}

        {tab === "model" && (
          <section className="aa-screen">
            <p className="aa-eyebrow">Modelo en el teléfono</p>
            <h1 className="aa-title">{tier === "full" ? "Modelo completo" : "Modelo ligero"}</h1>
            <p className="aa-sub">
              {tier === "full"
                ? `Pesa ${mbLabel(FULL_BYTES)}. Se baja una vez. Después la hoja se mira sin señal.`
                : liteReady
                  ? `Pesa cerca de ${mbLabel(LITE_BYTES)}. Es más chico y un poco menos fino.`
                  : "El modelo ligero todavía no está. La foto espera y el servidor la mira cuando hay señal."}
            </p>
            {progress > 0 && progress < 1 ? (
              <div className="aa-block">
                <p>Bajando… {Math.round(progress * (tier === "full" ? FULL_BYTES : LITE_BYTES) / (1024 * 1024))} MB</p>
                <div className="track"><div className="track-fill" style={{ width: `${Math.round(progress * 100)}%` }} /></div>
              </div>
            ) : null}
            {tier === "full" || liteReady ? (
              <button type="button" className="btn-solid" onClick={() => {
                setProgress(0.01);
                downloadModel(tier, setProgress).then(async () => {
                  await getDb().meta.put({ key: "modelReady", value: "1" });
                  await getDb().meta.put({ key: "modelTier", value: tier });
                  setModelReady(true);
                  goTab("settings");
                }).catch(() => setProgress(0));
              }}>Bajar {tier === "full" ? mbLabel(FULL_BYTES) : mbLabel(LITE_BYTES)}</button>
            ) : (
              <button type="button" className="btn-solid" onClick={async () => {
                await getDb().meta.put({ key: "modelReady", value: "1" });
                await getDb().meta.put({ key: "modelTier", value: "lite" });
                setModelReady(true);
                goTab("settings");
              }}>Seguir sin bajar nada</button>
            )}
            <button type="button" className="text-link text-link-quiet" onClick={() => goTab("settings")}>Volver a Ajustes</button>
          </section>
        )}

        {tab === "scan" && (
          <section className="aa-screen">
            <div className="aa-block">
              <h1 className="aa-title">Escanear</h1>
              <p className="aa-sub">Una hoja, de cerca, con luz.</p>
            </div>

            <div className="aa-bean-zone">
              <button
                type="button"
                className={beanOn ? "bean-btn is-on" : "bean-btn"}
                aria-label="Escanear una hoja con la cámara"
                onClick={() => void startScan()}
              >
                <span className="bean-glow" aria-hidden="true" />
                <svg viewBox="0 0 96 96" aria-hidden="true">
                  <defs>
                    <clipPath id="aa-bean-clip">
                      <ellipse cx="48" cy="48" rx="27" ry="38" transform="rotate(-20 48 48)" />
                    </clipPath>
                  </defs>
                  <g clipPath="url(#aa-bean-clip)">
                    <rect width="96" height="96" fill="#FFFFFF" />
                    <ellipse cx="40" cy="34" rx="10" ry="14" fill="#F7F3EC" transform="rotate(-20 48 48)" />
                    <rect className="bean-rise" x="0" y="0" width="96" height="96" fill="#6B3F24" />
                  </g>
                  <g transform="rotate(-20 48 48)" fill="none" strokeWidth="2.4">
                    <ellipse className="bean-edge" cx="48" cy="48" rx="27" ry="38" />
                    <path className="bean-cut" d="M48 13c-10 12 10 18 0 30s10 18 0 32" strokeLinecap="round" />
                  </g>
                </svg>
              </button>
              <span className="aa-bean-label">Escanear</span>
            </div>

            <label className="text-link">
              Subir de la galería
              <input className="sr-only" type="file" accept="image/*" onChange={(e) => onPhoto(e.target.files?.[0])} />
            </label>

            {farms.length === 0 ? (
              <p className="aa-empty">
                Si querés guardar cada hoja en su lugar,{" "}
                <button type="button" className="text-link" onClick={() => setTab("ask")}>Registrá tu lote (opcional)</button>
              </p>
            ) : null}

            {latest ? (
              <button
                type="button"
                className="card"
                onClick={() => { setActive(latest); setTab("result"); }}
              >
                <span className="aa-eyebrow">Última hoja</span>
                <span className="card-line">
                  <i className={`dot ${DOT_CLASS[latest.light]}`} aria-hidden="true" />
                  <strong>{latest.label}</strong>
                </span>
                <span className="aa-foot">{ago(latest.createdAt)}{latest.example ? " · ejemplo" : ""}</span>
              </button>
            ) : (
              <p className="aa-empty">Todavía no hay hojas. Escaneá la primera.</p>
            )}

            {!modelReady && !hintOff ? (
              <article className="card card-soft">
                <p>Para revisar sin señal, bajá el revisor ({mbLabel(tier === "full" ? FULL_BYTES : LITE_BYTES)}, una vez).</p>
                <div className="aa-row">
                  <button type="button" className="btn-line btn-small" onClick={() => setTab("model")}>Bajar</button>
                  <button type="button" className="text-link" onClick={async () => {
                    setHintOff(true);
                    await getDb().meta.put({ key: "modelHint", value: "0" });
                  }}>Ahora no</button>
                </div>
              </article>
            ) : null}

            <article className="card card-soft">
              <p className="aa-eyebrow">Aviso de ejemplo</p>
              <p className="aa-h3">Roya cerca de Chimaltenango</p>
              <p className="aa-foot">Revisá el envés de las hojas de abajo.</p>
            </article>
          </section>
        )}

        {tab === "guide" && cam === "unknown" && (
          <p className="aa-loading">Abriendo la cámara…</p>
        )}

        {tab === "guide" && cam === "no" && (
          <section className="aa-screen">
            <Cloud size={48} />
            <h1 className="aa-title">No hay cámara ahora</h1>
            <p className="aa-sub">Podés subir una foto de la galería. Una hoja, de cerca, con luz.</p>
            <label className="btn-solid">
              Subir foto de la galería
              <input className="sr-only" type="file" accept="image/*" onChange={(e) => onPhoto(e.target.files?.[0])} />
            </label>
            <button type="button" className="text-link" onClick={() => goTab("scan")}>Volver</button>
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
              <button type="button" className="text-link" onClick={() => goTab("scan")}>Cerrar</button>
            </div>
          </section>
        )}

        {tab === "place" && (
          <section className="aa-screen aa-screen-tight">
            <h1 className="aa-title">¿De dónde es la hoja?</h1>
            <div className="aa-row">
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
            <label className="field-label">
              Otra
              <input className="field" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Nombre" />
            </label>
            <button type="button" className="btn-solid" disabled={!newName.trim()} onClick={() => addPlace(newName.trim())}>
              Guardar y seguir
            </button>
            <button type="button" className="text-link text-link-quiet" onClick={() => goTab("scan")}>Volver</button>
          </section>
        )}

        {tab === "result" && active && reviewing && (
          <section className="aa-review" aria-live="polite">
            <h1 className="aa-title">Revisando tu hoja</h1>
            <div className="aa-review-stage">
              <Photo blob={active.blob} />
              {stepTick === 0 ? (
                <svg className="aa-review-ring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <rect x="2" y="2" width="96" height="96" rx="6" pathLength={100} />
                </svg>
              ) : null}
              {stepTick === 1 ? <div className="aa-sweep" aria-hidden="true" /> : null}
              {stepTick === 2 ? (
                <div className="aa-review-icon" aria-hidden="true"><StepIcon index={0} /></div>
              ) : null}
            </div>
            <p className="aa-review-text">
              {stepTick === 0 ? "Subiendo la foto" : stepTick === 1 ? "Buscando manchas en el envés." : "Preparando lo que podés hacer hoy."}
            </p>
            <div className="aa-review-steps" aria-hidden="true">
              {[0, 1, 2].map((step) => <i key={step} className={step <= stepTick ? "is-on" : ""} />)}
            </div>
          </section>
        )}

        {tab === "result" && active && !reviewing && active.light === "wait" && (
          <section className="aa-screen">
            <div className="aa-result-photo"><Photo blob={active.blob} /></div>
            <Cloud size={36} />
            <h1 className="aa-title">En espera</h1>
            <p className="aa-sub">La foto quedó guardada. La miramos cuando haya señal.</p>
            <p className="aa-foot">{online ? "Hay señal: estamos pidiendo una segunda opinión." : "No hay señal en este momento."}</p>
            <button type="button" className="btn-fill" onClick={() => startScan()}>Escanear otra</button>
            <button type="button" className="text-link" onClick={() => goTab("cafe")}>Ver mis cosechas</button>
            <p className="aa-foot">No reemplaza al técnico.</p>
          </section>
        )}

        {tab === "result" && active && !reviewing && active.light !== "wait" && (
          <section className="aa-screen">
            <div className="aa-result-photo"><Photo blob={active.blob} /></div>
            <div className="aa-block">
              <div className="aa-row">
                <span className="traffic" aria-hidden="true">
                  <i className={active.light === "ok" ? "dot dot-ok is-on" : "dot dot-ok"} />
                  <i className={active.light === "watch" ? "dot dot-watch is-on" : "dot dot-watch"} />
                  <i className={active.light === "act" ? "dot dot-act is-on" : "dot dot-act"} />
                </span>
                <span className={`status-pill status-${active.light}`}>
                  {active.light === "ok" ? "Sano" : active.light === "watch" ? "Atención" : "Urgente"}
                </span>
              </div>
              <h1 className="aa-title">{active.label}</h1>
              {active.example ? <p className="aa-foot">Ejemplo</p> : null}
            </div>
            <div className="aa-block">
              <h2 className="aa-h2">Qué hacer hoy</h2>
              <ol className="aa-steps">
                {active.today.slice(0, 3).map((step, index) => (
                  <li key={step}>
                    <span className="aa-step-icon"><StepIcon index={index} /></span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            <button type="button" className="btn-fill" onClick={() => startScan()}>Escanear otra</button>
            <button type="button" className="btn-line" onClick={() => goTab(farms.length ? "cafe" : "place")}>Guardar en mi finca</button>
            <div className="aa-row">
              <button type="button" className="text-link text-link-quiet" onClick={() => startScan(active.id)}>Creo que está mal</button>
              <button type="button" className="text-link" onClick={() => speak(active)}>Escuchar</button>
            </div>
            <p className="aa-foot">No reemplaza al técnico.</p>
          </section>
        )}

        {(tab === "cafe" || tab === "history" || tab === "more") && (
          <section className="aa-screen">
            <div className="aa-row-between">
              <h1 className="aa-title">Mis cosechas</h1>
              <button type="button" className="text-link" onClick={() => setTab(farms.length ? "mode" : "ask")}>Registrá tu lote</button>
            </div>

            {cards.length === 0 ? <p className="aa-empty">Todavía no hay fincas. Escaneá la primera hoja o registrá tu lote.</p> : null}
            {cards.map((card) => (
              <article key={card.farmId} className={`card ${LIGHT_CLASS[card.light]}`}>
                <div className="aa-row-between">
                  <h2 className="card-title">{card.name}</h2>
                  <i className={`dot ${DOT_CLASS[card.light]}`} aria-hidden="true" />
                </div>
                <p className="aa-foot">{card.place}</p>
                <p className="aa-h3">{card.light === "ok" ? "Se ve bien" : card.light === "wait" ? "Hay fotos en espera" : card.light === "watch" ? "Hay que vigilar" : "Hay que actuar"}</p>
                <p>{card.monthCount} hojas este mes · {card.arrowText}</p>
                {card.alerts > 0 ? <p className="aa-foot">{card.alerts} revisiones pendientes</p> : null}
              </article>
            ))}

            <div className="aa-block">
              <h2 className="aa-h2">Este mes</h2>
              {byLabel.length === 0 || maxLabel === 0 ? (
                <p className="aa-empty">Todavía no hay hojas. Escaneá la primera.</p>
              ) : (
                <div className="aa-bars">
                  {byLabel.map((row) => (
                    <div key={row.label} className="aa-bar-row">
                      <div className="aa-bar-head">
                        <span>{row.label}</span>
                        <strong className="aa-num">{row.count}</strong>
                      </div>
                      <div className="aa-bar-track">
                        <span className="aa-bar-fill" style={{ width: `${Math.max(4, Math.round((row.count / maxLabel) * 100))}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="aa-block">
              <h2 className="aa-h2">Historial</h2>
              <div className="aa-row">
                <button type="button" className={farmFilter === "all" ? "chip is-on" : "chip"} onClick={() => setFarmFilter("all")}>Todas</button>
                {farms.map((farm) => (
                  <button key={farm.id} type="button" className={farmFilter === farm.id ? "chip is-on" : "chip"} onClick={() => setFarmFilter(farm.id!)}>
                    {farm.name}
                  </button>
                ))}
              </div>
              {shownHistory.length === 0 ? <p className="aa-empty">No hay hojas con este filtro.</p> : null}
              <div className="aa-history">
                {shownHistory.map((scan) => (
                  <button key={scan.id} type="button" className={`card aa-history-item ${LIGHT_CLASS[scan.light]}`} onClick={() => { setActive(scan); setTab("result"); }}>
                    <span className="aa-row-between">
                      <strong>{scan.label}</strong>
                      <i className={`dot ${DOT_CLASS[scan.light]}`} aria-hidden="true" />
                    </span>
                    <span className="aa-foot">
                      {ago(scan.createdAt)} · {farms.find((f) => f.id === scan.farmId)?.name ?? "Sin finca"}{scan.example ? " · ejemplo" : ""}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {tab === "settings" && (
          <section className="aa-screen">
            <h1 className="aa-title">Ajustes</h1>

            <label className="card aa-row-between">
              Voz al escuchar
              <input className="switch" type="checkbox" checked={voice} onChange={async (e) => {
                setVoice(e.target.checked);
                await getDb().meta.put({ key: "voice", value: e.target.checked ? "1" : "0" });
              }} />
            </label>

            <fieldset className="card">
              <legend className="aa-h3">Modelo: completo / ligero</legend>
              <p className="aa-foot">Ahora: {tier === "full" ? `completo, ${mbLabel(FULL_BYTES)}` : `ligero, cerca de ${mbLabel(LITE_BYTES)}`}. {modelReady ? "Listo en el teléfono." : "Todavía no bajó."} Con señal, el servidor da una segunda opinión.</p>
              {(["full", "lite"] as const).map((option) => (
                <button key={option} type="button" className={tier === option ? "btn-line is-on" : "btn-line"} onClick={async () => {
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

            <div className="card">
              <p className="aa-h3">Tus datos</p>
              <p className="aa-foot">El ejemplo son datos de muestra, no de tu finca.</p>
              <button type="button" className="btn-line" onClick={() => loadDemo().then(() => reload())}>Cargar ejemplo</button>
              <button type="button" className="text-link" onClick={() => clearDemo().then(() => reload())}>Quitar ejemplo</button>
              <button type="button" className="btn-fill" onClick={() => exportFile()}>Sacar respaldo</button>
              <label className="btn-line">
                Meter respaldo
                <input className="sr-only" type="file" accept=".agroalerta,application/json" onChange={(e) => importFile(e.target.files?.[0])} />
              </label>
            </div>

            <div className="aa-block">
              <div className="aa-row-between">
                <h2 className="aa-h2">Fincas</h2>
                <button type="button" className="text-link" onClick={() => setTab(farms.length ? "mode" : "ask")}>Registrá tu lote</button>
              </div>
              {farms.length === 0 ? <p className="aa-empty">Todavía no hay fincas registradas.</p> : null}
              {farms.map((farm) => (
                <article key={farm.id} className="card">
                  <strong className="aa-h3">{farm.name}</strong>
                  <p className="aa-foot">{farm.department} {farm.municipality}</p>
                  <label className="field-label">
                    Cambiar nombre
                    <input className="field" defaultValue={farm.name} onBlur={async (e) => {
                      const name = e.target.value.trim();
                      if (!name || name === farm.name || !farm.id) return;
                      await getDb().farms.update(farm.id, { name });
                      await reload();
                    }} />
                  </label>
                  <ul className="aa-foot">
                    {plots.filter((p) => p.farmId === farm.id).map((plot) => (
                      <li key={plot.id}>{plot.name}{plot.variety ? ` · ${plot.variety}` : ""}</li>
                    ))}
                  </ul>
                  <button type="button" className="text-link text-link-quiet" onClick={async () => {
                    if (!farm.id) return;
                    const db = getDb();
                    await db.scans.where("farmId").equals(farm.id).delete();
                    await db.plots.where("farmId").equals(farm.id).delete();
                    await db.farms.delete(farm.id);
                    await reload();
                  }}>Quitar finca</button>
                </article>
              ))}
            </div>

            <p className="aa-foot">Hecho con ayuda de herramientas de IA. Equipo del Hackathon Build and Pitch 2026, UVG. Emerson Sontay y HoE18adk.</p>
          </section>
        )}
      </main>

      {!navHidden ? (
        <nav className="aa-nav" aria-label="Secciones">
          {(
            [
              ["scan", "Escanear"],
              ["cafe", "Mis cosechas"],
              ["settings", "Ajustes"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={activeNav === id ? "aa-nav-btn is-on" : "aa-nav-btn"}
              aria-current={activeNav === id ? "page" : undefined}
              onClick={() => goTab(id)}
            >
              <NavGlyph name={id} />
              {label}
            </button>
          ))}
        </nav>
      ) : null}

      {leafKey > 0 ? (
        <div className="aa-leaves" key={leafKey} aria-hidden="true">
          <svg viewBox="0 0 64 64">
            <path d="M32 4C14 16 8 34 14 52c18 4 34-6 38-26C40 20 34 12 32 4z" fill="currentColor" opacity=".9" />
            <path d="M18 50C26 38 36 28 48 24" fill="none" stroke="var(--cream)" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <svg viewBox="0 0 64 64">
            <path d="M32 4C14 16 8 34 14 52c18 4 34-6 38-26C40 20 34 12 32 4z" fill="currentColor" opacity=".9" />
            <path d="M18 50C26 38 36 28 48 24" fill="none" stroke="var(--cream)" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      ) : null}
    </div>
  );
}
