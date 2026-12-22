"""Importa cierres mensuales (CSV con columnas date,close; rentabilidad total en EUR).
Uso: python3 scripts/import-csv.py datos.csv sp500 TICKER "Nombre" "URL de la fuente" AAAA-MM-DD"""
import csv, json, sys
f,asset,ticker,name,source,day=sys.argv[1:]
pts=sorted(({"date":r["date"][:7],"close":float(r["close"])} for r in csv.DictReader(open(f))),key=lambda p:p["date"])
pts=[p for p in pts if p["date"]<day[:7]]  # solo meses cerrados
json.dump({"asset":asset,"ticker":ticker,"name":name,"currency":"EUR","totalReturn":True,"source":source,"retrieved":day,"lastDate":pts[-1]["date"],"points":pts},open(f"data/{asset}.json","w"),indent=1)
print(len(pts),"meses",pts[0]["date"],"a",pts[-1]["date"])
