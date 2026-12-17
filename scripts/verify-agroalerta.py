"""Verificación automatizada AgroAlerta (APK web estático + landing).
Uso: python verify-agroalerta.py <dir_out> [url_landing]
"""
import sys, json, threading, functools, http.server, socketserver, re, os
from playwright.sync_api import sync_playwright

OUT = sys.argv[1]; LANDING = sys.argv[2] if len(sys.argv) > 2 else None
PORT = 0
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=OUT)
http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
http.server.SimpleHTTPRequestHandler.extensions_map[".wasm"] = "application/wasm"
srv = socketserver.ThreadingTCPServer(("127.0.0.1", PORT), Handler); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{srv.server_address[1]}"
BAD = re.compile(r"segunda opini|servidor|backend|railway|render\.com|API_URL", re.I)
PHOTO = os.path.join(OUT, "photos", "roya.jpg")
res = {"fail": []}

def layout(page, url, w, h, tag):
    page.set_viewport_size({"width": w, "height": h}); page.goto(url, wait_until="networkidle"); page.wait_for_timeout(1500)
    m = page.evaluate("""() => ({ov: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      broken: [...document.images].filter(i => i.complete && i.loading !== 'lazy' && i.naturalWidth === 0).map(i => i.src).slice(0,5),
      text: document.body.innerText.length})""")
    if m["ov"] > 0: res["fail"].append(f"{tag} overflow {m['ov']}px")
    if m["broken"]: res["fail"].append(f"{tag} imgs rotas {m['broken']}")
    if m["text"] < 40: res["fail"].append(f"{tag} pantalla casi vacía")
    return m

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('PW_CHROME') or None)
    ctx = b.new_context()
    ctx.add_init_script("Object.defineProperty(navigator,'onLine',{get:()=>false});")
    external, errors = [], []
    ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(BASE) else (external.append(r.request.url), r.abort()))
    page = ctx.new_page()
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append("404 " + r.url) if r.status >= 400 else None)
    for w, h in [(390, 844), (360, 800), (1280, 800)]:
        res[f"app_{w}"] = layout(page, BASE + "/", w, h, f"app {w}")
        layout(page, BASE + "/terminos/", w, h, f"terminos {w}")
    page.set_viewport_size({"width": 390, "height": 844}); page.goto(BASE + "/", wait_until="networkidle")
    txt = page.inner_text("body")
    if BAD.search(txt): res["fail"].append("menciona backend/servidor en la app: " + BAD.search(txt).group(0))
    # Inferencia local: foto por el input de galería
    page.locator("input[type=file]:not([capture]):not(#aa4-backup)").first.set_input_files(PHOTO)
    page.wait_for_timeout(1200)
    if page.get_by_text("Guardar y seguir").count():
        page.locator(".aa4-field:visible").first.fill("Parcela de prueba")
        page.get_by_text("Guardar y seguir").click()
    try:
        page.wait_for_function("() => /Roya|Sana|Ojo pardo|Minador|Phoma|Ara|Mancha|Vigilar|Actuar|Hay duda/.test(document.body.innerText) && !document.body.innerText.includes('Revisando la hoja en tu teléfono')", timeout=90000)
        page.wait_for_timeout(2500)
        res["inferencia"] = page.locator("h1").all_inner_texts()[:3]
    except Exception as e:
        res["fail"].append("inferencia sin resultado: " + page.inner_text("body")[:300].replace("\n", " | "))
    # Ajustes: estado del modelo
    res["errores_consola"] = errors[:8]; res["externos"] = sorted(set(external))[:8]
    if errors: res["fail"].append(f"{len(errors)} errores de consola")
    if external: res["fail"].append(f"{len(set(external))} requests externos")
    if LANDING:
        lp = b.new_page()
        for w, h in [(1280, 800), (390, 844), (360, 800)]:
            layout(lp, LANDING, w, h, f"landing {w}")
        res["apk_links"] = lp.eval_on_selector_all("a[href*='releases']", "els => [...new Set(els.map(e => e.href))]")
        if not res["apk_links"]: res["fail"].append("landing sin enlace APK")
        if BAD.search(lp.inner_text("body")): res["fail"].append("landing menciona backend: " + BAD.search(lp.inner_text("body")).group(0))
    b.close()
print(json.dumps(res, ensure_ascii=False, indent=1))
sys.exit(1 if res["fail"] else 0)
