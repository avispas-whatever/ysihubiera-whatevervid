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

- **Cambio:** 1 euro = 1,0585 dólares, referencia del BCE del 31-12-2026 (0,944733 euros por dólar). El mercado cerró ese día en 1,0594 (poundsterlinglive.com), un 0,09 % de diferencia. datasets/exchange-rates solo llegaba al 24-12.
- **Nvidia:** en la fila de diciembre, digrin.com daba 134,78; se usa 134,85, su precio del 1-1 a las 00:31 UTC, ya cerrada la sesión, porque es el que cuadra con el contraste.

## Dividendos que digrin.com aún no había descontado
La ficha de cada acción ya los publicaba, pero la serie ajustada no los incluía. Sin corregirlo, Starbucks se quedaba 0,8 puntos por debajo en 2026. Se aplican con `--dividendo` en `importar-digrin.py` (reinversión al cierre del día ex): Coca-Cola 0,4725 € (1-12), Apple 0,2414 € (12-11), Alphabet 0,1990 € (7-12), Starbucks 0,63 $ (13-11), PayPal 0,14 $ (4-12) y Nvidia 0,25 $ (2-12). Cada `data/*.json` lo anota en `corrections`.

Al reimportar más adelante, si digrin ya los ha descontado, el script se detiene y basta con quitar la opción.

**Aviso:** el primer día del mes, digrin.com puede mostrar como cierre un precio intermedio. La fecha real está en la misma página («Price updated on…»); compruébala antes de importar.

Los cierres de noviembre de Starbucks (109,5838) y PayPal (59,2014) tienen cuatro decimales y podrían ser precios intermedios. No se han podido contrastar; solo afectan a la aportación de ese mes, no al resultado final de las anteriores.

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
