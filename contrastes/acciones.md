# Contraste de datos: acciones en euros

Fecha: 22-12-2026. Series del vídeo: cierres mensuales ajustados por splits y dividendos, digrin.com.
Segunda fuente: rentabilidad anual en dólares con dividendos de totalrealreturns.com, pasada a euros con el cambio de fin de año.

## Resultado acumulado
| Acción | Años | Serie del vídeo | Contraste | Diferencia |
|---|---|---|---|---|
| Nvidia (NVDA) | 2011-2025 | ×597.61 | ×597.55 | +0.0 % |
| Apple (APC.DE) | 2011-2025 | ×31.82 | ×31.78 | +0.1 % |
| Microsoft (MSF.DE) | 2011-2025 | ×26.16 | ×25.68 | +1.8 % |
| Alphabet A (ABEA.DE) | 2011-2025 | ×23.68 | ×23.99 | -1.3 % |
| Amazon (AMZ.DE) | 2011-2025 | ×28.83 | ×29.00 | -0.6 % |
| Meta (FB2A.DE) | 2014-2025 | ×14.16 | ×14.28 | -0.9 % |
| Tesla (TL0.DE) | 2012-2025 | ×268.23 | ×261.10 | +2.7 % |

## Límites y avisos
- Contraste año a año, no mes a mes. Xetra cierra antes que Nueva York: por eso algún año suelto se separa más (Tesla llega a 60 puntos en 2020, con una subida de más del 600 %), pero el acumulado cuadra.
- 2026 no se incluye en el acumulado: solo se comprobó de forma orientativa.
- **Nvidia: no uses NVD.DE.** Digrin no ajusta bien esa serie antes de noviembre de 2017 (caída falsa del 68 % en 2017). Se usa NVDA en dólares, convertida mes a mes con `importar-digrin.py --cambio`.
- En Nvidia, las dos fuentes comparten el mismo cambio euro/dólar, así que el contraste valida la acción, no el cambio. Desde junio de 2017, NVD.DE en euros se separa menos de un 4 % en los meses comparados.
- Primer año (2010) en euros, vídeo / contraste: Apple 68,5/65,3; Amazon 41,8/44,5; Microsoft -0,7/1,0; Alphabet 4,9/3,5.
- **Tesla: usar desde 2012** (2011 se separa 5,7 puntos). **Meta: usar desde 2014** (2013 se separa 7,3 puntos).

## Rentabilidad anual en euros (%): vídeo / contraste
- **Nvidia (NVDA)**: 2011: -7.9/-7.9 · 2012: -12.4/-12.4 · 2013: 27.9/27.8 · 2014: 45.0/45.1 · 2015: 86.2/86.2 · 2016: 236.6/236.5 · 2017: 59.7/59.7 · 2018: -27.4/-27.4 · 2019: 80.6/80.5 · 2020: 104.1/104.1 · 2021: 143.6/143.6 · 2022: -47.4/-47.4 · 2023: 227.9/227.8 · 2024: 189.9/189.9 · 2025: 22.5/22.5
- **Apple (APC.DE)**: 2011: 27.8/28.4 · 2012: 24.8/30.4 · 2013: 7.5/3.4 · 2014: 66.5/60.1 · 2015: 7.4/8.1 · 2016: 13.8/15.8 · 2017: 31.1/30.3 · 2018: -2.3/-0.7 · 2019: 91.5/92.8 · 2020: 71.7/67.4 · 2021: 44.7/45.5 · 2022: -23.8/-22.1 · 2023: 46.8/44.1 · 2024: 38.8/39.7 · 2025: -3.5/-3.8
- **Microsoft (MSF.DE)**: 2011: -1.9/-2.3 · 2012: 4.7/4.1 · 2013: 37.5/38.1 · 2014: 48.3/45.3 · 2015: 37.6/36.7 · 2016: 18.3/18.4 · 2017: 22.3/23.5 · 2018: 26.2/26.8 · 2019: 62.3/60.8 · 2020: 30.2/30.8 · 2021: 66.8/64.8 · 2022: -25.4/-23.8 · 2023: 53.4/53.0 · 2024: 20.9/20.7 · 2025: 2.0/1.9
- **Alphabet A (ABEA.DE)**: 2011: 9.9/11.2 · 2012: 7.0/7.8 · 2013: 52.4/51.6 · 2014: 8.2/7.7 · 2015: 65.5/63.4 · 2016: 4.0/4.8 · 2017: 16.3/16.7 · 2018: 4.5/4.1 · 2019: 31.6/30.8 · 2020: 18.6/20.1 · 2021: 80.7/78.6 · 2022: -36.9/-35.6 · 2023: 54.8/53.1 · 2024: 44.4/45.4 · 2025: 46.6/46.4
- **Amazon (AMZ.DE)**: 2011: -1.3/-1.6 · 2012: 40.0/42.6 · 2013: 53.4/52.1 · 2014: -12.6/-11.4 · 2015: 148.2/142.7 · 2016: 15.7/14.2 · 2017: 36.0/36.9 · 2018: 29.8/34.8 · 2019: 30.1/25.5 · 2020: 62.6/61.8 · 2021: 10.0/10.6 · 2022: -47.8/-46.7 · 2023: 77.6/74.9 · 2024: 53.2/54.3 · 2025: -7.1/-7.2
- **Meta (FB2A.DE)**: 2014: 65.1/62.6 · 2015: 49.0/49.5 · 2016: 13.0/13.1 · 2017: 34.5/34.6 · 2018: -20.6/-22.0 · 2019: 57.1/59.8 · 2020: 21.7/22.2 · 2021: 34.7/33.0 · 2022: -63.4/-62.1 · 2023: 191.7/184.4 · 2024: 75.9/77.5 · 2025: -1.2/-0.3
- **Tesla (TL0.DE)**: 2012: 16.2/16.7 · 2013: 328.2/325.0 · 2014: 69.5/68.4 · 2015: 16.5/20.2 · 2016: -4.1/-8.4 · 2017: 27.3/27.9 · 2018: 5.3/12.2 · 2019: 37.9/28.3 · 2020: 613.7/674.3 · 2021: 73.7/61.8 · 2022: -64.6/-63.0 · 2023: 105.1/95.1 · 2024: 75.9/73.7 · 2025: -2.9/-1.8

## Fuentes
- https://www.digrin.com/stocks/detail/TICKER/price
- https://totalrealreturns.com/n/NVDA,AAPL,MSFT,GOOGL,AMZN,META,TSLA (18-12-2026)
- https://chartrow.com/quote/nvda/returns
- https://github.com/datasets/exchange-rates
