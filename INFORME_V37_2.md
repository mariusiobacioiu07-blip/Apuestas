# V37.2 · Consistencia app ↔ exportación y mantenimiento

## 1. Causa de la discrepancia (Atlético de Madrid–Valencia, 13/12/2026)
**La app y su exportación coinciden. El error estaba en mi auditoría anterior.**
- El «ejemplo real» de esa auditoría no salió de tu iPhone. Salió de mi arnés de laboratorio, que no tiene:
  - las cuotas reales que tu iPhone capturó antes del partido;
  - la temporada 2024/25 completa.
- Lo presenté como «extraído del funcionamiento de la aplicación», y eso fue un error mío.

**Prueba con tu exportación real** (`auditoria_json_V36_parte01de15`, motor V36 Híbrido; en LaLiga, V37 = V36 porque hay remates):

| | Tu captura (V37.1) | Tu exportación real | Mi arnés (sin cuotas) |
|---|---|---|---|
| Rey | Menos de 3,5 tarjetas Valencia · 77 % | Menos de 3,5 tarjetas Valencia · 0,7744 · acierto | Gana cualquiera (12) · 0,788 |
| Top 1 | Más tiros a puerta Ath Madrid · 83 % | 0,8243 · fallo | 0,8243 |
| Top 2 | Menos de 3,5 tarjetas Ath Madrid · 81 % | 0,8044 · acierto | 0,8044 |
| Top 3 | Menos de 3,5 tarjetas Valencia · 77 % | 0,7744 · acierto | Gana cualquiera (12) |
| Top 4 | Más de 1,5 goles · 77 % | 0,7697 · acierto (cuota real 1,22) | Menos de 3,5 tarjetas Valencia |
| Top 5 | Más córners Ath Madrid · 77 % | 0,7659 · acierto | Más de 1,5 goles |

**Por qué cambia:** en tu exportación, «Gana cualquiera (12)» (79,1 %) tiene **cuota real previa de Bet365 de 1,17**, capturada el 13/12 a las 03:36 UTC.
- Motivo registrado: «cuota real inferior a 1,20». Por eso no entra ni en la Rey ni en el Top 5.
- Mi arnés no tenía esa cuota, usó la justa (1,27) y la dejó pasar.

## 2. Unificación del cálculo
- **Antes:** `analizaCore` (cálculo de todos los mercados + Rey + Top 5) y `bloqueOU` estaban copiados en `index.html` y en `audit34.js`.
  - La lógica era equivalente; solo cambiaban instrumentación y textos.
  - Aun así, podían divergir en una actualización futura.
- **Ahora:** están en un único archivo, **`nucleo37.js`**, que cargan tanto la ficha de la app como el worker de exportación. Hay una sola implementación.
- **Funciones de cálculo auxiliares (43):** idénticas en la app y en el worker.
- **Solo difieren** (prueba 1):
  - `pool35`: la app usa las ligas en memoria; la exportación recibe ese mismo conjunto desde la app.
  - `analiza`: el envoltorio de la ficha.
- **Resto del flujo revisado, igual en la app y en la exportación:**
  - datos anteriores al partido (`P` con `t < partido`);
  - simulación de fiabilidad de la temporada hasta ese partido;
  - cuota real previa capturada (`offers34`) o justa;
  - filtro de 1,20, penalizaciones e historial contrario;
  - orden de candidatos, desempates y motor elegido.
- **Sin redondeo:** se usa la probabilidad completa. El porcentaje mostrado (`Math.round`) ahora se exporta también.
- **La ficha de un partido terminado siempre es una reconstrucción.** La app nunca restaura el pronóstico guardado: la variable `replay` no se asigna en ninguna parte. Lo guardado solo existe en la exportación como «previo registrado».

## 3. Exportación
- **Nuevo selector «Modalidad»:**
  - **A. Lo que muestra la app (reconstrucción):** solo reconstrucciones, iguales a la ficha.
  - **B. Pronósticos guardados antes del partido:** solo los pronósticos archivados, sin recalcular.
    - Cada partido sin pronóstico guardado aparece en los avisos como «sin pronóstico previo registrado · partido · motor».
    - Nunca se sustituye por una reconstrucción.
