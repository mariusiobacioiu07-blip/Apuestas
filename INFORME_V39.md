# V39 · Informe de implementación

Fecha: 14-12-2026. Base: V38.6 (intacta en su carpeta: index.html md5 46bf75b0…, motor38.js 6392d6cc…). Entrega: `Pronosticos_V39_Vercel.zip`.

## 0. Resumen

- **Ya funciona** con los datos que tiene la app y con respuestas de API simuladas, probado en Chrome (no en un iPhone real):
  - competiciones UEFA en inicio y fichas;
  - motor V39;
  - jugadores, alineaciones, bajas;
  - versiones original/recalculada y exportación.
- Las **ligas nacionales** calculan exactamente igual que V38: 40 de 40 fichas idénticas en la regresión.
- **Dependen de tus claves y del diagnóstico** en tu iPhone, así que **no se declaran completas**:
  - todo lo que lee datos nuevos de PitchAPI (catálogo y calendario UEFA, alineaciones, actualización de jugadores);
  - las lesiones de API-Football.
- **Crear apuesta** queda preparada y **desactivada**, como pediste.

## 1. Funcionalidades implementadas

| Funcionalidad | Estado | Qué depende de verificación |
|---|---|---|
| Motor V39 en Ajustes (motores anteriores conservados; V38 sigue disponible) | Implementado y probado | — |
| Ligas nacionales con V39 = cálculo V38 idéntico | Probado: 40/40 fichas iguales (Rey, Top 5, goles esperados) | — |
| Champions, Europa League y Conference en la lista de competiciones y en Inicio (sin pestaña nueva) | Implementado; probado con calendario simulado | Que PitchAPI tenga esas competiciones y sus nombres en el catálogo (`api/v39.js` las busca por nombre) |
| Histórico UEFA 2025-26 y 2026-27 hasta el 13-12-2026 (1.683 partidos con goles, descanso, remates, tiros a puerta, córners, faltas y tarjetas) | Implementado | — |
| Resultados UEFA posteriores | Mismo mecanismo que las ligas solo-PitchAPI (resultado y estadísticas del partido) | Campos reales de PitchAPI en partidos UEFA |
| Ficha UEFA: Resumen (Rey y Top 5 solo con mercados validados), Equipos, Alineaciones, Tendencias, Goles, Córners, Tarjetas, Tiros y faltas | Implementado y probado | — |
| Mercados europeos descalibrados o sin mejora | Los informativos llevan la marca «Informativo · no fiable como pronóstico» y nunca entran en la Rey ni en el Top 5. Los descartados no se muestran | — |
| Actualización automática del modelo europeo (tras cada partido nacional con equivalencia y cada partido UEFA; sin duplicados; los datos ausentes no cuentan) | Implementado. El estado se guarda en el dispositivo | Nombres de equipos de PitchAPI en UEFA (se emparejan por alias, nombre o similitud ≥0,9) |
| Previa UEFA original guardada antes del inicio (al abrir la ficha y automática para las próximas 36 h con la app abierta) | Implementado y probado | — |
| Partido UEFA ya jugado sin previa guardada | No se muestra pronóstico: el modelo en línea no puede reconstruirlo sin información posterior | — |
| Jugadores en Equipos: nombre, posición, PJ, titularidades, minutos, remates, a puerta, fuera, faltas cometidas y recibidas, amarillas, rojas, goles, asistencias, últimos 10 partidos, temporada anterior, importancia. Al tocar un jugador se ve el detalle | Implementado: 641 equipos (cinco grandes y ligas con equipos en Europa), datos hasta el 13-12-2026 | Actualización posterior con `/matches/{id}/players` de PitchAPI (lector preparado; nombres de campos sin verificar) |
| Importancia individual (titular habitual, índice de su grupo, «determinante» en remates) | Descriptiva; no toca el motor | — |
| Pestaña «Alineaciones»: estimada (modelo propio), probable de la API y oficial confirmada, marcadas por separado; titulares, suplentes disponibles y posiciones | Implementado y probado. Funciona días antes sin alineaciones oficiales | Valores reales de `confirmed` en PitchAPI |
| Bajas y disponibilidad por equipo: jugador, motivo, estado (oficial del proveedor / estimado / dudoso / desconocido), importancia, fecha y fuente | Implementado y probado con API-Football simulado | Campos reales de `/injuries` |
| Sanciones por amarillas | Solo **estimadas**, nunca confirmadas, en LaLiga, Premier, Bundesliga y Serie A, con su fiabilidad medida. Ligue 1 y UEFA: «desconocida» | Eventos posteriores al 13-12 desde PitchAPI (si falta alguno: «desconocida») |
| Sanciones por roja del último partido | **Estimadas**, con su duración típica medida | Eventos reales de PitchAPI |
| Versiones del pronóstico: original permanente; «Recalcular pronósticos» solo con las dos alineaciones oficiales y antes del inicio; selector «Original \| Recalculado»; fecha, fuente de las alineaciones y motor de cada versión; bloqueo total tras el inicio (botón y lógica); el original nunca se sobrescribe; una sola versión recalculada | Implementado y probado (UEFA y nacional) | Alineaciones oficiales reales |
| Recalculado nacional | Se aplica el único ajuste validado: remates × exp(0,306·F) con el once oficial, solo en las cinco grandes y solo en esta versión | — |
| Recalculado UEFA | Mismo modelo con el estado del momento (no hay ajuste por alineación validado en Europa; se indica) | — |
| Predicciones y Cuotas altas | Siguen igual: solo pronósticos originales; no incluyen UEFA (sus motores son V33–V38) | — |
| Exportación | El ZIP de pronósticos añade `v39_versiones.json`: originales UEFA, originales nacionales con recálculo y recalculados, con el mismo id_partido, evaluación por separado y la especificación de Crear apuesta | — |
| Evaluación separada original/recalculado | Implementada: el recalculado se reevalúa con sus datos guardados y el resultado real | — |
| Crear apuesta (LaLiga, Premier, Bundesliga, Serie A, Ligue 1, UCL, UEL, UECL; bajo la Rey y el Top 5) | **Preparada y desactivada**. Especificación guardada (2 modalidades 5–6 y 7–8, máximo 10 selecciones, sin cuota máxima ni 1,20 individual). No genera combinaciones ni presenta cuotas conjuntas | Modelo validado de 3–10 sucesos y cuotas conjuntas reales |
| Diagnóstico de APIs (`diagnostico.html` + `api/diag.js`) | Incluido. **Necesita tu iPhone y tus claves** | Todo lo de §5 |

