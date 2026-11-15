# Íconos: la luz del acento sobre negro (app y pantalla de bloqueo)
import asyncio
from playwright.async_api import async_playwright
ACC = {"ambar": ((240,179,107),(255,214,160)), "lavanda": ((185,167,242),(226,216,255)), "salvia": ((156,201,164),(208,236,212)), "rosa": ((239,163,179),(255,216,224)), "azul": ((151,180,240),(212,225,255))}
def html(s, k, a, c, bg="#0C0B0A"):
    r = ",".join(map(str,a)); cc = ",".join(map(str,c))
    return f'''<html><body style="margin:0;background:{bg}"><div style="width:{s}px;height:{s}px;position:relative;background:radial-gradient(circle at 50% 50%, rgba({r},0.16) 0%, rgba({r},0.05) 38%, {bg} 62%)">
    <div style="position:absolute;left:50%;top:50%;width:{s*k}px;height:{s*k}px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle at 50% 40%, rgba({cc},0.95), rgba({r},0.55) 55%, rgba({r},0) 72%)"></div></div></body></html>'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        jobs = [(f"luz-{n}.png", 512, 0.62, *v) for n, v in ACC.items()]
        a, c = ACC["ambar"]
        jobs += [("icon-512.png", 512, 0.66, a, c), ("icon-192.png", 192, 0.66, a, c), ("apple-touch-icon.png", 180, 0.66, a, c), ("icon-maskable-512.png", 512, 0.5, a, c), ("favicon-64.png", 64, 0.8, a, c)]
        for name, s, k, a, c in jobs:
            pg = await b.new_page(viewport={"width": s, "height": s})
            await pg.set_content(html(s, k, a, c)); await pg.screenshot(path="public/meditacion/" + name); await pg.close()
        await b.close()
asyncio.run(main())