- **Campos nuevos por partido:**
  - `calculado` (fecha y hora del cálculo);
  - `nucleo` (versión del núcleo, «37.2»);
  - `modalidad`.
- **Campo nuevo por candidato:** `porcentajeMostrado`.
- **Campos que ya existían:**
  - motor y componente de cada familia;
  - goles esperados (`xgLocal`/`xgVisitante`);
  - Rey;
  - Top 5 por posición;
  - todos los candidatos con probabilidad, cuota justa, cuota real, fuente, captura, cuota usada en el filtro, si cumple 1,20, resultado y motivos de selección o descarte (Top 5 y Rey);
  - probabilidades de todos los mercados comunes y de todas las líneas de la ficha;
  - observados;
  - parámetros.

## 4. Mantenimiento
- **Motor predeterminado V37 Híbrido DC.** Si ya elegiste otro motor, se respeta.
- **Componentes en la ficha** también con V37. Dixon-Coles ya no se etiqueta como K12.
- **Motivos de los respaldos:** nuevo desplegable «Motivos de los respaldos» en la ficha.
- **«Cómo se calcula»:** ahora describe el motor seleccionado (Integral, Dixon-Coles, IntegralFD, K12).
- **Transición a 2027:**
  - los coeficientes archivados cubrían 2024–2026;
  - desde las temporadas 2027 se reutilizan los de 2026, que se ajustaron solo con temporadas anteriores (sin información futura), en lugar de reentrenarlos en el teléfono sin validar;
  - las temporadas 2024–2026 no cambian (prueba 5).

## 5. Descanso/final con Dixon-Coles
- El 1X2 final implícito en descanso/final se separa del 1X2 corregido por Dixon-Coles hasta 1,1 puntos (0,9 de media).
- **No se ha modificado:** no hay validación experimental que justifique otro cálculo.

## 6. Pruebas ejecutadas

| Prueba | Resultado |
|---|---|
| 1. Implementación única | `analizaCore` y `bloqueOU` solo en `nucleo37.js`; los cargan la app y el worker. 43 funciones de cálculo idénticas. |
| 2. Regresión V37.1 → V37.2 con datos reales y el worker real (SP1, ARG, FIN; motores K12, V36 y V37; septiembre–diciembre de 2026) | 987 registros y 1.972.360 campos de candidatos: **0 diferencias** en Rey, Top 5, candidatos, cuotas, filtros, motivos, resultados y mercados |
| 3. Atlético–Valencia | Tu exportación real coincide con tu captura en la Rey y en las 5 posiciones. Diferencia explicada por la cuota real de 1,17. |
| 4. Modalidad B | FIN sin pronósticos guardados: 47 avisos «sin pronóstico previo registrado» y ninguna reconstrucción mezclada |
| 5. Transición a 2027 | 2025 y 2026 iguales a V37.1; en 2027, los β archivados de 2026 |
| Sintaxis | `index.html`, `nucleo37.js`, `audit34.js` y `motores35.js` sin errores |

**Limitaciones:**
- No dispongo de tus filas, cuotas capturadas ni pronósticos guardados actuales. La comparación ficha ↔ exportación con tus datos exactos solo se puede hacer en tu iPhone.
- No se ha probado en Safari real.

## 7. Diagnóstico desde tu iPhone
1. Sube V37.2. En Ajustes debe aparecer «Versión de la app: V37.2».
2. Abre un partido terminado (por ejemplo, Atlético–Valencia) y apunta la Rey y el Top 5.
3. Exporta con la configuración «V37 Híbrido DC», «Lo que muestra la app (reconstrucción)», periodo «Ayer» u «Hoy», la liga del partido y JSON, con «Incluir todos los candidatos» marcado.
4. En el JSON, busca el `id` del partido:
   - `rey` y `top` deben coincidir con la ficha;
   - `porcentajeMostrado` debe coincidir con lo que ves;
   - para cualquier candidato que «falte», mira `motivoTop`, `motivoRey`, `cuotaReal`, `fuente` y `captura`.
5. Si algo no coincide, envíame ese JSON y una captura de la ficha: con tus datos se puede localizar la causa exacta.
