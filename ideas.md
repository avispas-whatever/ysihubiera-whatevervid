# Ideas de vídeos

Criterio de Carles: los temas con más interés, incluidas acciones de empresas muy conocidas, y sin repetir temas muy seguido. Cualquier mercado vale: España, energía, materiales, mezclas…
Solo se publica una serie contrastada con una segunda fuente (ver `contrastes/`), y contrastada en **todos** los años que salen en el vídeo. Si falta o no cuadra alguno, se empieza más tarde (2015 como límite) o se cambia de tema. Alterna familias: tecnológica, España, índice, materia prima, combinación.

**Nombres:** en el cartel, el gancho y el texto va siempre el nombre exacto del índice, nunca uno genérico como «bolsa japonesa», «emergentes» o «small caps».

**Cartel:** máximo unos 21 caracteres; con más, tapa «LA LÍNEA DEL DINERO». En las combinaciones el reparto va en el gancho y en el texto, no en el cartel.

**Portada:** cada activo nuevo necesita su color y su dibujo en `plantilla/src/coverArt.tsx`, y cada publicación su `thumbnailOffset` (ver `plantilla/README.md`).

## Listos para renderizar (JSON hecho y datos contrastados)
Todos acaban en diciembre de 2026 y están renderizados, con su texto, en `tandas/3-al-dia` (archivos del proyecto).

| Vídeo | Producto | Familia |
|---|---|---|
| v36-apple-nvidia-2015 | 50/50 Apple + Nvidia | combinación |
| v37-jpmorgan-2007 | JPMorgan desde 2007 | banco |
| v38-visa-2010 | Visa desde 2010 | medio de pago |
| v42-amazon-alphabet-2010 | 50/50 Amazon + Google | combinación |
| v39-paypal-2015 | PayPal desde julio de 2015 | medio de pago |
| v40-starbucks-2010 | Starbucks desde 2010 | marca |
| v43-sp500-90-bitcoin-10-2015 | 90/10 S&P 500 + bitcoin | combinación |
| v41-mastercard-2010 | Mastercard desde 2010 | medio de pago |
| v44-siete-magnificas-2014 | Siete Magníficas a partes iguales | combinación |
| v45-sp500-80-oro-20-2011 | 80/20 S&P 500 + oro | combinación |
| v46-visa-mastercard-2010 | 50/50 Visa + Mastercard | combinación |
| v47-netflix-disney-2012 | 50/50 Netflix + Disney | combinación |
| v48-costco-2010 | Costco desde 2010 | consumo |
| v49-amd-nvidia-2015 | 50/50 AMD + Nvidia | combinación |

## Votaciones A/B
Desde el 24-12-2026 el texto de cada publicación pregunta «¿Cuál quieres ver después?» con dos opciones (elección de Carles). Solo se ofrecen productos listos para renderizar y aún sin publicar. Los ofrecidos tienen prioridad en la siguiente tanda; Buffer no deja leer los comentarios.

