# Contraste del cierre de diciembre de 2026

Fecha: 1-1-2027. Los meses anteriores de cada serie no han cambiado respecto a la versión ya contrastada (diferencia máxima: 0,01 %, por redondeo).

| Producto | digrin.com | Segunda fuente | Estado |
|---|---|---|---|
| S&P 500 (SXR8.DE) | 755,94 € | 755,94 €, Xetra, 30-12-2026 (goyax.de) | cuadra |
| MSCI World (EUNL.DE) | 133,385 € | 133,39 €, Xetra, 30-12-2026 (goyax.de) | cuadra |
| BBVA (BBVA.MC) | 21,90 € | 21,9 €, 31-12-2026, 14:09 (estrategiasdeinversion.com) | cuadra |
| Bitcoin (BTC-EUR) | 45.992,61 € (precio del 30-12, no se usa) | 46.860,05 € en Coinbase y 46.697 € en Bitfinex, 31-12-2026 a las 24:00 UTC | se usa Coinbase; las dos bolsas se separan un 0,35 % |
| Coca-Cola (CCC3.DE) | 88,88 € | 88,90 €, 30-12-2026 (goyax.de, sin indicar bolsa) | cuadra |
| McDonald's (MDO.DE) | 272,90 € | 272,90 €, Xetra, 30-12-2026 (goyax.de) | cuadra |
| Apple (APC.DE) | 323,40 € | 323,40 €, Xetra, 30-12-2026 (goyax.de) | cuadra |
| Amazon (AMZ.DE) | 259,20 € | 259,05 €, Stuttgart, 30-12-2026, 13:55 (boerse.de) | cuadra (0,06 %, otra bolsa) |
| Alphabet A (ABEA.DE) | 269,65 € | 269,40 €, Stuttgart, 30-12-2026, 13:55 (boerse.de) | cuadra (0,09 %, otra bolsa) |
| Meta (FB2A.DE) | 681,00 € | 681,00 €, Xetra, 30-12-2026 (goyax.de) | cuadra |
| Microsoft (MSF.DE) | 436,35 € | 436,55 €, Stuttgart, 30-12-2026, 13:57 (boerse.de) | cuadra (0,05 %, otra bolsa) |
| Tesla (TL0.DE) | 365,05 € | 365,05 €, Xetra, 30-12-2026 (goyax.de) | cuadra |
| Oro (PHAU.AS) | 310,68 € | 310,68 €, Ámsterdam, 31-12-2026 (stockanalysis.com) | cuadra |

La última sesión de Xetra del año fue el 30-12-2026; la de Madrid, el 31-12-2026 (media sesión).

## Acciones de Estados Unidos (cierre del 31-12-2026, en dólares)
Rentabilidad total de 2026 con la serie usada en el vídeo, frente a totalrealreturns.com (datos hasta el 31-12-2026).

| Acción | Cierre | Serie | Contraste |
|---|---|---|---|
| AMD | 466,37 | 117,77 % | 117,77 % |
| Nike | 32,44 | -47,14 % | -47,14 % |
| JPMorgan | 305,29 | -3,43 % | -3,43 % |
| Visa | 434,24 | 24,79 % | 24,79 % |
| Mastercard | 663,60 | 16,99 % | 16,99 % |
| Starbucks | 105,71 | 28,62 % | 28,57 % |
| PayPal | 54,48 | -5,64 % | -5,63 % |
| Nvidia | 134,85 | -27,41 % | -27,41 % |
| Netflix | 62,34 | -33,51 % | -33,51 % |
| Disney | 133,12 | 18,83 % | 18,82 % |
| Costco | 1.051,37 | 26,01 % | 26,08 % |

- **Cambio:** 1 euro = 1,0585 dólares, referencia del BCE del 31-12-2026 (0,944733 euros por dólar). El mercado cerró ese día en 1,0594 (poundsterlinglive.com), un 0,09 % de diferencia. datasets/exchange-rates solo llegaba al 24-12.
- **Nvidia:** en la fila de diciembre, digrin.com daba 134,78; se usa 134,85, su precio del 1-1 a las 00:31 UTC, ya cerrada la sesión, porque es el que cuadra con el contraste.

## Dividendos que digrin.com aún no había descontado
La ficha de cada acción ya los publicaba, pero la serie ajustada no los incluía. Sin corregirlo, Starbucks se quedaba 0,8 puntos por debajo en 2026. Se aplican con `--dividendo` en `importar-digrin.py` (reinversión al cierre del día ex): Coca-Cola 0,4725 € (1-12), Apple 0,2414 € (12-11), Alphabet 0,1990 € (7-12), Starbucks 0,63 $ (13-11), PayPal 0,14 $ (4-12), Nvidia 0,25 $ (2-12), Meta 0,4854 € (14-12), Microsoft 0,8749 € (19-11), Disney 1 $ (16-12) y Costco 30 $ especiales (24-11). En Disney y Costco, el cierre del día ex es de stockanalysis.com. Cada `data/*.json` lo anota en `corrections`.

Al reimportar más adelante, si digrin ya los ha descontado, el script se detiene y basta con quitar la opción.

**Aviso:** el primer día del mes, digrin.com puede mostrar como cierre un precio intermedio. La fecha real está en la misma página («Price updated on…»); compruébala antes de importar.

**Cierres de noviembre:** digrin.com también dejó precios intermedios en algunos. Frente a stockanalysis.com (30-11-2026): Netflix 61,5578 / 61,58 y Costco 1.085,89 / 1.079,73 (corregidos con `--cierre`); AMD 431,46 / 427,78, Nvidia 150,31 / 152,55 y Disney 128,46 / 128,59 (sin corregir); Visa y Mastercard coinciden. Starbucks (109,5838) y PayPal (59,2014) no se han podido comprobar. El error solo toca la aportación de noviembre: unos pocos euros en el resultado final.

## Fuentes
- https://www.digrin.com/stocks/detail/TICKER/price (SXR8.DE, EUNL.DE, BBVA.MC, BTC-EUR)
- https://www.goyax.de/etfs/IE00B5BMR087/ishares-core-s-p-500-ucits-etf/
- https://www.goyax.de/etfs/IE00B4L5Y983/ishares-core-msci-world-ucits-etf/
- https://www.estrategiasdeinversion.com/cotizaciones/indices/ibex-35
- https://www.goyax.de/aktien/US5801351017/mcdonalds-corp/ · https://www.goyax.de/aktien/US0378331005/apple/ · https://www.goyax.de/branchen/getraenke-tabak/
- https://www.boerse.de/aktien/Amazon-Aktie/US0231351067 · https://www.boerse.de/aktien/Alphabet-A-ex-GOOGLE-Aktie/US02079K3059
- https://api.exchange.coinbase.com/products/BTC-EUR/candles?granularity=86400 · https://api-pub.bitfinex.com/v2/candles/trade:1D:tBTCEUR/hist
- https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist-90d.xml · https://www.poundsterlinglive.com/data/currencies/eur-pairs/EURUSD-exchange-rate/history/2026
- https://totalrealreturns.com/n/AMD,NKE,JPM,V,MA,SBUX,PYPL,NVDA
- https://www.goyax.de/aktien/US30303M1027/meta-platforms-inc/ · https://www.goyax.de/aktien/US88160R1014/tesla-inc/ · https://www.boerse.de/aktien/Microsoft-Aktie/US5949181045
- https://stockanalysis.com/quote/ams/PHAU/history/ · https://stockanalysis.com/stocks/cost/history/ (y nflx, dis, amd, nvda, v, ma)
- https://totalrealreturns.com/n/COST,NFLX,DIS,META,MSFT,TSLA
