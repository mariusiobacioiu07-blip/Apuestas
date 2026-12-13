# V37.0 · V37 Híbrido DC

## Qué cambia
- **Motor nuevo, el número 6: «V37 Híbrido DC».**
  - Goles: Integral cuando hay remates.
  - Si no hay remates: Dixon-Coles.
  - Si Dixon-Coles tampoco se puede calcular: K12.
  - Tarjetas, córners, remates, tiros a puerta y faltas: IntegralFD con su respaldo actual, sin cambios.
- **Dixon-Coles, con los parámetros validados en el laboratorio:**
  - ventana de 730 días;
  - mínimo de 60 partidos;
  - peso exp(−0,004·días);
  - ridge de 20;
  - reajuste semanal, entrenando el lunes de la semana del partido con partidos anteriores a ese lunes;
  - ρ = −0,04;
  - matriz N = 12 normalizada.
- **Todo lo demás sigue igual:**
  - V36.2 Híbrido sigue disponible (motor 5).
  - Sin cambios: Rey, Top 5, el mínimo de 1,20, filtros, APIs y diseño.
- **Exportación de auditorías:** «Los siete motores» incluye la V37.
- **Archivos modificados:**
  - `motores35.js`: Dixon-Coles y el motor 6.
  - `audit34.js` e `index.html`: corrección τ sobre la matriz final y `motor35>=5` donde antes ponía `===5`.
  - `index.html`: opción en los selectores y texto explicativo.
  - `sw.js`: caché `pronosticos-v370`.

## Pruebas ejecutadas
1. **Python ↔ JavaScript:** 7.592 partidos. Error relativo máximo en λ de 4,3e-16, es decir, idéntico.
2. **Cobertura:** 20 ligas sin remates, 5.695 partidos.
   - V36.2 da probabilidades en 5.514 partidos y V37 en los mismos 5.514; la cobertura no baja.
   - En la V37, los goles salen de Dixon-Coles en 5.278 partidos y de K12 en 236, porque en ellos Dixon-Coles no tenía 60 partidos o un equipo no tenía historial.
3. **Coherencia:** 5.514 partidos sin ningún error en:
   - 1X2 que suma 1;
   - doble oportunidad;
   - más de X monótono;
   - 1X2 y totales de cada mitad;
   - descanso/final que suma 1;
   - rango de 0 a 1.
4. **Identidad con remates:** SP1 y E0, 706 partidos. V37 es idéntica a V36.2 en mercados, Rey y Top 5.
5. **Sin información futura y con caché:** añadir partidos futuros no cambia nada (diferencia de 0 en 300 partidos). El ajuste en frío tarda 22 ms en Node y una llamada con caché 0,6 ms.
6. **Comparación con el laboratorio:** 32.867 selecciones de Rey y Top 5, el 100 % idénticas. La diferencia máxima de probabilidad es 2,7e-7.

## Rey y Top 5 con el selector real (2026, ligas sin remates)

| Posición | V36.2 | V37 | Solo acierta V36.2 / solo V37 | p (McNemar) |
|---|---|---|---|---|
| Rey | 77,2 % | 79,1 % | 547 / 645 | 0,005 |
| Top 1 | 77,2 % | 79,6 % | 558 / 686 | 0,0003 |
| Top 2 | 75,6 % | 76,6 % | 665 / 715 | 0,19 |
| Top 3 | 73,3 % | 74,4 % | 685 / 740 | 0,15 |
| Top 4 | 69,7 % | 72,3 % | 611 / 720 | 0,003 |
| Top 5 | 68,5 % | 69,2 % | 562 / 587 | 0,48 |
| **Top 5 completo** | 73,3 % | **74,9 %** | — | < 0,001 |

**Log loss de goles:** V37 − V36.2 = −0,0078 [−0,0096; −0,0061].

## Diferencias con el laboratorio y por qué
- **Probabilidades:** hasta 2,7e-7 de diferencia. La V37 usa la ruta normal de goles avanzados de la app:
  - N = 12 en todas las matrices;
  - reparto entre mitades acotado entre 0,05 y 0,95.

  El arnés del laboratorio dejaba las mitades con N = 9. No cambia ninguna selección.
- **Descanso/final:** sale de las dos mitades independientes, como siempre en la app. Su suma da exactamente 1, pero el 1X2 final que implica difiere del 1X2 con la corrección de Dixon-Coles en hasta 1,1 puntos (0,9 de media).
  - Era igual en el laboratorio validado.
  - No se ha corregido porque sería otra modificación matemática.
- **Historial en el iPhone:** en la app, Dixon-Coles usa todo el historial cargado (esta temporada y la anterior) dentro de los 730 días. En el laboratorio solo había partidos desde enero de 2025, así que con historial más antiguo las λ pueden variar ligeramente.

## Limitaciones
- **Safari en iPhone:** las pruebas se hicieron en Node (el mismo código del worker y del motor). No se ha probado en Safari real.
  - El código solo usa JavaScript estándar: Float64Array, Map y Math.
  - El coste extra medido es de unos 1–2 s por liga grande en la exportación.
- **Arnés sin PitchAPI:** en ligas como JPN, USA y NOR, la app real usa Integral en una parte de los partidos. Ahí V37 y V36.2 coinciden, así que la mejora real será algo menor que la medida.
