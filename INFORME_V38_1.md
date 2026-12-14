# Informe técnico · V38.1

Base: V38.0. **No cambia ninguna fórmula, parámetro ni coeficiente** (HlC, AH, C, S, DTS-F, Rey y Top 5 iguales). No cambian las APIs ni el proxy (`api/` idéntico). V37.4 no se ha tocado.

## 1. Comprobaciones de la auditoría de 90 días

### 1.1 Partidos «completos» (V37 2.768 frente a V38 2.650) y Top 5 resueltas (−140)
- **Causa (confirmada):** selecciones de **«Goles por partes»** en ligas cuyo archivo no trae goles al descanso (ARG, BRA, USA, MEX, BOL, COL, PER, ECU, VEN, JPN, AUT, SWZ, POL, ROU, DNK, NOR, SWE, FIN, IRL…). Esas selecciones nunca se pueden resolver, así que el partido no queda «completo».
- V38 elige ese mercado más a menudo porque HlC sube su probabilidad.
- Réplica con los datos del laboratorio (15-9 a 13-12, 3.481 partidos):
  - Completos: V37 2.710 frente a V38 2.595 (−115).
  - Top 5 resueltas: 16.586 frente a 16.457 (−129).
  - «Goles por partes» pendientes: 730 frente a 859 (+129).
- La diferencia de tamaño con tu auditoría (3.553 partidos, −118 y −140) se explica por el periodo; el mecanismo es el mismo.
- **No es un error de fórmula.** Corregirlo exige excluir ese mercado en esas ligas, lo que cambia la Top 5. V38.1 no puede hacerlo porque prohíbe tocar la Top 5. **Pendiente de tu decisión.**

### 1.2 Faltas ocultas
- **Es intencionado, no un error.** La lista `MERCADOS_ES.faltas` está vacía desde V37 («hasta disponer de sus ligas»): bet365 España no ofrece faltas en ninguna liga configurada.
- DTS-F y C-faltas sí calculan y salen en la exportación, pero no se muestran en la ficha ni en la Rey o la Top 5.
- Para activarlas basta con añadir los códigos de liga a esa lista. Es un cambio de producto, no de fórmula. **Pendiente de tu decisión.**

### 1.3 Límite del 82 % sin cuotas reales
- La regla `p > 0,82` de la Rey **solo se aplica al motor V33 original**. En V34 a V38 no existe.
- El límite que ves es la cuota mínima: con cuota justa, 1,20 equivale a p ≤ 83,33 %. Es deliberado (mínimo de 1,20) y no es un error.
- Consecuencia observada: muchas selecciones de la lista «Mejores» quedan justo en 83 % con cuota justa 1,20, porque el orden es por confianza.

### 1.4 Corrección de datos históricos
- **Error confirmado y corregido.** En V38.0, si cambiaba un dato antiguo, solo se recalculaba el registro de ese partido; los posteriores de la liga conservaban valores calculados con el dato viejo.
- V38.1 recalcula todos los registros posteriores de esa liga. Lo mismo ocurre si llega tarde un partido de una fecha anterior.
- Prueba en Chrome (SP1, un gol más en un partido del 15-9-2025):
  - Anteriores cambiados: 0.
  - Posteriores recalculados: 498 de 498.
  - Frente a recalcular la liga entera desde cero: solo 9 registros difieren, en el último decimal (≈1e-16). Son registros anteriores a la corrección: es la diferencia de redondeo normal entre la semilla y el cálculo del móvil.

### 1.5 Solo datos anteriores en AH, C y DTS-F
- Base, HlC y DTS-F usan solo partidos de días anteriores de la misma liga. AH y C usan solo registros de fechas anteriores de todas las ligas. Los partidos del mismo día quedan siempre fuera, aunque sean a la misma hora.
- **Caso límite confirmado (no corregido):** partidos que empiezan de madrugada (00:00–02:00, hora de Madrid) usan resultados de partidos del día anterior que aún se estaban jugando.
  - Afecta a 496 de 17.444 partidos del historial (2,8 %). Solo 37 son de la misma liga; el resto entra únicamente en AH y C.
  - Cambio del factor AH: como máximo ≈1 % en una estimación pesimista.
  - **No afecta a las previas en directo**, porque ese resultado todavía no existe en el momento de guardarlas. Sí afecta a las reconstrucciones y a las auditorías.
  - El corte por día lo usan también V33 a V37 y el laboratorio validado. Pasar al corte por hora cambia números validados y V37.4, así que **queda pendiente de tu aprobación**.

