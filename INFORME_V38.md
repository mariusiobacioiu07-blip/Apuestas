# V38.0 · Informe técnico y pruebas

Fecha: 14/12/2026 · Base: V37.4 · APIs, proxy y diseño general sin cambios · Cuota mínima 1,20 sin cambios.

## 1. Resumen

- V38 reproduce el laboratorio. En 16.425 partidos (40 ligas), las probabilidades de goles, tarjetas, córners, remates y tiros a puerta coinciden con la configuración validada (diferencia máxima 2·10⁻¹⁴). Rey y Top 5 son idénticos en todos los partidos. Las faltas cambian por DTS-F, como se esperaba.
- Los motores anteriores (V33–V37) calculan exactamente igual que en V37.4: 28 de 28 combinaciones idénticas.
- Ficha, worker de previas y exportación coinciden en un navegador real: 60 de 60 fichas.
- Hay una diferencia deliberada con el laboratorio. El filtro de faltas del laboratorio usaba el resultado de los partidos de la misma liga que empezaban a la misma hora. La app solo usa partidos con inicio anterior. La mejora de las faltas se mantiene: −0,0031 frente a −0,0031.
- No se ha probado en un iPhone real ni en WebKit (no se puede descargar aquí). El código no usa sintaxis posterior a Safari 14.

## 2. Qué incorpora (y nada más)

| Ajuste | Dónde | Fórmula (igual que en el laboratorio) |
|---|---|---|
| HlC | `nucleo37.js` + `motor38.js` | 1.ª parte = (Σ goles 1.ª parte + 0,45·300)/(Σ goles + 300) con los partidos anteriores de la liga. Coherencia: la conjunta de las dos partes se reescala por marcador final para sumar exactamente la matriz del partido (Dixon-Coles incluido). |
| AH | `nucleo37.js` + `motor38.js` | λ_local·R_L, λ_visitante·R_V con R = (Σw·real + 300)/(Σw·previsto + 300), w = e^(−días/60). Goles hasta 3, fechas estrictamente anteriores, 40 ligas. |
| C | `motores35.js` + `motor38.js` | μ de remates, tiros a puerta y faltas × (Σw·real + 100·m̄)/(Σw·previsto + 100·m̄), con la media recortada a la rejilla de líneas. m̄ son constantes del laboratorio. |
| DTS-F | `motores35.js` + `motor38.js` | Filtro de Kalman extendido por liga (q 0,0003/día, inflación entre temporadas 0,02, varianza inicial 0,04, φ 1,5). Combinación Poisson con cresta 5 y 25 pasos de Newton, ajustada con los semestres anteriores (jul–dic 2025 sin ajuste; desde 2027, cada semestre con todos los anteriores). |
| S | `lineas()` en `index.html` y `audit34.js` | Una línea más por debajo: b−n−0,5 … b+n+0,5, con el mismo margen de ±1,6. |
| Rey | `nucleo37.js` | Sin `fiable()` solo en V38. Se mantienen 66 %, 82 % sin cuota real, historial contrario, cuota 1,20, penalizaciones y una por familia. |

Todo se activa solo con el motor 7 («V38 Híbrido adaptativo»). Los demás motores no cambian.

## 3. Historial base (AH, C y DTS-F)

- **Qué guarda.** Por cada partido jugado desde el 1-7-2025 en las 40 ligas validadas, la predicción del motor base (V37 Híbrido DC sin ajustes) con solo los datos anteriores a su inicio:
  - goles previstos y reales recortados a 3;
  - media recortada de remates, tiros a puerta y faltas;
  - μ base de faltas y su componente;
  - faltas reales;
  - λ dinámica de faltas;
  - firma de los datos observados.
- **Dónde.** IndexedDB «historial38» (unos 5–6 MB) y en memoria.
- **Cálculo.** Un worker dedicado (`audit34.js`, mensaje `base38`) ejecuta el mismo `analizaCore` que la ficha.
- **Actualización incremental.** Tras cargar los datos se calculan solo los partidos que faltan, los de versión antigua y aquellos cuyo propio resultado o estadísticas cambiaron. 30 partidos nuevos tardaron 2,3 s.
- **Instalación limpia.** Se parte de `historial38.json` (17.444 registros; 5,8 MB, unos 1,3 MB comprimidos), generado con este mismo código. En cada liga se recalculan los dos partidos más recientes. Si no coinciden, se recalcula toda la liga con los datos del móvil. Sin `historial38.json`, el móvil lo calcula todo.
- **Hasta completar el historial.** La ficha lo indica, y el guardado automático y la exportación con V38 esperan a que termine.
- **Mismo historial en todas partes.** La exportación y las previas del worker reciben el historial que usa la ficha.
- **Ligas.** Las ligas que no se validaron (Chile, Paraguay) reciben los factores, pero no los alimentan.

## 4. Pruebas ejecutadas (resultados reales)