| Publicación | Sale | A | B |
|---|---|---|---|
| MSCI Emerging Markets IMI | 24-12-2026, 20:00 | Tesla | Amazon |
| S&P 500 desde 2011 | 28-12-2026, 11:00 | 50/50 S&P 500 + MSCI World | MSCI World Small Cap |
| Nvidia | 25-12-2026, 11:00 | Meta (Facebook) | Google |
| S&P 500 desde 2007 | 25-12-2026, 20:00 | Google | Amazon |
| IBEX 35 | 26-12-2026, 11:00 | Amazon | Microsoft |
| MSCI Japan IMI | 26-12-2026, 20:00 | MSCI ACWI | MSCI World Small Cap |
| Apple | 27-12-2026, 11:00 | Microsoft | Google |
| DAX | 27-12-2026, 20:00 | Tesla | Meta (Facebook) |
| Tesla | 28-12-2026, 20:00 | MSCI ACWI | Microsoft |
| MSCI World Small Cap | 29-12-2026, 11:00 | MSCI ACWI | 50/50 S&P 500 + MSCI World |
| Amazon | 29-12-2026, 20:00 | Google | Meta (Facebook) |
| MSCI ACWI | 30-12-2026, 11:00 | Coca-Cola | McDonald's |
| Microsoft | 30-12-2026, 15:00 | Google | Netflix |
| 50/50 S&P 500 + MSCI World | 30-12-2026, 20:00 | 50/50 S&P 500 + oro | 50/50 IBEX 35 + S&P 500 |
| Google (Alphabet) | 31-12-2026, 11:00 | Meta (Facebook) | Netflix |
| Coca-Cola | 31-12-2026, 15:00 | McDonald's | 95/5 MSCI World + bitcoin |
| Meta (Facebook) | 31-12-2026, 20:00 | Netflix | 50/50 S&P 500 + oro |
| 50/50 S&P 500 + oro | 01-01-2027, 11:00 | Netflix | McDonald's |
| Netflix | 01-01-2027, 15:00 | McDonald's | 50/50 Nasdaq-100 + oro |
| McDonald's | 01-01-2027, 20:00 | 50/50 IBEX 35 + S&P 500 | 95/5 MSCI World + bitcoin |
| 50/50 IBEX 35 + S&P 500 | 02-01-2027, 11:00 | 50/50 Nasdaq-100 + oro | 95/5 MSCI World + bitcoin |
| Bank of America | 02-01-2027, 15:00 | Disney | JPMorgan |
| 50/50 Nasdaq-100 + oro | 02-01-2027, 20:00 | 95/5 MSCI World + bitcoin | 70/30 S&P 500 + MSCI World |
| Disney | 03-01-2027, 11:00 | Nike | AMD |
| 70/30 S&P 500 + MSCI World | 03-01-2027, 15:00 | 50/50 Coca-Cola + McDonald's | 50/50 Apple + Nvidia |
| BBVA | 03-01-2027, 20:00 | JPMorgan | Nike |
| 95/5 MSCI World + bitcoin | 04-01-2027, 11:00 | 50/50 Coca-Cola + McDonald's | 50/50 Apple + Nvidia |
| AMD | 04-01-2027, 15:00 | 50/50 Apple + Nvidia | Nike |
| 50/50 Coca-Cola + McDonald's | 04-01-2027, 20:00 | Nike | JPMorgan |
| Nike | 05-01-2027, 11:00 | JPMorgan | Visa |

## Por contrastar (hay cierres en euros en digrin.com)
| Producto | Ticker | Nota |
|---|---|---|
| Inditex | ITX.MC | muy conocida en España. 2021-2025 cuadra con portfolioslab.com; falta fuente de 2015 a 2020 |
| Santander | SAN.MC | desde 2015 el acumulado se separa un 10 % de la acción de Nueva York (chartrow.com): 2017, 2020 y otros; no usar hasta aclararlo |
| Repsol, Telefónica, Iberdrola | REP.MC, TEF.MC, IBE.MC | Telefónica sirve como historia de caída |
| STOXX Europe 600 Oil & Gas | EXH1.DE | combustibles |
| STOXX Europe 600 Basic Resources | EXV6.DE | materiales |
| STOXX Europe 600 Banks | EXV1.DE | |
| S&P Global Clean Energy Transition | IQQH.DE | confirmar el nombre actual del índice |
| Euro Stoxx 50 | SXRT.DE | falta fuente con dividendos |
| Monetario | XEON.DE | «dinero parado» |

## Combinaciones (`plantilla/scripts/combinar.py`, reequilibrio mensual; dilo en el texto)
Ya hechas: ver «Listos para renderizar». Por hacer: 80/20 MSCI World y MSCI Emerging Markets IMI (el nombre completo no cabe en el cartel) · 50/50 Tesla + Amazon (desde 2012) y 80/20 MSCI World + oro (desde 2011): se ofrecen en las votaciones del 9 de enero y usan datos ya contrastados.

## Otros ganchos
Café diario: 45 €/mes (1,50 € al día) · mismo producto con otro año de inicio · tres dosis: 50, 250 y 500 €/mes.

## Sin datos válidos todavía
Twitter / X (dejó de cotizar en 2022). FTSE All-World (el ETF de acumulación es de 2019), REITs, aristócratas del dividendo y bonos. Los duelos necesitan una segunda línea en la plantilla.
