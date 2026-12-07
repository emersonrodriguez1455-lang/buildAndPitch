"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
    Check,
  Cloud,
  CloudDownload,
  Database,
  Download,
  FileText,
  Images,
  Info,
  MapPin,
  MapPinned,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  Volume2,
} from "lucide-react";
import { infoFor, voiceLine, type Light } from "../../lib/catalog";
import { buildBackup, replaceWithBackup, type BackupFile } from "../../lib/backup";
import { GEO_PREF_KEY, mapsLink, parseGeoPref, shouldAskConsent, validGeo, type GeoPref } from "../../lib/location";
import { captureGeoForScan, setGeoPref } from "../../lib/location-store";
import { Logo } from "../brand/Logo";
import { AaIcon } from "../brand/AaIcon";
import { getDb, type Farm, type Plot, type Scan } from "../../lib/db";
import { clearDemo, loadDemo } from "../../lib/demo";
import { countsByLabel, farmCards } from "../../lib/stats";
import { flushQueue } from "../../lib/sync";
import { classifyLeaf, cachedModel, downloadModel, liteFileExists } from "../../lib/model/run";
import { FULL_BYTES, LITE_BYTES, mbLabel, suggestTier, type Tier } from "../../lib/model/tier";
import { tipsFor } from "../../lib/tips";
import { BeanLoader } from "./ui/BeanLoader";
import { BottomNav } from "./ui/BottomNav";
import { Chip } from "./ui/Chip";
import { ConfidenceRing } from "./ui/ConfidenceRing";
import { ExpertNote } from "./ui/ExpertNote";
import { Eyebrow } from "./ui/Eyebrow";
import { ListRow } from "./ui/ListRow";
import { LocationConsent } from "./ui/LocationConsent";
import { NextButton } from "./ui/NextButton";
import { OptionCard } from "./ui/OptionCard";
import { ScanLine } from "./ui/ScanLine";
import { Segmented } from "./ui/Segmented";
import { Semaforo } from "./ui/Semaforo";
import { StepBar } from "./ui/StepBar";
import { TipList } from "./ui/TipList";
import { Viewfinder } from "./ui/Viewfinder";

type Tab = "scan" | "cafe" | "history" | "more" | "settings" | "ask" | "named" | "mode" | "guide" | "place" | "result" | "model";
type GeoConsent = GeoPref;
type Vista = "inicio" | "camara" | "analizando" | "resultado" | "resultado-sana" | "resultado-dudoso" | "cosechas" | "parcela" | "ubicacion" | "ajustes" | "bienvenida" | "analizando-1" | "analizando-3";

const DEMO_PHOTO = "/photos/r2/hoja-roya-800.webp";
const DEMO_PHOTOS: Record<string, string> = {
  Rust: "/photos/r2/hoja-roya-800.webp",
  Healthy: "/photos/r3/sana-800.webp",
  "Leaf Miner": "/photos/r3/minador-800.webp",
};
function demoPhoto(className?: string | null): string {
  return (className && DEMO_PHOTOS[className]) || DEMO_PHOTO;
}
const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MONTHS_LONG = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const DAYS = ["DOMINGO", "LUNES", "MARTES", "MIÉRCOLES", "JUEVES", "VIERNES", "SÁBADO"];

function Photo({ blob, fill = false, src }: { blob?: Blob; fill?: boolean; src?: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!blob) {
      setUrl("");
      return;
    }
    const next = URL.createObjectURL(blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [blob]);
  const source = url || src || "";
  if (!source) return null;
  return <img alt="Hoja que acabás de tomar" className={fill ? "aa4-fill-photo" : "aa4-photo"} src={source} loading="lazy" decoding="async" />;
}

