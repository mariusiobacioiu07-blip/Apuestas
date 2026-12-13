# Informe técnico · V36 Híbrido

## 1. Qué se ha implementado

Se ha añadido un sexto motor, «V36 Híbrido» (índice 5), al selector y a la exportación. Los cinco motores anteriores no cambian, y K12 sigue siendo el motor predeterminado.

| Familia | Componente | Respaldo |
|---|---|---|
| Goles: total, por equipo, mitades, 1X2, doble oportunidad, ambos marcan, descanso/final | Integral (GMXshotElo) | K12 completo |
| Tarjetas, córners, tiros, tiros a puerta y faltas | IntegralFD (modelos adapt/gamma cruzados) | K12, familia por familia |

Las funciones, los coeficientes (`ajustes35.js`) y las regresiones no se han tocado. La V36 llama exactamente a las mismas rutinas que Integral e IntegralFD.

## 2. Causa de la pérdida de cobertura

He encontrado cuatro causas en el código de la V35:

1. **Corte global por remates.** `forecast()` devolvía un resultado vacío si ningún partido del histórico tenía remates (`th` y `ph`). Ese corte también eliminaba las tarjetas, los córners y las faltas, aunque sí hubiera datos para calcularlos.
2. **Todo o nada en goles.** Si fallaba la parte de goles (por ejemplo, por no tener remates previos o parámetros de regresión), la ficha y la auditoría descartaban el partido entero: «Datos previos insuficientes».
3. **Sin respaldo en los recuentos.** En Integral e IntegralFD, una familia sin distribución avanzada se mostraba como «sin datos» en lugar de recurrir a K12.
4. **Ventana de temporadas.** En los motores 2–4, el ajuste K12 auxiliar solo usaba las temporadas s-1 y s. Las ligas americanas de año natural, con poco histórico en esas temporadas, se quedaban por debajo del mínimo de 30 partidos. Además, la dispersión local (`dr`) exige una temporada anterior de la misma liga con datos de esa familia, algo que suele faltar en América.

**Corrección en la V36:** se ha eliminado el corte global. Cada familia se evalúa por separado y, si no es calculable, esa familia completa pasa a K12. K12 usa el mismo histórico y la misma lógica que el motor K12 (N=9, `masDe`, `compara`), así que el respaldo es idéntico a K12 y no una aproximación. Los nulos siguen siendo NaN: si una estadística no existe en ningún motor, aparece como «sin datos» y no se inventa.

Para no alterar las comparaciones, los motores 2–4 conservan su comportamiento original.

## 3. Exportación

- `componentes` en cada partido: para G, K, C, T, S y F, el componente usado (Integral, IntegralFD, K12…), si es respaldo y el motivo. Ejemplo de motivo: «tiros totales: sin datos en el histórico (nulos, no ceros)».
- `parametros.componentes[*]`: `componente`, `respaldo` y `motivoRespaldo`.
- Nuevo `cobertura.csv` (en JSON, `informe.info.cobertura`): partidos calculados por motor y continente, y uso de cada componente por familia.
- Opción «Los seis motores» en Comparación.

## 4. Verificación realizada (datos sintéticos)

Las fuentes reales (Football-Data, PitchAPI) no son accesibles desde mi entorno y tampoco tengo tu exportación de 1.152 partidos. Por eso he probado el código de la auditoría en Node con tres ligas sintéticas:

- **SP1**, con remates, faltas y parámetros archivados.
- **PER**, sin remates ni faltas.
- **MEX**, con remates solo en la temporada actual.

| Comprobación | Resultado |
|---|---|
| Cobertura (75 partidos) | K12 75 · IntegralFD 70 · Integral 70 · **V36 75** |
| Goles V36 = Integral cuando se usa Integral | 70/70 idénticos |
| Recuentos V36 = IntegralFD cuando se usa IntegralFD | 258/258 idénticos |
| Respaldo V36 = K12 | 107/107 idénticos (las familias sin datos en ningún motor siguen sin datos) |
| Coherencia de goles (1+X+2=1, 1X=1+X, líneas monótonas, ambos marcan ≤ cada equipo marca) | 75/75 |
| Rey y Top 5 con cuota ≥ 1,20 | 376/376 |
| Exportación JSON y CSV (8 ficheros) | Correcta |

**Límite importante:** con datos sintéticos solo se comprueba que la mecánica funciona (cobertura, identidad con los componentes y coherencia). No sirven para medir el acierto. No hay comparación real de rendimiento entre V36, K12, Integral e IntegralFD hasta que ejecutes la exportación.

## 5. Cómo hacer la comparación real

Ajustes → Exportar auditoría → «Los seis motores», con la casilla de todos los candidatos activada.

- **Retrospectiva:** filas `tipo = "reconstrucción"`. Es la misma muestra en la que se diseñaron los motores, así que no es una validación independiente.
- **Independiente:** solo los partidos jugados después del despliegue de la V36, con previas guardadas antes del inicio (`tipo = "previo registrado"`, motor V36 Híbrido). Para que diga algo útil hacen falta varias semanas de partidos.

## 6. Coste conocido

En las ligas sin parámetros archivados (América, Asia), el ajuste anual de la V36 recorre el histórico igual que Integral e IntegralFD. La primera ficha de esas ligas puede tardar algunos segundos. Después se reutiliza la caché.
