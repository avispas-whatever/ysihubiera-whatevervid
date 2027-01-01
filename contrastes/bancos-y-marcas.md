# Contraste de datos: Bank of America, JPMorgan, Disney, Nike, AMD y BBVA

Fecha: 30-12-2026. Cierres mensuales ajustados por splits y dividendos, digrin.com, hasta noviembre de 2026. Ningún mes falta ni se ha estimado.

## Acciones de Estados Unidos (de dólares a euros con `importar-digrin.py --cambio`)
Segunda fuente: rentabilidad anual en dólares con dividendos de totalrealreturns.com.
| Acción | Años contrastados | Diferencia anual máxima |
|---|---|---|
| Bank of America (BAC) | 2007-2025 | 0,1 puntos |
| JPMorgan Chase (JPM) | 2007-2025 | 0,1 puntos |
| Disney (DIS) | 2010-2025 | 0,1 puntos |
| Nike (NKE) | 2010-2025 | 0,1 puntos |
| AMD | 2010-2025 | 0,1 puntos |
| Visa (V) | 2010-2025 | 0,1 puntos |
| Mastercard (MA) | 2010-2025 | 0,1 puntos |
| Starbucks (SBUX) | 2010-2025 | 0,1 puntos |
| PayPal (PYPL) | 2016-2025 | 0,1 puntos |
| Costco (COST), añadida el 1-1-2027 | 2010-2025 | 0,0 puntos |

PayPal cotiza desde el 6 de julio de 2015: el vídeo empieza ese mes y lo dice (`"startMonth": 7`). De julio de 2015 a enero de 2018, los 31 cierres mensuales en dólares sin ajustar coinciden al céntimo con un segundo archivo de cotizaciones diarias (all_stocks_5yr.csv). También cuadra con chartrow.com.

## BBVA (BBVA.MC, en euros), desde 2015
Segunda fuente: la acción de BBVA en Nueva York (totalrealreturns.com), pasada a euros con el cambio de fin de año.
Acumulado 2015-2025: ×4,57 en el vídeo y ×4,43 en el contraste (3,13 %). Diferencia anual máxima: 1,8 puntos (2021).
Año a año (%), vídeo / contraste: 2015: -11.3/-10.7 · 2016: 1.8/0.2 · 2017: 15.7/14.2 · 2018: -32.0/-32.4 · 2019: 13.2/13.3 · 2020: -14.4/-13.9 · 2021: 33.6/31.8 · 2022: 15.1/16.2 · 2023: 56.5/57.1 · 2024: 22.8/22.0 · 2025: 124.6/124.0.
Antes de 2015 no usar: 2013 se separa 4,5 puntos y 2011, 3,4.

## Combinaciones nuevas (`combinar.py`, reequilibrio mensual)
70/30 S&P 500 + MSCI World y 50/50 Coca-Cola + McDonald's, desde 2012; 50/50 Apple + Nvidia y 90/10 S&P 500 + bitcoin, desde 2015; 50/50 Amazon + Google, desde 2010. Usan series ya contrastadas en esos años.

## Límites y avisos
- Contraste año a año, no mes a mes. 2026 solo se ha comprobado de forma orientativa.
- En las acciones de Estados Unidos las dos fuentes coinciden casi al decimal: es posible que compartan proveedor de precios. El cambio euro/dólar sale de una sola fuente.

## Descartadas
- **Twitter / X:** dejó de cotizar en 2022, no llega al último mes cerrado.
- **Santander:** sigue sin cuadrar con su acción de Nueva York (ver `ideas.md`).

## Fuentes
- https://www.digrin.com/stocks/detail/TICKER/price (BAC, JPM, DIS, NKE, AMD, BBVA.MC, BBVA)
- https://totalrealreturns.com/n/BAC,JPM,V,MA,DIS,NKE,SBUX,AMD · https://totalrealreturns.com/n/BBVA
- https://totalrealreturns.com/n/PYPL · https://chartrow.com/quote/pypl/returns
- https://github.com/plotly/datasets (all_stocks_5yr.csv, consultado el 30-12-2026)
- https://github.com/datasets/exchange-rates