### 1.6 Semilla del historial
- La semilla de V38.0 se calculó con la hora del partido. El móvil calcula con la fecha del día, y 5.031 de 17.444 registros diferían; el móvil los habría recalculado al detectar la diferencia.
- V38.1 incluye una semilla calculada como el móvil (17.444 registros, 5,8 MB).

### 1.7 Otro error corregido
- En la exportación, el motivo de no ser Rey decía «fiabilidad insuficiente» con V38, que ya no exige fiabilidad. Ahora dice «menor puntuación».
- Solo afecta al texto; las selecciones no cambian.

## 2. Cambios visuales
- **Predicciones de hoy:** pestaña nueva en la barra inferior, con el orden Partidos | Predicciones | Ligas y estadísticas | Ajustes.
  - Doce categorías.
  - Cada lista sale de la Rey (en «Mejores») o de la mejor selección de la Rey o la Top 5 en esa categoría. Por tanto usa las probabilidades del motor y los filtros validados.
  - Cada partido aparece una sola vez por categoría y la cuota es siempre ≥ 1,20.
  - El orden es por puntuación de confianza del selector y no hay número máximo.
  - Cada pronóstico indica si viene de una previa guardada o de una reconstrucción.
  - El resultado se actualiza con acierto o fallo.
  - El desplegable «¿Por qué este pronóstico?» sale cerrado. Tocar el partido abre su ficha.
- **Tendencias:** pestaña nueva en la ficha, con selector local o visitante.
  - Frases solo con estadísticas reales y mínimos de muestra.
  - Iconos ↑ ↓ ·.
  - Solo informativa: no cambia ningún cálculo.
- **Marcador en rojo #FF0000:** solo el número del marcador, en el calendario y en la ficha. Los verdes de acierto y forma no cambian.

## 3. Pruebas realizadas
| Prueba | Resultado |
|---|---|
| Regresión matemática V38.0 frente a V38.1 (exportación real del worker; SP1, SC0 y ARG; motores V33, 5, 6 y V38) | 6.248 registros, 0 diferencias |
| Predicciones en Chrome, 12-12 antes de los partidos (89 previas automáticas) | 0 partidos repetidos, 0 cuotas < 1,20, orden correcto, 0 selecciones fuera de Rey o Top 5 |
| Predicciones después de los partidos (115 partidos, incluidas reconstrucciones) | Acierto o fallo coincide con un cálculo independiente en 320 de 320 casos comprobables |
| Predicciones con el motor V37 (reconstrucción) | 353 de 353 coincidencias |
| Explicación frente al motor | Cita la misma probabilidad, cuota y fiabilidad (casos) que el motor |
| Ficha abierta desde Predicciones | La Rey es igual en V38 y en V37 |
| Listas pintadas frente a listas calculadas | Iguales en las 12 categorías |
| Color del marcador | Rojo en la lista y en la ficha; la jornada de Ligas y el verde de forma no cambian |
| Exportación completa en Chrome (18.496 partidos, todo el histórico, V38, todos los candidatos) | 0 errores. Corte a mitad (9.269), recarga y reanudación con «9.269 recuperados». ~3 min en total. Informe más 3 partes de 59, 60 y 43 MB |
| Reciclado del worker de exportación | Salida idéntica a la de un solo worker (1.879 registros, sin contar la marca de hora) |
| Corrección de datos históricos | Ver 1.4 |
| Sintaxis Safari 14 (esbuild) | Correcta en todos los archivos |

## 4. Pendiente (no comprobado)
- **Safari real e iPhone: no probados.** Solo se ha comprobado la sintaxis para Safari 14 y las pruebas funcionales en Chrome. Hay que probar en el iPhone:
  - La pestaña Predicciones y la ficha.
  - La exportación completa por partes, incluida la reanudación tras cerrar Safari.
  - Que Safari permite descargar las partes de ~60 MB.
- Tiempo de la exportación en iPhone: no medido. En Chrome de escritorio fueron ~3 min. En el móvil cabe esperar varias veces más.
- Decisiones tuyas: «Goles por partes» en ligas sin descanso (1.1), activar faltas (1.2) y corte por hora en partidos de madrugada (1.5).