| Prueba | Resultado |
|---|---|
| Historial base app = laboratorio | 16.425 partidos, 0 discrepancias de inclusión, diferencia máxima 3,6·10⁻¹⁵ |
| Factores AH y C = tablas del laboratorio | Diferencia relativa máxima 3,2·10⁻¹⁴ (AH) y 2,6·10⁻¹⁴ (C) |
| Filtro DTS-F = laboratorio | Idéntico (1,4·10⁻¹⁵) en 4.497 partidos sin otro a la misma hora. En 5.574 con otro a la misma hora, el laboratorio incluía ese resultado: mediana 0,2 %, p95 1,7 % en la λ dinámica y mediana 0,03 %, p95 0,33 %, máximo 1,8 % en el multiplicador |
| Exportación V38 = configuración validada | 16.425 partidos. Goles, tarjetas, córners, remates y tiros a puerta: diferencia máxima 2,2·10⁻¹⁴. Rey/Top 5: 0 partidos distintos |
| Regresión V33–V37 | 4 ligas × 7 motores = 28 de 28 idénticas a V37.4 (solo cambia el campo `nucleo`: 37.4 → 38.0) |
| Contaminación futura | 8 de 8 partidos sin cambios al alterar su propio resultado, todos los posteriores de la liga y el historial de su fecha en adelante. Control: alterar el historial anterior sí cambia la predicción |
| Navegador real (Chrome, HTTPS, service worker activo) · instalación limpia con semilla | Historial listo en 1,1 s, 40 ligas en 1,7 s, comprobación de 80 partidos en 7,5 s (todos coinciden); motor predeterminado V38 |
| Instalación limpia sin semilla | 17.444 partidos calculados en el navegador en 121 s, idénticos a la semilla (máx. 8,7·10⁻¹³) |
| Ficha = exportación | 60 de 60 partidos de 2026 (Rey, Top 5 y probabilidades al céntimo de cuota) |
| Worker de previas = exportación | 15 de 15 |
| Persistencia | Al recargar: 17.444 registros, nada que recalcular (0,4 s) |
| Guardado automático | 2 previas V38 guardadas en 6,4 s, iguales a la ficha y conservadas al recargar |
| Actualización desde V37.4 | Caché del service worker v374 → v380; previas V37 conservadas y previas V38 añadidas; historial cargado (17.444); motor V38 (no había preferencia guardada) |
| Rendimiento, 40 ligas cargadas | Ficha de hoy: V37 2,7–3,3 s, V38 2,7–3,0 s. Ficha de partido jugado: 1,1 s en ambos. Lista: 7,9 ms (V37) frente a 10,4 ms (V38) por partido. AH 500 fechas: 3 ms; C: 8 ms; ajuste DTS: 25 ms. Exportación +10–20 % de tiempo. IndexedDB 7,7 MB; memoria JS 93 MB |
| Safari | Sin sintaxis posterior a Safari 14 (esbuild). **No probado en WebKit ni en iPhone real** |

Un error se detectó y se corrigió durante las pruebas: un comentario anulaba `opt34` y la Rey de la ficha difería de la exportación en 18 de 60 partidos. Tras la corrección, 60 de 60.

## 5. V38 frente a V37.4 (40 ligas, 2026, núcleo y selector reales)

| Grupo | Log loss | Holm |
|---|---|---|
| 1.ª parte / 2.ª parte | −0,0091 / −0,0096 | sí |
| Descanso/final · parte con más goles | −0,0058 · −0,0151 | sí |
| Ambos marcan · total Más/Menos · por equipo | −0,0009 · −0,0007 · −0,0007 | sí |
| 1X2 | −0,0003 | no |
| Remates · tiros a puerta · faltas | −0,0024 · −0,0010 · −0,0038 | sí |
| Córners · tarjetas | 0 | — |

- Rey: 79,61 % → 79,78 %, no significativo. Hay Rey en el 100 % de los partidos (antes, en el 97,7 %).
- Top 5 completo: 76,15 % → 76,45 % (p = 0,12).

## 6. Diferencias conscientes y límites

1. DTS-F usa solo partidos con inicio anterior; el laboratorio incluía los de la misma hora. Es una corrección de contaminación, y la mejora se mantiene.
2. Las faltas no se muestran en la app (filtro de mercados de faltas vacío desde V36). Por eso C-faltas y DTS-F solo cambian las probabilidades exportadas, no la ficha ni la selección.
3. Las constantes de contracción de C (m̄) se calcularon una vez con la muestra del laboratorio y quedan fijas.
4. Semestres de DTS-F a partir de 2027: cada semestre se ajusta con todos los anteriores (generalización del esquema anidado validado).
5. Quien eligió un motor en Ajustes lo conserva; V38 es el predeterminado sin preferencia.
6. `?prueba38` en la dirección expone funciones internas para las pruebas automáticas. No cambia nada más.

## 7. Archivos

Nuevos: `motor38.js` y `historial38.json`. Modificados: `motores35.js`, `nucleo37.js`, `audit34.js`, `index.html`, `sw.js` y `README.md`. Sin cambios: `api/` (proxy), `export36.js`, `zip36.js`, `ajustes35.js` y `pako_deflate.min.js`.
