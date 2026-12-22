"""Crea data/<asset>.json para una cartera combinada, a partir de series ya importadas.
La cartera se reequilibra cada mes al reparto inicial: su rentabilidad mensual es la media ponderada de las de sus productos.
Uso: python3 scripts/combinar.py cartera-sp500-msciworld "50 % S&P 500 + 50 % MSCI World" sp500:50 msciworld:50
Solo usa meses presentes en todas las series; si hay un hueco o los finales no coinciden, se detiene."""
import json, sys
asset, name, *parts = sys.argv[1:]
parts = [(a, float(w)) for a, w in (p.split(":") for p in parts)]
if abs(sum(w for _, w in parts) - 100) > 1e-9: sys.exit("Los pesos deben sumar 100")
series = {a: json.load(open(f"data/{a}.json")) for a, _ in parts}
if any(s["currency"] != "EUR" for s in series.values()): sys.exit("Todas las series deben estar en EUR")
if len({s["lastDate"] for s in series.values()}) > 1: sys.exit("Las series no terminan el mismo mes")
px = {a: {p["date"]: p["close"] for p in s["points"]} for a, s in series.items()}
first, last = max(min(d) for d in px.values()), next(iter(series.values()))["lastDate"]
y, m = map(int, first.split("-")); months = []
while f"{y}-{m:02d}" <= last:
    months.append(f"{y}-{m:02d}"); y, m = (y + 1, 1) if m == 12 else (y, m + 1)
missing = [f"{a} {d}" for a in px for d in months if d not in px[a]]
if missing: sys.exit("Faltan meses: " + ", ".join(missing))
nav, points = 100.0, [{"date": months[0], "close": 100.0}]
for a, b in zip(months, months[1:]):
    nav *= sum(w / 100 * px[k][b] / px[k][a] for k, w in parts)
    points.append({"date": b, "close": round(nav, 6)})
json.dump({"asset": asset, "ticker": " + ".join(f"{w:g}% {series[a]['ticker']}" for a, w in parts), "name": name, "currency": "EUR",
    "totalReturn": all(s["totalReturn"] for s in series.values()), "rebalance": "mensual", "weights": dict(parts),
    "source": "Calculado con scripts/combinar.py: " + " ; ".join(s["source"] for s in series.values()),
    "retrieved": min(s["retrieved"] for s in series.values()), "lastDate": last, "points": points},
    open(f"data/{asset}.json", "w"), indent=1, ensure_ascii=False)
print(asset, len(points), "meses", months[0], "a", last, "| final", points[-1]["close"])
