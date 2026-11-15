# Arma src/datos.json: catálogo con duración real (ffprobe) y peso de cada audio, más el programa
import json, subprocess, os
B = "/mnt/user-data/uploads/Meditacion"
cat = json.load(open(f"{B}/catalogo.json")); prog = json.load(open(f"{B}/programa.json"))
TIT = {"es-respiracion-cuerpo-sonidos": "Respiración, cuerpo y sonidos", "campanas-5": "Silencio de 5 minutos", "campanas-10": "Silencio de 10 minutos",
       "campanas-20": "Silencio de 20 minutos", "campanas-20-int5": "Silencio de 20 minutos, campana cada 5", "campanas-30-int5": "Silencio de 30 minutos, campana cada 5",
       "campanas-45-int5": "Silencio de 45 minutos, campana cada 5"}
out = []
for s in cat["sesiones"]:
    f = f"{B}/{s['archivo']}"
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).strip())
    out.append({"id": s["id"], "titulo": TIT.get(s["id"], s["titulo"]), "idioma": s["idioma"], "tipo": s["tipo"], "focos": s["focos"],
                "archivo": s["archivo"], "seg": round(d, 1), "bytes": os.path.getsize(f), "autor": s["autor"], "fuente": s["fuente"]["nombre"], "licencia": s["licencia"]["nombre"]})
json.dump({"sesiones": out, "semanas": prog["semanas"], "dias": prog["dias"]}, open("src/datos.json", "w"), ensure_ascii=False, indent=1)
print(sum(x["bytes"] for x in out) / 1e6, "MB")
