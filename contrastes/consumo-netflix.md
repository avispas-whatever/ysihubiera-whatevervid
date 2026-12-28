# Contraste de datos: Coca-Cola, McDonald's y Netflix en euros

Fecha: 28-12-2026. Series del vídeo: cierres mensuales ajustados por splits y dividendos, digrin.com, hasta noviembre de 2026.
Segunda fuente: rentabilidad anual en dólares con dividendos de totalrealreturns.com (igual en chartrow.com), pasada a euros con el cambio de fin de año.

## Resultado acumulado
| Acción | Años | Serie del vídeo | Contraste | Diferencia |
|---|---|---|---|---|
| Coca-Cola (CCC3.DE) | 2010-2025 | ×4,99 | ×4,90 | +1,7 % |
| McDonald's (MDO.DE) | 2012-2025 | ×5,01 | ×4,90 | +2,3 % |
| Netflix (NFLX, de dólares a euros) | 2012-2025 | ×104,70 | ×104,71 | 0,0 % |

## 2026 en curso (hasta finales de diciembre, en euros), vídeo / contraste
Coca-Cola 50,1/51,4 · McDonald's 4,6/5,8 · Netflix -23,2/-23,2. Orientativo: los días de cierre no son exactamente los mismos.

## Rentabilidad anual en euros (%): vídeo / contraste
- **Coca-Cola**: 2010: 28.6/28.6 · 2011: 13.1/12.0 · 2012: 4.5/4.8 · 2013: 11.0/12.2 · 2014: 23.2/19.9 · 2015: 17.3/17.2 · 2016: 2.5/2.5 · 2017: -0.1/0.4 · 2018: 12.7/12.0 · 2019: 22.2/23.1 · 2020: -7.3/-5.9 · 2021: 21.7/20.3 · 2022: 18.0/17.0 · 2023: -8.6/-7.6 · 2024: 15.8/16.4 · 2025: 2.8/2.0
- **McDonald's**: 2012: -11.3/-10.7 · 2013: 9.2/8.7 · 2014: 15.5/13.8 · 2015: 46.0/45.3 · 2016: 9.3/9.3 · 2017: 27.5/27.3 · 2018: 9.6/11.0 · 2019: 17.6/16.3 · 2020: 0.6/2.2 · 2021: 40.4/38.1 · 2022: 7.5/6.3 · 2023: 9.2/11.3 · 2024: 7.5/7.0 · 2025: -4.1/-4.8
- **Netflix**: 2012: 31.5/31.5 · 2013: 280.4/280.5 · 2014: 5.6/5.7 · 2015: 161.2/161.2 · 2016: 11.4/11.4 · 2017: 36.1/36.1 · 2018: 46.3/46.3 · 2019: 23.4/23.4 · 2020: 53.4/53.4 · 2021: 20.4/20.4 · 2022: -48.2/-48.2 · 2023: 59.7/59.7 · 2024: 95.6/95.6 · 2025: -7.2/-7.2

## Límites y avisos
- Contraste año a año, no mes a mes. Xetra cierra antes que Nueva York.
- **Netflix: no uses NFC.DE.** Digrin da una caída falsa del 87 % en 2019. Se usa NFLX en dólares con `importar-digrin.py --cambio`. Las dos fuentes comparten el cambio euro/dólar, así que se valida la acción, no el cambio. No paga dividendos.
- **McDonald's: usar desde 2012** (2011 se separa 2,8 puntos).
- Coca-Cola: diferencia anual máxima, 3,3 puntos (2014).

## Fuentes
- https://www.digrin.com/stocks/detail/CCC3.DE/price · https://www.digrin.com/stocks/detail/MDO.DE/price · https://www.digrin.com/stocks/detail/NFLX/price
- https://totalrealreturns.com/n/KO · https://totalrealreturns.com/n/MCD · https://totalrealreturns.com/n/NFLX
- https://chartrow.com/quote/ko/returns · https://chartrow.com/quote/mcd/returns · https://chartrow.com/quote/nflx/returns
- https://github.com/datasets/exchange-rates