## 2. Pendientes (no se declaran completas)

1. Ejecutar el diagnóstico en tu iPhone (dos días distintos), con tus claves. Mientras tanto no está verificado:
   - si PitchAPI tiene las tres competiciones UEFA y con qué nombres;
   - las alineaciones probables y oficiales (`confirmed`) y sus posiciones;
   - las estadísticas individuales reales (faltas cometidas y recibidas, remates, tiros a puerta, minutos);
   - las lesiones y sanciones de API-Football;
   - la actualización incremental real.
2. Activar la actualización de los datos de jugadores con PitchAPI cuando el diagnóstico confirme los campos. Hasta entonces, los datos de jugadores llegan al 13-12-2026 y las sanciones por amarillas posteriores salen «desconocidas» si faltan eventos.
3. Crear apuesta: modelo conjunto de 3–10 sucesos y cuotas conjuntas reales (fuera del alcance actual).
4. Efecto validado «dos determinantes ausentes → remates ×0,93»: no se aplica porque su validación usó ausencias reales de la convocatoria, no partes de lesiones. Se evaluará cuando haya lesiones reales verificadas.
5. Licencia: los datos de `v39/` salen de Opta (Pannadata): solo uso personal.

## 3. Pruebas

**Funcionales** (Chrome sin cabeza, 390×844, reloj fijo 15-12-2026 18:00, datos de liga hasta el 12-12, PitchAPI y API-Football simulados):
- Motor V39 seleccionado y guardado; texto explicativo correcto.
- UEFA:
  - 470 / 459 / 755 filas cargadas;
  - catálogo y calendario simulados enlazados;
  - el partido aparece en Inicio, en su grupo «Europa · Champions League».
- Ficha UEFA:
  - pestañas Resumen, Equipos, Alineaciones, Tendencias, Goles, Córners, Tarjetas, Tiros y faltas;
  - goles esperados 2,2–1,5;
  - Rey y Top 5 solo con mercados validados;
  - los informativos aparecen marcados.
- Recálculo:
  - sin alineaciones oficiales, bloqueado con su motivo;
  - con ellas, se crea la versión recalculada y un segundo intento se rechaza;
  - el original queda intacto;
  - pasado el inicio, se rechaza también por lógica («El partido ya ha comenzado»).
- Partido nacional (Real Madrid–Barcelona simulado):
  - original guardado (previa V38);
  - recalculado con F = −0,133 / +0,049 (remates ×0,960 / ×1,015);
  - la Rey original no cambia;
  - el selector muestra ambas versiones.
