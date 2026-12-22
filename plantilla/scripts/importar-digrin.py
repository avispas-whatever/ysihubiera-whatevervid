"""Importa los cierres mensuales ajustados de una página de precios de digrin.com, sin transcribir nada a mano.
Descarga antes la página: curl -o pagina.html https://www.digrin.com/stocks/detail/TICKER/price
Uso: python3 scripts/importar-digrin.py pagina.html dax EXS1.DE "iShares Core DAX" AAAA-MM-DD [AAAA-MM inicial]
Si la página está en dólares, añade --cambio daily.csv (github.com/datasets/exchange-rates): convierte cada cierre
con el cambio euro/dólar del último día con dato de ese mes.
Se detiene si falta algún mes. Descarta el mes en curso."""
import csv, json, re, sys
args = sys.argv[1:]; fx = {}
if "--cambio" in args:
    i = args.index("--cambio")
    for d, c, r in csv.reader(open(args[i + 1])):
        if c == "Euro" and r: fx[d[:7]] = float(r)  # euros por dólar; las filas van por fecha
    del args[i:i + 2]
page, asset, ticker, name, day, *start = args
M = "January February March April May June July August September October November December".split()
rows = re.findall(r"<td>\s*(\w+) (\d{4})\s*</td>\s*<td><span[^>]*title=\"([\d.]+) (\w+)\"", open(page, encoding="utf-8").read())
if not rows or {r[3] for r in rows} != {"USD" if fx else "EUR"}: sys.exit("Sin filas o con otra moneda")
pts = sorted((f"{y}-{M.index(m) + 1:02d}", float(p)) for m, y, p, _ in rows)
pts = [p for p in pts if p[0] < day[:7] and p[0] >= (start[0] if start else "0")]
if fx: pts = [(d, p * fx[d]) for d, p in pts]
idx = [int(d[:4]) * 12 + int(d[5:]) for d, _ in pts]
gaps = [pts[i][0] for i in range(1, len(pts)) if idx[i] - idx[i - 1] != 1]
if gaps: sys.exit("Hueco antes de: " + ", ".join(gaps))
json.dump({"asset": asset, "ticker": ticker, "name": name, "currency": "EUR", "totalReturn": True,
    "source": f"https://www.digrin.com/stocks/detail/{ticker}/price" + (" ; USD a EUR con github.com/datasets/exchange-rates" if fx else ""), "retrieved": day, "lastDate": pts[-1][0],
    "points": [{"date": d, "close": round(p, 4)} for d, p in pts]}, open(f"data/{asset}.json", "w"), indent=1, ensure_ascii=False)
print(asset, len(pts), "meses", pts[0][0], "a", pts[-1][0])