function ago(iso: string): string {
  const days = Math.round((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return "hoy";
  if (days === 1) return "ayer";
  return `hace ${days} días`;
}

function shortDate(iso: string): string {
  const date = new Date(iso);
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

function percent(scan: Scan): number {
  return Math.round((scan.confidence ?? 0) * 100);
}

function confidenceText(scan: Scan): string {
  return scan.confidence === null ? "" : `${percent(scan)} %`;
}

function lightWord(light: Light): string {
  if (light === "ok") return "SANA";
  if (light === "watch") return "VIGILAR";
  if (light === "act") return "ACTUAR";
  return "EN ESPERA";
}

function geoLabel(pref: GeoPref): string {
  return pref === "allow" ? "Permitido por vos" : pref === "deny" ? "No se guarda" : "Sin decidir";
}

function hasGeo(scan: Scan): boolean {
  return validGeo({ lat: scan.lat ?? undefined, lon: scan.lon ?? undefined });
}

function mapUrl(scan: Scan): string {
  if (!hasGeo(scan)) return "";
  return mapsLink({ lat: scan.lat as number, lon: scan.lon as number });
}

function readVista(): Vista | null {
  if (typeof window === "undefined") return null;
  const value = new URLSearchParams(window.location.search).get("vista");
  const allowed: Vista[] = ["inicio", "camara", "analizando", "analizando-1", "analizando-3", "resultado", "resultado-sana", "resultado-dudoso", "cosechas", "parcela", "ubicacion", "ajustes", "bienvenida"];
  return allowed.includes(value as Vista) ? (value as Vista) : null;
}

function demoScan(kind: "resultado" | "resultado-sana" | "resultado-dudoso"): Scan {
  const roya = kind !== "resultado-sana";
  return {
    id: -1,
    farmId: -1,
    plotId: -1,
    status: "listo",
    className: roya ? "Rust" : "Healthy",
    label: roya ? "Roya" : "Sana",
    light: roya ? "act" : "ok",
    confidence: kind === "resultado" ? 0.82 : kind === "resultado-sana" ? 0.91 : 0.48,
    today: infoFor(roya ? "Rust" : "Healthy").today,
    days: roya ? 7 : 14,
    createdAt: "2026-12-03T15:00:00.000Z",
    reminderAt: null,
    example: true,
    parentId: null,
    note: "EJEMPLO",
    alts: roya ? [{ label: "Ojo pardo", pct: 11 }] : [],
    lat: 14.657,
    lon: -90.819,
    accuracyM: 12,
    capturedAt: "2026-12-03T15:00:00.000Z",
  };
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
  const [slow, setSlow] = useState(false);
  const [beanOn, setBeanOn] = useState(false);
  const [leafKey, setLeafKey] = useState(0);
  const [name, setName] = useState("");
  const [nameDraft, setNameDraft] = useState("");
  const [geoConsent, setGeoConsent] = useState<GeoConsent>("ask");
  const [geoOpen, setGeoOpen] = useState(false);
  const [geoState, setGeoState] = useState("Sin decidir");
  const [pendingCapture, setPendingCapture] = useState<(() => void) | null>(null);
  const [cosechasView, setCosechasView] = useState<"parcelas" | "historial">("parcelas");
  const [historyView, setHistoryView] = useState<"semana" | "antes">("semana");
  const [detailPlot, setDetailPlot] = useState<number | null>(null);
  const [vista, setVista] = useState<Vista | null>(null);
  const [vistaDemoReady, setVistaDemoReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const leafTimer = useRef<number | null>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const shutterRef = useRef<HTMLInputElement>(null);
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
    streamRef.current?.getTracks().forEach((track) => track.stop());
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
    setName(map.name ?? "");
    const pref = parseGeoPref(map[GEO_PREF_KEY]);
    setGeoConsent(pref);
    setGeoState(geoLabel(pref));
    return map;
  }, []);

  useEffect(() => {
    let live = true;
    (async () => {
      const map = await reload();
      if (!live) return;
      const liteThere = await liteFileExists().catch(() => false);
      if (map.modelTier !== "full" && map.modelTier !== "lite") {
        // Con el modelo liviano publicado (≈4 MB) es el que se ofrece por defecto; el completo (≈48 MB) se elige en Ajustes.
        const suggested = liteThere ? "lite" : await suggestTier();
        await getDb().meta.put({ key: "modelTier", value: suggested });
        setTier(suggested);
      }
      setTab("scan");
      setLiteReady(liteThere);
      setReady(true);
      setOnline(navigator.onLine);
      const forced = readVista();
      if (forced) {
        setVista(forced);
        if (forced !== "bienvenida" && forced !== "camara" && forced !== "ubicacion") {
          await loadDemo();
          const demoMap = await reload();
          if (!live) return;
          if (!demoMap.name) setName("Emerson");
        }
        if (forced === "camara") setTab("guide");
        if (forced === "cosechas") setTab("cafe");
        if (forced === "ajustes") setTab("settings");
        if (forced === "bienvenida") {
          setOnStep(1);
          setTab("ask");
        }
        if (forced === "ubicacion") setGeoOpen(true);
        if (forced === "resultado" || forced === "resultado-sana" || forced === "resultado-dudoso") {
          setActive(demoScan(forced));
          setReviewing(false);
          setTab("result");
        }
        if (forced === "analizando" || forced === "analizando-1" || forced === "analizando-3") {
          setActive(demoScan("resultado"));
          setReviewing(true);
          setStepTick(forced === "analizando-1" ? 0 : forced === "analizando-3" ? 4 : 1);
          setTab("result");
        }
        if (forced === "parcela") {
          const db = getDb();
          const first = await db.plots.toArray();
          setDetailPlot(first[0]?.id ?? null);
          setTab("more");
        }
        setVistaDemoReady(true);
      }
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

  useEffect(() => {
    if (tab !== "guide" || cam !== "ok") return;
    if (videoRef.current && streamRef.current) videoRef.current.srcObject = streamRef.current;
  }, [cam, tab]);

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

  function requestCapture(action: () => void) {
    if (!shouldAskConsent(geoConsent)) {
      action();
      return;
    }
    setPendingCapture(() => action);
    setGeoOpen(true);
  }

  async function decideGeo(decision: Exclude<GeoConsent, "ask">) {
    await setGeoPref(decision);
    setGeoConsent(decision);
    setGeoState(geoLabel(decision));
    setGeoOpen(false);
    const action = pendingCapture;
    setPendingCapture(null);
    action?.();
  }

  async function startScan(follow?: number) {
    setParentId(follow ?? null);
    setNote("");
    setBeanOn(true);
    window.setTimeout(() => setBeanOn(false), 400);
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
    }
  }

  useEffect(() => {
    if (!reviewing || vista?.startsWith("analizando")) return;
    // Fases del grano (SPEC §A3): 1 preparar (500 ms) → 2 modelo → 3 consejos → maduro. Las fases 3 y 4 las marca analyze().
    setStepTick(0);
    setSlow(false);
    const a = window.setTimeout(() => setStepTick((t) => Math.max(t, 1)), 500);
    const b = window.setTimeout(() => setSlow(true), 6000);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [reviewing, vista]);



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
    // Ubicación (lib/location-store): nunca bloquea; la foto se guarda ya y las coordenadas llegan después.
    const geoPending = captureGeoForScan();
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
    void geoPending.then((fields) => (fields.lat !== null ? db.scans.update(id, fields).then(() => undefined) : undefined)).catch(() => undefined);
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
          confidence: hit.top[0] ? hit.top[0].pct / 100 : null,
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
    if (waited < 1800) await new Promise((resolve) => setTimeout(resolve, 1800 - waited));
    setStepTick(3); // 75 → 100 % en 400 ms
    await new Promise((resolve) => setTimeout(resolve, 450));
    setStepTick(4); // madura: café → cereza
    await new Promise((resolve) => setTimeout(resolve, 750));
    setReviewing(false);
  }

  function speak(scan: Scan) {
    if (!voice || !window.speechSynthesis) return;
    const utter = new SpeechSynthesisUtterance(voiceLine(scan.label, scan.today));
    utter.lang = "es-GT";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  }

  async function addPlace(nameValue: string) {
    const db = getDb();
    const farmId = await db.farms.add({
      name: nameValue,
      department: "Por anotar",
      municipality: "",
      location: "",
      areaHa: null,
      description: "",
      createdAt: new Date().toISOString(),
    });
    const id = await db.plots.add({
      farmId,
      name: nameValue,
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
  const activeNav: "inicio" | "cosechas" | "ajustes" = tab === "cafe" || tab === "history" || tab === "more" ? "cosechas" : tab === "settings" ? "ajustes" : "inicio";
  const activePlot = plots.find((plot) => plot.id === active?.plotId);
  const activeFarm = farms.find((farm) => farm.id === active?.farmId);
  const detail = plots.find((plot) => plot.id === detailPlot) ?? null;
  const detailFarm = farms.find((farm) => farm.id === detail?.farmId);
  const detailScans = detail ? scans.filter((scan) => scan.plotId === detail.id) : [];
  const activeTips = active ? tipsFor(active.className ?? (active.light === "wait" ? "wait" : null)) : [];
  const shownTips = active?.light === "wait" ? activeTips : activeTips.slice(0, 3);
  const lowConfidence = active?.confidence !== null && active?.confidence !== undefined && active.confidence < 0.6;
  const expertDelay = 400 + shownTips.length * 160 + 200;
  const now = new Date();
  const dateLine = `${DAYS[now.getDay()]} ${now.getDate()} DE ${MONTHS_LONG[now.getMonth()].toUpperCase()}`;
  const selectedPlotLabel = plots.find((plot) => plot.id === plotId)?.name ?? plots[0]?.name;
  const monthBars = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    return { label: MONTHS[date.getMonth()], count: detailScans.filter((scan) => scan.createdAt.startsWith(key)).length };
  });
  const maxMonth = Math.max(1, ...monthBars.map((bar) => bar.count));
  const weekAgo = Date.now() - 7 * 86400000;
  const agendaScans = shownHistory.filter((scan) => historyView === "semana" ? new Date(scan.createdAt).getTime() >= weekAgo || scan.example : new Date(scan.createdAt).getTime() < weekAgo || scan.example);

  function openScan(scan: Scan) {
    setActive(scan);
    setReviewing(false);
    setTab("result");
  }

  function openPlot(id: number) {
    setDetailPlot(id);
    setPlotId(id);
    setTab("more");
  }

  function geoRow(scan: Scan) {
    if (!hasGeo(scan)) return null;
    return (
      <div className="aa4-geo-row">
        <MapPin size={16} strokeWidth={1.9} aria-hidden="true" />
        <span>Ubicación guardada{scan.accuracyM != null ? ` · ±${Math.round(scan.accuracyM)} m` : ""}</span>
        {online ? (
          <a href={mapUrl(scan)} target="_blank" rel="noreferrer">Ver en el mapa</a>
        ) : (
          <span className="aa4-geo-off">Se ve cuando haya señal</span>
        )}
      </div>
    );
  }

  function agenda(scan: Scan) {
    const date = new Date(scan.createdAt);
    return (
      <button type="button" className="aa4-agenda" key={scan.id} onClick={() => openScan(scan)}>
        <span className="aa4-agenda-date">
          <strong>{date.getDate()}</strong>
          <small>{MONTHS[date.getMonth()]}</small>
        </span>
        <span className="aa4-agenda-copy">
          <strong>{scan.label}</strong>
          <small>{[confidenceText(scan), `${scan.today.length} consejos`].filter(Boolean).join(" · ")}</small>
          {hasGeo(scan) ? <small className="aa4-agenda-geo"><MapPin size={14} strokeWidth={1.9} aria-hidden="true" />Con ubicación</small> : null}
        </span>
        <Chip tone={scan.light === "wait" ? "neutral" : scan.light}>{lightWord(scan.light)}</Chip>
      </button>
    );
  }

  if (!ready || (vista && !vistaDemoReady && vista !== "bienvenida" && vista !== "camara" && vista !== "ubicacion")) {
    return (
      <div className="aa4">
        <p className="aa4-loading">Cargando tu café…</p>
      </div>
    );
  }

  return (
    <div id="app-root" className="aa4">
      <input ref={galleryRef} className="aa4-sr-only" type="file" accept="image/*" onChange={(e) => onPhoto(e.target.files?.[0])} />
      <input ref={shutterRef} className="aa4-sr-only" type="file" accept="image/*" capture="environment" onChange={(e) => onPhoto(e.target.files?.[0])} />

      {tab !== "guide" && tab !== "ask" && tab !== "named" && tab !== "mode" ? (
        <header className="aa4-head">
          <span className="aa4-brand"><Logo compact size={24} priority /></span>
          <span className={online ? "aa4-online" : "aa4-online is-off"}>
            <i aria-hidden="true" />
            {online ? "Con señal" : "Sin señal"}
          </span>
        </header>
      ) : null}

      <main className={navHidden ? "aa4-main aa4-main-flush" : "aa4-main"}>
        {tab === "ask" && (
          <section className="aa4-screen aa4-onboarding">
            <StepBar step={onStep} total={3} />
            {onStep === 1 ? (
              <>
                <figure className="aa4-onboarding-photo">
                  <img src="/photos/r4/hero-roya-kiambu-768.webp" alt="Hoja de café con manchas de roya" width={768} height={512} decoding="async" />
                  <span className="aa4-onboarding-logo"><Logo compact size={22} tone="dark" priority /></span>
                </figure>
                <div className="aa4-onboarding-copy is-top">
                  <h1>Hola. Revisemos tu café.</h1>
                  <p>Con una foto de la hoja te decimos qué puede tener y qué hacer hoy.</p>
                </div>
                <NextButton onClick={() => setOnStep(2)}>Seguir</NextButton>
              </>
            ) : null}
            {onStep === 2 ? (
              <>
                <button type="button" className="aa4-back" onClick={() => setOnStep(1)}><ArrowLeft size={18} aria-hidden="true" />Atrás</button>
                <div className="aa4-onboarding-copy">
                  <h1>¿Cómo es tu cafetal?</h1>
                </div>
                <div className="aa4-options">
                  <OptionCard name="cafetal" value="parcela" checked={pick === "no"} onChange={() => setPick("no")} icon={<AaIcon name="cosechas" size={26} />} title="Una parcela" subtitle="Tengo un terreno pequeño" />
                  <OptionCard name="cafetal" value="fincas" checked={pick === "si"} onChange={() => setPick("si")} icon={<MapPinned size={24} strokeWidth={1.9} />} title="Una finca con parcelas" subtitle="Quiero ordenarlo por partes" />
                </div>
                <NextButton disabled={!pick} onClick={() => setOnStep(3)}>Seguir</NextButton>
              </>
            ) : null}
            {onStep === 3 ? (
              <>
                <div className="aa4-row-between">
                  <button type="button" className="aa4-back" onClick={() => setOnStep(2)}><ArrowLeft size={18} aria-hidden="true" />Atrás</button>
                  <button type="button" className="aa4-text-btn" onClick={() => chooseMode(pick === "si" ? "fincas" : "parcela")}>Saltar</button>
                </div>
                <div className="aa4-onboarding-copy">
                  <h1>¿Cómo te llamamos?</h1>
                  <label className="aa4-field-label">
                    Tu nombre
                    <input className="aa4-field" value={nameDraft} onChange={(event) => setNameDraft(event.target.value)} placeholder="Escribí tu nombre" autoComplete="name" />
                  </label>
                </div>
                <NextButton onClick={async () => {
                  const clean = nameDraft.trim();
                  if (clean) {
                    await getDb().meta.put({ key: "name", value: clean });
                    setName(clean);
                  }
                  await chooseMode(pick === "si" ? "fincas" : "parcela");
                }}>Empezar</NextButton>
              </>
            ) : null}
          </section>
        )}

        {tab === "named" && (
          <section className="aa4-screen">
            <StepBar step={3} total={3} />
            <h1>¿Cómo se llama?</h1>
            <input className="aa4-field" value={farmName} onChange={(e) => setFarmName(e.target.value)} placeholder="Nombre de tu finca o parcela" />
            <Segmented value={farmSize} label="Tamaño de la finca" options={[{ value: "Chica", label: "Chica" }, { value: "Mediana", label: "Mediana" }, { value: "Grande", label: "Grande" }]} onChange={setFarmSize} />
            <NextButton disabled={!farmName.trim()} onClick={async () => {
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
            }}>Guardar mi lote</NextButton>
            <button type="button" className="aa4-text-btn" onClick={() => chooseMode("parcela")}>Saltar</button>
          </section>
        )}

        {tab === "mode" && (
          <section className="aa4-screen">
            <h1>¿Una parcela o varias fincas?</h1>
            <div className="aa4-options">
              <OptionCard name="mode" value="parcela" checked={mode === "parcela"} onChange={() => void chooseMode("parcela")} icon={<AaIcon name="cosechas" size={26} />} title="Tengo mi parcela" subtitle="Una sola hoja de ruta. Menos botones." />
              <OptionCard name="mode" value="fincas" checked={mode === "fincas"} onChange={() => void chooseMode("fincas")} icon={<MapPinned size={24} strokeWidth={1.9} />} title="Manejo varias fincas" subtitle="Elegís de qué finca es la hoja." />
            </div>
            <button type="button" className="aa4-text-btn" onClick={() => goTab("scan")}>Volver</button>
          </section>
        )}

        {tab === "model" && (
          <section className="aa4-screen">
            <Eyebrow>MODELO EN EL TELÉFONO</Eyebrow>
            <h1>{tier === "full" ? "Modelo completo" : "Modelo ligero"}</h1>
            <p className="aa4-sub">
              {tier === "full"
                ? `Pesa ${mbLabel(FULL_BYTES)}. Se baja una vez. Después la hoja se mira sin señal.`
                : liteReady
                  ? `Pesa cerca de ${mbLabel(LITE_BYTES)}. Es más chico y un poco menos fino.`
                  : "El modelo ligero todavía no está. La foto espera y el servidor la mira cuando hay señal."}
            </p>
            {progress > 0 && progress < 1 ? (
              <div className="aa4-block">
                <p>Bajando… {Math.round(progress * (tier === "full" ? FULL_BYTES : LITE_BYTES) / (1024 * 1024))} MB</p>
                <div className="aa4-track"><div style={{ transform: `scaleX(${progress})` }} /></div>
              </div>
            ) : null}
            {tier === "full" || liteReady ? (
              <NextButton onClick={() => {
                setProgress(0.01);
                downloadModel(tier, setProgress).then(async () => {
                  await getDb().meta.put({ key: "modelReady", value: "1" });
                  await getDb().meta.put({ key: "modelTier", value: tier });
                  setModelReady(true);
                  goTab("settings");
                }).catch(() => setProgress(0));
              }}>Bajar {tier === "full" ? mbLabel(FULL_BYTES) : mbLabel(LITE_BYTES)}</NextButton>
            ) : (
              <NextButton onClick={async () => {
                await getDb().meta.put({ key: "modelReady", value: "1" });
                await getDb().meta.put({ key: "modelTier", value: "lite" });
                setModelReady(true);
                goTab("settings");
              }}>Seguir sin bajar nada</NextButton>
            )}
            <button type="button" className="aa4-text-btn" onClick={() => goTab("settings")}>Volver a Ajustes</button>
          </section>
        )}

        {tab === "scan" && (
          <section className="aa4-screen aa4-home">
            <div className="aa4-greeting">
              <p>{dateLine}</p>
              <h1>{name ? `Hola, ${name}` : "Hola"}</h1>
            </div>
            <button type="button" className={beanOn ? "aa4-scan-card is-on" : "aa4-scan-card"} onClick={() => requestCapture(() => void startScan())}>
              <span className="aa4-scan-icon"><AaIcon name="escanear" size={34} /></span>
              <strong>Escanear una hoja</strong>
              <span>Funciona sin señal</span>
            </button>
            <button type="button" className="aa4-gallery-link" onClick={() => requestCapture(() => galleryRef.current?.click())}>Subir una foto de la galería</button>

            {!modelReady && !hintOff ? (
              <div className="aa4-model-hint">
                <p>Para revisar sin señal, bajá el revisor ({mbLabel(tier === "full" ? FULL_BYTES : LITE_BYTES)}, una vez).</p>
                <div>
                  <button type="button" className="aa4-btn aa4-btn-line" onClick={() => setTab("model")}>Bajar</button>
                  <button type="button" className="aa4-text-btn" onClick={async () => {
                    setHintOff(true);
                    await getDb().meta.put({ key: "modelHint", value: "0" });
                  }}>Ahora no</button>
                </div>
              </div>
            ) : null}

            <Eyebrow as="h2">ÚLTIMAS REVISIONES</Eyebrow>
            <div className="aa4-list">
              {scans.slice(0, 3).map((scan) => (
                <ListRow
                  key={scan.id}
                  label={plots.find((plot) => plot.id === scan.plotId)?.name ?? "SIN PARCELA"}
                  title={scan.label}
                  meta={[ago(scan.createdAt), confidenceText(scan), scan.example ? "EJEMPLO" : ""].filter(Boolean).join(" · ")}
                  thumb={scan.example ? demoPhoto(scan.className) : undefined}
                  icon={!scan.example ? <Images size={20} strokeWidth={1.9} /> : undefined}
                  trailing={<Chip tone={scan.light === "wait" ? "neutral" : scan.light}>{lightWord(scan.light)}</Chip>}
                  onClick={() => openScan(scan)}
                />
              ))}
            </div>
            {!latest ? <p className="aa4-empty">Todavía no revisaste ninguna hoja.</p> : null}

            <Eyebrow as="h2" count={plots.length}>TUS PARCELAS</Eyebrow>
            <div className="aa4-list">
              {plots.slice(0, 3).map((plot) => {
                const last = scans.find((scan) => scan.plotId === plot.id);
                return (
                  <ListRow
                    key={plot.id}
                    label={farms.find((farm) => farm.id === plot.farmId)?.name ?? "MI CAFETAL"}
                    title={plot.name}
                    meta={last ? `Última revisión: ${shortDate(last.createdAt)}` : "Sin revisiones"}
                    icon={<MapPinned size={20} strokeWidth={1.9} />}
                    onClick={() => plot.id && openPlot(plot.id)}
                  />
                );
              })}
            </div>
            {farms.length === 0 ? (
              <button type="button" className="aa4-text-btn aa4-register" onClick={() => { setOnStep(1); setTab("ask"); }}>Registrá tu lote (opcional)</button>
            ) : null}
          </section>
        )}

        {tab === "guide" && cam === "unknown" && vista !== "camara" && (
          <p className="aa4-loading aa4-loading-dark">Abriendo la cámara…</p>
        )}

        {tab === "guide" && cam === "no" && vista !== "camara" && (
          <section className="aa4-screen">
            <Cloud size={48} strokeWidth={1.9} />
            <h1>No hay cámara ahora</h1>
            <p className="aa4-sub">Podés subir una foto de la galería. Una hoja, de cerca, con luz.</p>
            <button type="button" className="aa4-btn aa4-btn-ink" onClick={() => galleryRef.current?.click()}>Subir foto de la galería</button>
            <button type="button" className="aa4-text-btn" onClick={() => goTab("scan")}>Volver</button>
          </section>
        )}

        {tab === "guide" && (cam === "ok" || vista === "camara") && (
          <Viewfinder
            videoRef={videoRef}
            plotLabel={selectedPlotLabel}
            onClose={() => {
              streamRef.current?.getTracks().forEach((track) => track.stop());
              goTab("scan");
            }}
            onGallery={() => galleryRef.current?.click()}
            onShutter={() => requestCapture(() => shutterRef.current?.click())}
          />
        )}

        {tab === "place" && (
          <section className="aa4-screen">
            <h1>¿De dónde es la hoja?</h1>
            <div className="aa4-list">
              {plots.map((plot) => (
                <ListRow
                  key={plot.id}
                  icon={<MapPinned size={20} strokeWidth={1.9} />}
                  label={farms.find((f) => f.id === plot.farmId)?.name}
                  title={plot.name}
                  onClick={() => {
                    const photo = (window as Window & { __photo?: Blob }).__photo;
                    if (photo && plot.id) void saveScan(plot.id, photo);
                  }}
                />
              ))}
            </div>
            <label className="aa4-field-label">
              Otra
              <input className="aa4-field" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Nombre" />
            </label>
            <NextButton disabled={!newName.trim()} onClick={() => addPlace(newName.trim())}>Guardar y seguir</NextButton>
            <button type="button" className="aa4-text-btn" onClick={() => goTab("scan")}>Volver</button>
          </section>
        )}

        {tab === "result" && active && reviewing && (
          <section className="aa4-screen aa4-analyzing" aria-live="polite">
            <h1 className="aa4-sr-only">Revisando tu hoja</h1>
            <ScanLinePhoto scan={active} />
            <BeanLoader phase={stepTick === 0 ? 1 : stepTick < 3 ? 2 : 3} done={stepTick >= 4} slow={slow && stepTick < 3} />
          </section>
        )}

        {tab === "result" && active && !reviewing && active.light === "wait" && (
          <section className="aa4-screen">
            <div className="aa4-result-photo"><Photo blob={active.blob} src={active.example ? demoPhoto(active.className) : undefined} /></div>
            <Cloud size={36} strokeWidth={1.9} />
            <h1>En espera</h1>
            <p className="aa4-sub">La foto quedó guardada. La miramos cuando haya señal.</p>
            <p className="aa4-foot">{online ? "Hay señal: estamos pidiendo una segunda opinión." : "No hay señal en este momento."}</p>
            <TipList tips={tipsFor("wait")} baseDelay={0} />
            <button type="button" className="aa4-btn aa4-btn-ink" onClick={() => requestCapture(() => void startScan())}>Escanear otra</button>
            <button type="button" className="aa4-text-btn" onClick={() => goTab("cafe")}>Ver mis cosechas</button>
            <p className="aa4-foot">No reemplaza al técnico.</p>
          </section>
        )}

        {tab === "result" && active && !reviewing && active.light !== "wait" && (
          <section className="aa4-screen aa4-result">
            <div className="aa4-result-photo aa4-reveal" style={{ animationDelay: "0ms" }}>
              <Photo blob={active.blob} src={active.example || !active.blob ? demoPhoto(active.className) : undefined} />
              <span className="aa4-photo-chip">{activePlot?.name ?? "Lote de arriba"}{active.example ? " · EJEMPLO" : ""}</span>
            </div>
            <div className="aa4-diagnosis aa4-reveal" style={{ animationDelay: "200ms" }}>
              <Eyebrow>RESULTADO</Eyebrow>
              <div className="aa4-diagnosis-head">
                <h1>{active.label}</h1>
                <ConfidenceRing value={percent(active)} />
              </div>
              {lowConfidence ? <p className="aa4-low">No estamos tan seguros. Sacá otra foto con más luz.</p> : null}
              <div className="aa4-semaforo-line">
                <Semaforo light={active.light} />
                <span>Revisá de nuevo en {active.days} días</span>
              </div>
              {active.alts && active.alts.length > 0 ? (
                <p className="aa4-alts">También podría ser: {active.alts.slice(0, 2).map((alt) => `${alt.label} ${alt.pct} %`).join(" · ")}</p>
              ) : null}
              {lowConfidence ? <button type="button" className="aa4-btn aa4-btn-line" onClick={() => requestCapture(() => void startScan(active.id))}>Sacar otra foto</button> : null}
            </div>
            <div className="aa4-result-tips">
              <div className="aa4-reveal" style={{ animationDelay: "400ms" }}>
                <Eyebrow as="h2" count={shownTips.length}>QUÉ HACER HOY</Eyebrow>
              </div>
              <TipList tips={shownTips} baseDelay={400} />
            </div>
            {active.light === "act" && (active.confidence ?? 0) >= 0.7 ? <ExpertNote delay={expertDelay} /> : null}
            {geoRow(active)}
            <div className="aa4-result-actions">
              <button type="button" className="aa4-btn aa4-btn-save" onClick={() => goTab(farms.length ? "cafe" : "place")}>Guardar en mi parcela</button>
              <button type="button" className="aa4-listen" onClick={() => speak(active)}><Volume2 size={20} strokeWidth={1.9} aria-hidden="true" />Escuchar consejos</button>
            </div>
            <p className="aa4-foot">No reemplaza al técnico.</p>
          </section>
        )}

        {(tab === "cafe" || tab === "history") && (
          <section className="aa4-screen">
            <h1>Mis cosechas</h1>
            <Segmented
              value={cosechasView}
              label="Vista de mis cosechas"
              options={[{ value: "parcelas", label: "Parcelas" }, { value: "historial", label: "Historial" }]}
              onChange={setCosechasView}
            />
            {cosechasView === "parcelas" ? (
              <>
                {farms.map((farm) => {
                  const ownPlots = plots.filter((plot) => plot.farmId === farm.id);
                  return (
                    <section className="aa4-farm-group" key={farm.id}>
                      <Eyebrow as="h2">{`${farm.name} · ${ownPlots.length} PARCELAS`.toUpperCase()}</Eyebrow>
                      {ownPlots.map((plot) => {
                        const last = scans.find((scan) => scan.plotId === plot.id);
                        return (
                          <ListRow
                            key={plot.id}
                            thumb={last ? (last.example ? demoPhoto(last.className) : DEMO_PHOTO) : undefined}
                            icon={!last ? <MapPinned size={20} strokeWidth={1.9} /> : undefined}
                            label={(plot.variety || "SIN VARIEDAD").toUpperCase()}
                            title={plot.name}
                            meta={last ? `Última revisión: ${shortDate(last.createdAt)} · ${last.label}` : "Sin revisiones"}
                            trailing={last ? <i className={`aa4-plot-dot aa4-plot-dot-${last.light}`} aria-label={lightWord(last.light)} /> : undefined}
                            onClick={() => plot.id && openPlot(plot.id)}
                          />
                        );
                      })}
                    </section>
                  );
                })}
                {cards.length === 0 ? <p className="aa4-empty">Todavía no hay fincas. Escaneá la primera hoja o registrá tu lote.</p> : null}
                <button type="button" className="aa4-btn aa4-btn-cafe" onClick={() => setTab(farms.length ? "named" : "ask")}><Plus size={20} strokeWidth={1.9} aria-hidden="true" />Nueva parcela</button>
              </>
            ) : (
              <>
                <Segmented value={historyView} label="Periodo del historial" options={[{ value: "semana", label: "Esta semana" }, { value: "antes", label: "Antes" }]} onChange={setHistoryView} />
                <div className="aa4-filter-row">
                  <button type="button" className={farmFilter === "all" ? "aa4-filter is-on" : "aa4-filter"} onClick={() => setFarmFilter("all")}>Todas</button>
                  {farms.map((farm) => (
                    <button key={farm.id} type="button" className={farmFilter === farm.id ? "aa4-filter is-on" : "aa4-filter"} onClick={() => setFarmFilter(farm.id!)}>{farm.name}</button>
                  ))}
                </div>
                <div className="aa4-agenda-list">
                  {agendaScans.map(agenda)}
                </div>
                {agendaScans.length === 0 ? <p className="aa4-empty">No hay hojas con este filtro.</p> : null}
              </>
            )}
          </section>
        )}

        {tab === "more" && detail && (
          <section className="aa4-screen aa4-plot-detail">
            <button type="button" className="aa4-back" onClick={() => goTab("cafe")}><ArrowLeft size={18} aria-hidden="true" />Atrás</button>
            <Eyebrow>{detailFarm?.name.toUpperCase() ?? "MI FINCA"}</Eyebrow>
            <h1>{detail.name}</h1>
            <p className="aa4-plot-meta">
              {detail.areaHa ? `${String(detail.areaHa).replace(".", ",")} ha` : "Área por anotar"}
              {detail.altitude ? ` · ${detail.altitude.toLocaleString("es-GT")} m` : ""}
              {detail.variety ? ` · ${detail.variety}` : ""}
            </p>
            <button type="button" className="aa4-btn aa4-btn-cafe" onClick={() => {
              setPlotId(detail.id ?? null);
              requestCapture(() => void startScan());
            }}><AaIcon name="escanear" size={22} />Escanear esta parcela</button>
            <Eyebrow as="h2">REVISIONES POR MES</Eyebrow>
            <div className="aa4-month-chart" aria-label="Revisiones por mes">
              {monthBars.map((bar) => (
                <div className="aa4-month-col" key={bar.label}>
                  <span className="aa4-month-value">{bar.count || ""}</span>
                  <span className="aa4-month-track">
                    <i className={bar.count ? "has-value" : ""} style={{ transform: `scaleY(${bar.count ? Math.max(0.08, bar.count / maxMonth) : 0.04})` }} />
                  </span>
                  <small>{bar.label}</small>
                </div>
              ))}
            </div>
            <div className="aa4-legend">
              <span><i className="aa4-plot-dot aa4-plot-dot-ok" />Sana</span>
              <span><i className="aa4-plot-dot aa4-plot-dot-watch" />Vigilar</span>
              <span><i className="aa4-plot-dot aa4-plot-dot-act" />Actuar</span>
            </div>
            <Eyebrow as="h2" count={detailScans.length}>REVISIONES</Eyebrow>
            <div className="aa4-agenda-list">{detailScans.map(agenda)}</div>
            {detailScans.length === 0 ? <p className="aa4-empty">Todavía no revisaste esta parcela.</p> : null}
          </section>
        )}

        {tab === "settings" && (
          <section className="aa4-screen aa4-settings">
            <h1>Ajustes</h1>
            <Eyebrow as="h2">MODELO</Eyebrow>
            <div className="aa4-options">
              <OptionCard name="tier" value="full" checked={tier === "full"} onChange={() => {
                setTier("full");
                void (async () => {
                  await getDb().meta.put({ key: "modelTier", value: "full" });
                  await getDb().meta.put({ key: "modelTierManual", value: "1" });
                  await getDb().meta.put({ key: "modelReady", value: "0" });
                  setModelReady(false);
                  setProgress(0);
                  setTab("model");
                })();
              }} icon={<CloudDownload size={24} strokeWidth={1.9} />} title={`Completo · ${mbLabel(FULL_BYTES)}`} subtitle={modelReady && tier === "full" ? "Listo en el teléfono" : "Se baja una vez"} />
              <OptionCard name="tier" value="lite" checked={tier === "lite"} onChange={() => {
                setTier("lite");
                void (async () => {
                  await getDb().meta.put({ key: "modelTier", value: "lite" });
                  await getDb().meta.put({ key: "modelTierManual", value: "1" });
                  await getDb().meta.put({ key: "modelReady", value: "0" });
                  setModelReady(false);
                  setProgress(0);
                  setTab("model");
                })();
              }} icon={<Download size={24} strokeWidth={1.9} />} title={`Ligero · ${mbLabel(LITE_BYTES)}`} subtitle={liteReady ? "Más chico y un poco menos fino" : "El modelo ligero todavía no está"} />
            </div>

            <Eyebrow as="h2">UBICACIÓN</Eyebrow>
            <label className="aa4-switch-row">
              <span>
                <strong>Guardar dónde tomo cada foto</strong>
                <small>{geoState}</small>
              </span>
              <input className="aa4-switch" type="checkbox" checked={geoConsent === "allow"} onChange={async (event) => {
                if (shouldAskConsent(geoConsent)) {
                  setGeoOpen(true); // primera vez: explicamos antes de pedir el permiso del navegador
                  return;
                }
                const decision: Exclude<GeoConsent, "ask"> = event.target.checked ? "allow" : "deny";
                await setGeoPref(decision);
                setGeoConsent(decision);
                setGeoState(geoLabel(decision));
              }} />
            </label>
            <button type="button" className="aa4-text-btn aa4-align-left" onClick={() => setGeoOpen(true)}>Por qué la pedimos</button>

            <Eyebrow as="h2">DATOS</Eyebrow>
            <div className="aa4-list">
              <ListRow icon={<Upload size={20} strokeWidth={1.9} />} title="Exportar copia" meta="Guardá un respaldo en tu teléfono" onClick={() => void exportFile()} />
              <ListRow icon={<Download size={20} strokeWidth={1.9} />} title="Meter respaldo" meta="Restaurá una copia guardada" onClick={() => document.getElementById("aa4-backup")?.click()} />
              <input id="aa4-backup" className="aa4-sr-only" type="file" accept=".agroalerta,application/json" onChange={(e) => importFile(e.target.files?.[0])} />
              <ListRow icon={<Database size={20} strokeWidth={1.9} />} title="Cargar ejemplo" meta="Datos inventados rotulados EJEMPLO" onClick={() => loadDemo().then(() => reload())} />
              <ListRow icon={<Trash2 size={20} strokeWidth={1.9} />} title="Quitar ejemplo" meta="Borra solo los datos de muestra" onClick={() => clearDemo().then(() => reload())} />
            </div>

            <Eyebrow as="h2">VOZ</Eyebrow>
            <label className="aa4-switch-row">
              <span><strong>Voz al escuchar</strong><small>Leé los consejos en voz alta</small></span>
              <input className="aa4-switch" type="checkbox" checked={voice} onChange={async (e) => {
                setVoice(e.target.checked);
                await getDb().meta.put({ key: "voice", value: e.target.checked ? "1" : "0" });
              }} />
            </label>

            <Eyebrow as="h2">FINCAS</Eyebrow>
            {farms.map((farm) => (
              <article className="aa4-farm-settings" key={farm.id}>
                <strong>{farm.name}</strong>
                <p>{farm.department} {farm.municipality}</p>
                <label className="aa4-field-label">
                  Cambiar nombre
                  <input className="aa4-field" defaultValue={farm.name} onBlur={async (e) => {
                    const nextName = e.target.value.trim();
                    if (!nextName || nextName === farm.name || !farm.id) return;
                    await getDb().farms.update(farm.id, { name: nextName });
                    await reload();
                  }} />
                </label>
                <ul>
                  {plots.filter((p) => p.farmId === farm.id).map((plot) => (
                    <li key={plot.id}>{plot.name}{plot.variety ? ` · ${plot.variety}` : ""}</li>
                  ))}
                </ul>
                <button type="button" className="aa4-text-btn aa4-align-left" onClick={async () => {
                  if (!farm.id) return;
                  const db = getDb();
                  await db.scans.where("farmId").equals(farm.id).delete();
                  await db.plots.where("farmId").equals(farm.id).delete();
                  await db.farms.delete(farm.id);
                  await reload();
                }}>Quitar finca</button>
              </article>
            ))}
            {farms.length === 0 ? <p className="aa4-empty">Todavía no hay fincas registradas.</p> : null}

            <Eyebrow as="h2">ACERCA</Eyebrow>
            <div className="aa4-list">
              <ListRow icon={<ShieldCheck size={20} strokeWidth={1.9} />} title="Términos y privacidad" href="/terminos" />
              <ListRow icon={<FileText size={20} strokeWidth={1.9} />} title="Informe del modelo" href="/docs/model-report.md" />
              <ListRow icon={<Info size={20} strokeWidth={1.9} />} title="Versión" meta="AgroAlerta R4" />
            </div>
            <p className="aa4-foot">Hecho con ayuda de herramientas de IA. Equipo del Hackathon Build and Pitch 2026, UVG. Emerson Sontay y HoE18adk.</p>
          </section>
        )}
      </main>

      {!navHidden ? (
        <BottomNav
          active={activeNav}
          onNav={(next) => goTab(next === "inicio" ? "scan" : next === "cosechas" ? "cafe" : "settings")}
          onScan={() => requestCapture(() => void startScan())}
        />
      ) : null}

      <LocationConsent open={geoOpen} onAccept={() => void decideGeo("allow")} onDecline={() => void decideGeo("deny")} />

      {leafKey > 0 ? <span className="aa4-sr-only" key={leafKey} aria-hidden="true" /> : null}
      {maxLabel > 0 ? <span className="aa4-sr-only">{byLabel.length} tipos de resultado guardados</span> : null}
      <span className="aa4-sr-only"><Check size={1} aria-hidden="true" /></span>
    </div>
  );
}

function ScanLinePhoto({ scan }: { scan: Scan }) {
  const [src, setSrc] = useState(scan.example || !scan.blob ? demoPhoto(scan.className) : "");
  useEffect(() => {
    if (!scan.blob) return;
    const url = URL.createObjectURL(scan.blob);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [scan.blob]);
  return <ScanLine src={src} active />;
}
