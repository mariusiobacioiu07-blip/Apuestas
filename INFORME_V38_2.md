# Informe técnico · V38.2 (pestaña Predicciones)

Base: V38.1. Solo cambia la pestaña Predicciones (index.html).
- Sin cambios: motor38.js, motores35.js, nucleo37.js, export36.js, api/ y historial38.json. audit34.js solo cambia el número de versión.
- Por tanto no cambian las matemáticas de V38, la Rey, el Top 5 ni la exportación.

## Selección
Para cada partido se recorren **todos los candidatos** del motor elegido, con las probabilidades que ya calcula. Un candidato es válido si cumple todo esto:

| Categoría | Selecciones que entran | Probabilidad mínima |
|---|---|---|
| Ambos marcan | solo «sí» | 75 % |
| Más de 2,5 goles | solo esa línea | 75 % |
| Más de 1,5 goles | solo esa línea | 80 % |
| Victoria directa | Gana local / visitante | 70 % |
| Doble oportunidad | 1X, X2, 12 | 80 % |
| Goles por equipo, por mitades, córners, tarjetas, remates, tiros a puerta | todas las líneas del motor | 80 % |

- Además, en todas las categorías:
  - Cuota ≥ 1,20: la real previa si existe; si no, la justa (1/p). En pantalla, «Cuota real» va resaltada y «Cuota justa» en cursiva gris.
  - Se excluyen los tipos de mercado que la fiabilidad del motor marca como «no fiarse» en esa liga.
- Orden por confianza: probabilidad menos la penalización por fiabilidad (0,05 si hay menos de 15 casos; 0,03 si el modelo es algo optimista).
- Un pronóstico por partido y categoría. «Mejores del día»: uno por partido, el de más confianza entre todos sus candidatos válidos.
- Sin número máximo. Si ningún candidato cumple, el partido no aparece.
- Los umbrales son iniciales y configurables (localStorage `umbral382`). Están **pendientes de validación estadística**.
- Con cuota justa, el mínimo de 1,20 limita la probabilidad a 83,33 %. Por eso «Más de 1,5» con cuota justa solo puede salir entre el 80 % y el 83,3 %.

## Historial de Predicciones
- Es independiente del historial de la Rey y del Top 5: va en IndexedDB «datos», con claves `pred382|AAAA-MM-DD`.
- Se registra automáticamente antes del inicio, mientras la app está abierta: cada 5 minutos con el motor del guardado automático (V38) y al abrir la pestaña con cualquier motor.
- Se guarda: selección, probabilidad, cuota y si es real o justa, categoría, motor, versión del núcleo, fecha del cálculo y fecha de guardado.
- Un partido registrado no se vuelve a registrar ni se modifica. Después solo se añaden el marcador y el acierto.
- Hoy: muestra lo registrado y, para los partidos sin registro, lo calculado en directo, identificado como «Previa guardada · sin registrar», «Calculada antes del inicio» o «Reconstrucción».
- Días anteriores: solo lo registrado.
- Vistas: Hoy, Ayer, 7 días, 30 días y fecha concreta.
- En cada vista y categoría se muestran el total, los aciertos, los fallos, los pendientes y el % de aciertos sobre los resueltos. Debajo, el rendimiento acumulado por categoría.

## Pruebas realizadas (Chrome real, reloj simulado)
| Prueba | Resultado |
|---|---|
| 12-12 a las 08:00 (89 partidos): repetidos, cuota < 1,20, bajo umbral, «ambos marcan: no», líneas incorrectas | 0 en todos |
| «Mejores» es el máximo de su partido | 0 casos distintos |
| Registro antes del partido | 124 selecciones de 49 partidos |
| Segunda pasada con los mismos datos | Registro idéntico, sin duplicados |
| 12-12 a las 23:30 con resultados y datos nuevos | Registro original intacto; 124 registradas más 34 reconstrucciones, separadas |
| Acierto o fallo frente a un cálculo independiente | 105 de 105 coinciden (49 no comprobables por el evaluador de la prueba, que solo cubre goles y resultado) |
| Estadísticas en pantalla frente a las calculadas («Mejores»: 64 / 44 / 13) | Iguales |
| 13-12: Ayer, 7 días y fecha elegida | Solo registradas; iguales a lo guardado; 112 resueltas y 12 pendientes |
| Resumen acumulado y ficha desde el historial | Correctos |
| Errores de página | 0 |
| Sintaxis Safari 14 (esbuild) | Correcta |

Observación: con los umbrales actuales, casi todas las selecciones válidas coinciden con alguna de la Rey o del Top 5 (123 de 124). El código no depende de ellas: coinciden porque ambas eligen lo más probable de cada mercado.

## Pendiente
- **Safari real e iPhone: no probados.**
- Exportación completa: su código no ha cambiado (export36.js y el worker son iguales a V38.1, donde se probaron 18.496 partidos), pero no la he vuelto a ejecutar en V38.2.
- Validación estadística de los umbrales.
