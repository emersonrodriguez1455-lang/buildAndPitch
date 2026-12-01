"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Logo } from "../brand/Logo";
import { infoFor, voiceLine, type Light } from "../../lib/catalog";
import { buildBackup, replaceWithBackup, type BackupFile } from "../../lib/backup";
import { getDb, type Farm, type Plot, type Scan } from "../../lib/db";
import { clearDemo, loadDemo } from "../../lib/demo";
import { countsByLabel, farmCards } from "../../lib/stats";
import { flushQueue } from "../../lib/sync";
import { classifyLeaf, cachedModel, downloadModel, liteFileExists } from "../../lib/model/run";
import { FULL_BYTES, LITE_BYTES, mbLabel, suggestTier, type Tier } from "../../lib/model/tier";

type Tab = "scan" | "cafe" | "history" | "more" | "settings" | "welcome" | "mode" | "guide" | "place" | "result" | "model";

const LIGHT_CLASS: Record<Light, string> = {
  ok: "bg-ok",
  watch: "bg-watch",
  act: "bg-act",
  wait: "bg-watch",
};

function Photo({ blob }: { blob?: Blob }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!blob) return;
    const next = URL.createObjectURL(blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [blob]);
  if (!url) return null;
  return <img alt="Hoja que acabás de tomar" className="max-h-64 w-full rounded-xl object-cover" src={url} />;
}

function ago(iso: string): string {
  const days = Math.round((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return "hoy";
  if (days === 1) return "ayer";
  return `hace ${days} días`;
}

export function AgroApp() {
  const [tab, setTab] = useState<Tab>("welcome");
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
    return map;
  }, []);

  useEffect(() => {
    let live = true;
    (async () => {
      const map = await reload();
      if (!live) return;
      if (map.onboarded !== "1") setTab("welcome");
      else if (map.modelReady === "1") setTab("scan");
      else {
        if (map.modelTier !== "full" && map.modelTier !== "lite") {
          const suggested = await suggestTier();
          await getDb().meta.put({ key: "modelTier", value: suggested });
          setTier(suggested);
        }
        setTab("model");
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
    const readyMeta = await db.meta.get("modelReady");
    if (readyMeta?.value === "1") setTab("scan");
    else {
      const stored = await db.meta.get("modelTier");
      if (stored?.value !== "full" && stored?.value !== "lite") {
        const suggested = await suggestTier();
        await db.meta.put({ key: "modelTier", value: suggested });
        setTier(suggested);
      }
      setTab("model");
    }
  }

  function startScan(follow?: number) {
    setParentId(follow ?? null);
    setNote("");
    setTab("guide");
  }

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
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col bg-parchment text-ink lg:grid lg:grid-cols-[220px_1fr]">
      <header className="flex items-center justify-between px-4 py-3 lg:col-start-2">
        <Logo size={40} word />
        <button type="button" className="btn-ghost" onClick={() => setTab("settings")}>
          Ajustes
        </button>
      </header>
      <nav className={`fixed inset-x-0 bottom-0 z-10 flex border-t border-line bg-paper lg:static lg:flex-col lg:border-r lg:border-t-0 lg:py-6 ${tab === "welcome" || tab === "mode" || tab === "model" ? "hidden" : ""}`} aria-label="Secciones">
        {(
          [
            ["scan", "Escanear"],
            ["cafe", "Mi café"],
            ["history", "Historial"],
          ] as const
        ).map(([id, label]) => (
          <button key={id} type="button" className={`nav-btn ${tab === id ? "nav-btn-on" : ""}`} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </nav>
      <main className="flex-1 px-4 pb-28 pt-2 lg:col-start-2 lg:pb-10">
        {tab === "welcome" && (
          <section className="welcome-photo">
            <div>
              <Logo size={72} />
              <h1 className="font-display text-5xl text-paper">Cuidemos tu café</h1>
              <p className="text-xl text-paper">Una foto de la hoja. Un paso para hoy.</p>
              <button type="button" className="btn-paper" onClick={() => setTab("mode")}>Empezar</button>
            </div>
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
          <section className="scan-stage">
            <div className="scan-sheet">
              <h1 className="font-display text-4xl">Escaneá una hoja</h1>
              <p>
                {latest ? `Última revisión: ${ago(latest.createdAt)} · ${latest.label}` : "Todavía no hay hojas."}
                {!online ? " Sin señal: la foto se guarda aquí." : ""}
              </p>
              <button type="button" className="btn-primary min-h-24 text-2xl" onClick={() => startScan()}>
                Escaneá una hoja
              </button>
            </div>
          </section>
        )}
        {tab === "guide" && (
          <section className="grid gap-4">
            <h1 className="font-display text-3xl">Así se toma la foto</h1>
            <div className="card grid justify-items-center gap-3 border-dashed">
              <Logo size={88} />
              <p className="text-center text-xl">Hoja entera, con luz, de cerca.</p>
            </div>
            <label className="btn-primary cursor-pointer">
              Usar la cámara
              <input className="sr-only" type="file" accept="image/*" capture="environment" onChange={(e) => onPhoto(e.target.files?.[0])} />
            </label>
            <label className="btn-secondary cursor-pointer">
              Elegir de la galería
              <input className="sr-only" type="file" accept="image/*" onChange={(e) => onPhoto(e.target.files?.[0])} />
            </label>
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
          <section className="grid gap-4">
            {reviewing ? (
              <div className="card grid gap-3" aria-live="polite">
                <div className="skeleton h-40" />
                <div className="skeleton h-6 w-2/3" />
                <p className="text-xl">Revisando tu hoja...</p>
                <div className="track"><div className="track-fill indeterminate" /></div>
              </div>
            ) : null}
            <div className={`band ${LIGHT_CLASS[active.light]}`}>
            <p className="eyebrow">{active.example ? "Ejemplo" : active.light === "wait" ? "En espera" : "Orientación"}</p>
            <h1 className="font-display text-5xl">{active.label}</h1>
            </div>
            {scans.find((s) => s.id === active.parentId) ? <p>Antes: {scans.find((s) => s.id === active.parentId)?.label}.</p> : null}
            <Photo blob={active.blob} />
            <h2 className="text-2xl">Qué hacer hoy</h2>
            <ol className="grid list-decimal gap-2 pl-5 text-lg">
              {active.today.slice(0, 3).map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <button type="button" className="btn-secondary" onClick={() => speak(active)}>
              Escuchar
            </button>
            {active.secondLabel ? <p>Segunda opinión: {active.secondLabel}.</p> : null}
            <p>No reemplaza al técnico.</p>
            {active.days > 0 ? <p>Revisar de nuevo en {active.days} días.</p> : null}
            <button type="button" className="btn-primary" disabled={!online || !api} onClick={() => flushQueue(api).then(() => reload())}>
              {online && api ? "Pedir 2ª opinión" : "2ª opinión cuando haya señal"}
            </button>
            <button type="button" className="btn-ghost" onClick={() => startScan(active.id)}>
              Revisar de nuevo
            </button>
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