- Evaluación tras el resultado (2-1 simulado): el recalculado se evalúa por separado (Rey ✓, Top 5 5/5). En la exportación hay 4 versiones de 2 partidos, sin duplicar partidos.
- Equipos: jugadores con totales y detalle; bajas desde API-Football simulado («Baja según el proveedor», importancia Alta).
- Errores de página: ninguno (solo los 404 esperados de las respuestas simuladas sin datos).

**Regresión con V38.6:** 40 partidos nacionales de 7 ligas. Rey, Top 5 y goles esperados idénticos en los 40.

**Matemáticas** (laboratorio, sin cambios): todas las pruebas de `v39_modulos.js` pasan:
- equivalencia Python–JS ≤ 10⁻¹⁴;
- simulador de proveedores sin duplicados;
- correcciones exactas.

**Sintaxis:**
- `v39app.js` y `api/v39.js`: ES2020;
- `v39_modulos.js`: ES2019;
- index.html: ES2021, como V38.6.
- Todo es compatible con Safari 14 o posterior.

## 4. Comparación con V38.6

| | V38.6 | V39 |
|---|---|---|
| Ligas nacionales (pronósticos) | V38 | Idénticos (V38) + versión recalculada opcional |
| Competiciones UEFA | No | Sí, con modelo europeo validado y mercados filtrados |
| Jugadores, alineaciones y bajas | No | Sí (datos hasta el 13-12 + APIs pendientes de verificar) |
| Pestañas principales | 4 | 4 (sin cambios). En la ficha: «Alineaciones» |
| Carga de 40 ligas (Chrome, mismo equipo) | 2,0 s | 2,0 s |
| Abrir ficha nacional | 3,86 s | 3,93 s |
| Jugadores y bajas de los dos equipos | — | 0,57 s (dos archivos de unos 39 KB; comprimidos, menos) |
| Memoria JS tras cargar y abrir ficha | 116 MB | 85 MB (la medida varía con la recolección de memoria: sin aumento apreciable) |

Datos nuevos:
- se descargan solo cuando hacen falta;
- `europa.json` 235 KB, `uefa.json` 214 KB y uno o dos archivos de equipo por ficha;
- en Vercel ocupan unos 25 MB en total, pero el móvil no los descarga todos.

## 5. Cobertura real de las APIs

**No verificada:** no tengo tus claves y todas las respuestas usadas en las pruebas son simuladas.

| Comprobación | Cómo se verifica | Requiere |
|---|---|---|
| Estadísticas individuales, faltas cometidas y recibidas, remates y tiros a puerta | `diagnostico.html` (inventario y equivalencia PitchAPI ↔ API-Football) | **Tu iPhone y tus claves** |
| Alineaciones probables y confirmadas | Igual (`lineup_type`, `confirmed`) | **Tu iPhone y tus claves** |
| Lesiones y sanciones | Igual (`/injuries`, `/sidelined`) | **Tu iPhone y tu clave de API-Football** |
| Cobertura de UCL, UEL y UECL | Igual (catálogo y partidos) | **Tu iPhone y tus claves** |
| Actualización incremental y correcciones | Ejecutarlo dos días distintos | **Tu iPhone, dos días** |

## 6. Limitaciones detectadas

- Nombres de equipos UEFA de PitchAPI: se emparejan con alias reales, nombre exacto o similitud ≥0,9. Si alguno no se reconoce, usa la fuerza de su liga y la ficha lo indica.
- Mercados europeos informativos (remates, tiros a puerta, faltas, +2,5 goles, tarjetas +3,5/+4,5, X2): mejoran a la media, pero están descalibrados. No se usan como pronóstico.
- Partidos UEFA ya jugados sin previa guardada: no hay pronóstico, para no usar información posterior.
- Sanciones: siempre estimadas. Ligue 1 y UEFA, desconocidas.
- Datos de jugadores: llegan al 13-12-2026 hasta que se verifique y active la actualización desde PitchAPI.
- El recálculo nacional solo cambia los remates (único ajuste validado), así que la Rey y el Top 5 a menudo coinciden con el original.
- No probado en un iPhone real ni en Safari real.

## 7. Contenido del ZIP

App V38.6 completa, más estos cambios:
- `v39_modulos.js`, `v39app.js`, `v39/`, `api/v39.js`, `diagnostico.html`, `api/diag.js`.
- Modificados: `index.html` (integración), `nucleo37.js` (pestaña «Alineaciones»), `motores35.js` (gancho del ajuste de remates, activo solo durante el recálculo) y `sw.js` / `audit34.js` (versiones de caché).
- `api/pitch.js` y `api/datos.js` no cambian.
