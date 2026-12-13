# Informe técnico · V36.1 (exportación de auditoría)

## 1. Causa del bloqueo

**Causa principal: memoria acumulada por la serialización de la exportación.** No hay ningún bucle infinito ni error matemático.

- La V36 guardaba en el worker toda la exportación sin comprimir hasta el final. Cada registro con «todos los candidatos» ocupa unos **94 KB** de JSON (medido: 72 KB de pronósticos, 8,5 KB de líneas de ficha, 7,4 KB de mercados comunes y 7,1 KB de parámetros).
- Con 6 motores hay al menos 6 registros por partido. A 730 partidos eso son unos 4.400 registros, es decir, **~410 MB** solo en texto. Además, el archivo final se montaba de golpe en un último Blob. Para 1.155 partidos harían falta unos 650 MB o más.
- Safari en iPhone cierra el worker cuando supera su límite de memoria y lo hace **sin avisar a la página**. Por eso la barra se quedó congelada con «0 errores»: la interfaz esperaba un mensaje que no iba a llegar. «NOR · V35 Shots · 60 cálculos» es simplemente el punto en el que se agotó la memoria. Ese cálculo no tiene nada especial.

Lo que he descartado:

| Posible causa | Diagnóstico |
|---|---|
| Caché de los motores | Acotada (16 y 32 entradas); no crece |
| Bucle en el cálculo | No; se reproduce la NOR sintética completa sin bloqueo |
| Hilo principal | No calculaba nada; solo esperaba mensajes |
| Serialización JSON acumulada | **Sí** |

Matiz importante: no he podido reproducir el fallo en un iPhone real. Lo de que es la memoria es una deducción a partir del tamaño medido, el número de registros y el comportamiento descrito. Si existiera además un bloqueo de cálculo real, ahora quedaría registrado y aislado (punto 2.4).

## 2. Cambios realizados

1. **Compresión progresiva por registro.** Cada registro se serializa y se comprime (deflate, pako) en cuanto se crea. En memoria solo queda una copia ligera con los campos que necesitan el resumen y la comparativa.
2. **Procesamiento por bloques (una liga cada vez).** El worker devuelve la liga ya comprimida y libera su memoria. El hilo principal solo guarda bytes comprimidos (relación ~8:1).
3. **ZIP.** Un único archivo `auditoria_json_V36.zip` o `auditoria_csv_V36.zip`, con los mismos archivos de siempre dentro. El ZIP se monta concatenando segmentos deflate y combinando los CRC, sin descomprimir ni copiar todo el contenido.
4. **Aislamiento de fallos.**
   - Si el worker no da señales durante 7 min con la app visible, o si muere, se detiene.
   - Si se sabe qué motor estaba calculando, la liga se repite sin ese motor.
   - Si no se sabe, la liga se reintenta una vez.
   - Cada fallo queda registrado en `informe.info.fallosExportacion` (liga, motor, motivo, partidos y fase), en los avisos y en el contador de errores. Los fallos de un motor dentro del worker también se registran y no detienen los demás.
5. **Interfaz operativa.** Todo el cálculo sigue en el worker. El progreso se actualiza cada segundo con procesados, pendientes, errores, incompletos, fase, tiempo transcurrido y tiempo restante estimado. Si la app pasa a segundo plano, el vigilante se pausa.
6. **Cancelar y reanudar.** Cada liga terminada se guarda en IndexedDB. Cancelar conserva lo hecho, y al exportar de nuevo el mismo día con la misma configuración se reanuda sin repetirlo. Al terminar se borran los datos temporales. Si IndexedDB no está disponible, la exportación funciona igual, pero sin poder reanudarse.
7. **Fórmulas, motores, Rey, Top 5, APIs y diseño:** sin cambios. Archivos nuevos: `export36.js`, `zip36.js` y `pako_deflate.min.js` (MIT), todos estáticos y compatibles con Vercel.

## 3. Pruebas ejecutadas

Todas en Node, con el código real del worker y workers simulados asíncronos. Los datos son sintéticos: SP1 (parámetros archivados) y NOR (ajuste local), con los 6 motores y todos los candidatos.

| Prueba | Resultado |
|---|---|
| JSON V36.1 frente a V36: 348 registros | Idénticos en contenido y orden |
| Informe JSON (resumen, comparativa, diferencias) | Idéntico; solo cambian `generado`, el texto `criterio` (ahora «seis motores») y el campo nuevo `fallosExportacion` |
| CSV: auditoria, mercados, parametros, resumen, diferencias, comparativa, cobertura | Idénticos byte a byte |
| Tamaño | 32,5 MB de JSON → ZIP de 4,1 MB (CSV 74,5 MB → 4,4 MB) |
| ZIP | `unzip -t` sin errores; CRC verificados |
| Motor bloqueado simulado (NOR · V35 Shots) | Se detiene, se registra el fallo y NOR se exporta sin Shots; el resto sigue |
| Worker muerto simulado (falta de memoria) | Se registra, la liga se reintenta y los registros salen idénticos |
| Cancelar tras 1 liga y reanudar | Recupera la liga guardada, calcula el resto y el resultado es idéntico a una exportación completa |
| Sintaxis de todos los scripts | Correcta |

**No probado:** Safari en un iPhone real ni la interfaz en un navegador, porque aquí no tengo dispositivo. La estimación para tu exportación completa, extrapolada de lo medido, es de unos 80 MB comprimidos frente a más de 650 MB antes. Confírmalo con la misma exportación que falló.
