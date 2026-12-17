"""Checks visuales automáticos: contraste AA, tap targets >=44px (móvil), botones solapados, texto cortado, overflow.
Uso: python visual-checks.py <url_landing> <url_app>   (sale 1 si hay fallas)"""
import sys, os, json
from playwright.sync_api import sync_playwright
LANDING, APP = sys.argv[1], sys.argv[2]
JS = r"""(mobile) => {
 const lum = c => { const m = c.match(/[\d.]+/g); if (!m) return null; const [r,g,b,a=1] = m.map(Number);
   const f = v => { v/=255; return v<=0.03928? v/12.92 : Math.pow((v+0.055)/1.055,2.4) }; return {L:0.2126*f(r)+0.7152*f(g)+0.0722*f(b), a:+a} };
 const overMedia = el => { const r=el.getBoundingClientRect(); for (let e=el.parentElement; e; e=e.parentElement){ for (const m of e.querySelectorAll('img,video,picture,canvas')) { if (el.contains(m)) continue; const q=m.getBoundingClientRect(); if (q.width>40 && q.left<r.right && q.right>r.left && q.top<r.bottom && q.bottom>r.top) return true; } const s=getComputedStyle(e); if (s.backgroundColor && lum(s.backgroundColor)?.a>0.85) return false; } return false; };
 const fixedAnc = el => { for (let e=el; e; e=e.parentElement){ const p=getComputedStyle(e).position; if (p==='fixed'||p==='sticky') return true; } return false; };
 const bgOf = el => { if (overMedia(el)) return null; for (let e=el; e; e=e.parentElement){ const s=getComputedStyle(e);
     if (s.backgroundImage!=='none') return null;
     if (['IMG','VIDEO','PICTURE','CANVAS'].includes(e.tagName)) return null;
     const c=lum(s.backgroundColor); if (c && c.a>0.85) return c.L; } return 1; };
 const clippedOut = el => { const r=el.getBoundingClientRect(); const cx=(r.left+r.right)/2, cy=(r.top+r.bottom)/2;
   for (let e=el.parentElement; e && e!==document.body; e=e.parentElement){ const s=getComputedStyle(e); if (s.overflow!=='visible' || s.overflowY!=='visible' || s.overflowX!=='visible') { const q=e.getBoundingClientRect(); if (cx<q.left-1||cx>q.right+1||cy<q.top-1||cy>q.bottom+1) return true; } if (e.tagName==='DETAILS' && !e.open && !el.closest('summary')) return true; } return false; };
 const vis = el => { const r=el.getBoundingClientRect(), s=getComputedStyle(el); if (!(el.innerText||'').trim() && !el.getAttribute('aria-label') && !['INPUT','SELECT','IMG'].includes(el.tagName)) return false; if (clippedOut(el)) return false;
   return r.width>0 && r.height>0 && s.visibility!=='hidden' && +s.opacity>0.2 && r.bottom>0 && r.top<innerHeight*40; };
 const out = {contrast:[], tap:[], overlap:[], clipped:[], ov: document.documentElement.scrollWidth-document.documentElement.clientWidth};
 const name = el => (el.innerText||el.getAttribute('aria-label')||el.className||el.tagName).toString().trim().replace(/\s+/g,' ').slice(0,40);
 for (const el of document.querySelectorAll('body *')) {
   if (!vis(el)) continue;
   const own = [...el.childNodes].some(n => n.nodeType===3 && n.textContent.trim().length>1);
   if (own) { const s=getComputedStyle(el); const fg=lum(s.color); const bg=bgOf(el);
     if (fg && bg!==null && fg.a>0.5) { const hi=Math.max(fg.L,bg), lo=Math.min(fg.L,bg); const cr=(hi+0.05)/(lo+0.05);
       const big = parseFloat(s.fontSize)>=24 || (parseFloat(s.fontSize)>=18.66 && +s.fontWeight>=700);
       if (cr < (big?3:4.5)) out.contrast.push(name(el)+' '+cr.toFixed(2)); }
     if (el.getBoundingClientRect().width>2 && (s.overflow.includes('hidden')||s.textOverflow==='ellipsis') && el.scrollWidth>el.clientWidth+2 && s.whiteSpace!=='normal') out.clipped.push(name(el)); }
 }
 const taps = [...document.querySelectorAll('a,button,[role=button],input:not([type=hidden]),select,summary,label[for]')].filter(vis)
   .filter(el => !(el.tagName==='INPUT' && ['file'].includes(el.type)) && !el.closest('.aa4-sr-only,.sr-only'));
 if (mobile) for (const el of taps) { const r=el.getBoundingClientRect(); const inline = getComputedStyle(el).display==='inline' && el.closest('p,li');
   if (!inline && (r.height<44 || r.width<44) && r.height<44) out.tap.push(name(el)+' '+Math.round(r.width)+'x'+Math.round(r.height)); }
 for (let i=0;i<taps.length;i++) for (let j=i+1;j<taps.length;j++){ const a=taps[i], b=taps[j]; if (a.contains(b)||b.contains(a)) continue;
   const r1=a.getBoundingClientRect(), r2=b.getBoundingClientRect();
   const ix=Math.min(r1.right,r2.right)-Math.max(r1.left,r2.left), iy=Math.min(r1.bottom,r2.bottom)-Math.max(r1.top,r2.top);
   if (ix>4 && iy>4 && !fixedAnc(a) && !fixedAnc(b)) out.overlap.push(name(a)+' <> '+name(b)); }
 for (const k of ['contrast','tap','overlap','clipped']) out[k]=[...new Set(out[k])].slice(0,12);
 return out; }"""
res = {}; fails = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('PW_CHROME') or None)
    targets = [("landing", LANDING, [(1280,800),(390,844),(360,800)])]
    for v in ["", "?vista=inicio", "?vista=resultado", "?vista=cosechas", "?vista=ajustes", "?vista=bienvenida"]:
        targets.append(("app"+v, APP+v, [(390,844),(360,800)]))
    for tag, url, sizes in targets:
        for w,h in sizes:
            pg = b.new_page(viewport={"width":w,"height":h}); pg.goto(url, wait_until="networkidle"); pg.wait_for_timeout(1800)
            pg.evaluate("window.scrollTo(0, document.body.scrollHeight)"); pg.wait_for_timeout(600); pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(400)
            r = pg.evaluate(JS, w < 500); key = f"{tag}@{w}"; res[key] = {k:v for k,v in r.items() if v}
            if r["ov"]>0: fails.append(f"{key} overflow {r['ov']}px")
            for k in ["contrast","tap","overlap","clipped"]:
                if r[k]: fails.append(f"{key} {k}: {len(r[k])}")
            pg.close()
    b.close()
print(json.dumps({"fail": fails, "detail": res}, ensure_ascii=False, indent=1))
sys.exit(1 if fails else 0)
