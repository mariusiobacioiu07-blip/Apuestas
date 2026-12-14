# Pronósticos de fútbol · V39

## Novedades de V39 (sobre V38.6, que se conserva entera)
- **Motor V39** en Ajustes (opción nueva; los motores anteriores siguen). En las ligas nacionales calcula exactamente lo mismo que V38 (mismos pronósticos y registros). Añade lo de abajo.
- **Champions, Europa League y Conference** como competiciones de la lista de inicio, sin pestaña nueva:
  - fichas con el modelo europeo V39, que se actualiza solo tras cada partido nacional o europeo;
  - en la Rey y el Top 5 solo entran los mercados validados en Europa; los demás aparecen como «informativo» o no aparecen.
- **Ficha · Equipos:** jugadores de cada equipo (temporada, temporada anterior, últimos 10 partidos e importancia descriptiva) y bajas y disponibilidad (API-Football y sanciones estimadas).
- **Ficha · Alineaciones** (pestaña pequeña nueva): estimada por el modelo, probable de la API y oficial confirmada, cada una marcada.
- **Versiones del pronóstico** (en Resumen):
  - el original se conserva siempre;
  - «Recalcular pronósticos» solo funciona con las dos alineaciones oficiales confirmadas y antes del inicio; es una segunda versión, nunca sustituye al original;
  - selector «Original | Recalculado»;
  - las dos versiones van a la exportación (`v39_versiones.json`), con id_partido común y evaluación separada.
- **Crear apuesta:** especificación guardada, pero desactivada (no hay modelo validado para 3–10 selecciones).
- **Archivos nuevos:**
  - `v39_modulos.js`, `v39app.js`;
  - `v39/` (datos: semilla europea, partidos UEFA, jugadores por equipo);
  - `api/v39.js` (función nueva; no cambia `api/pitch.js`);
  - `diagnostico.html` y `api/diag.js` (diagnóstico de APIs).

# Pronósticos de fútbol · V38.6

## Novedades de V38.6
- «Exportar pronósticos» en Predicciones y Cuotas altas: periodo y origen seleccionados, todas las categorías, una o ambas secciones, JSON en ZIP con resumen por categoría y mercado; identifica las selecciones repetidas en varias categorías (`contar_una_vez`, `categorias_misma_seleccion`).
- Auditoría general: un único ZIP con el informe dentro; solo se divide si pasa de 400 MB comprimidos. Cada liga se convierte en Blob al leerla para no acumular memoria.

# Pronósticos de fútbol · V38.5

## Novedades de V38.5
- **Cuotas altas** (selector «Predicciones | Cuotas altas» dentro de la pestaña): misma infraestructura que Predicciones (periodos, historial propio `alt385|…`, registro antes del partido, reconstrucciones, filtros de origen y mercado, tabla por periodo, «¿Por qué este pronóstico?», caché con reanudación).
- Selección: probabilidad ≥ 55 % y cuota ≥ 1,60 (configurables en la sección). Con cuota real previa se evalúa esa cuota sin límite de probabilidad; con cuota justa, 1/p ≥ mínima. Fuera los mercados «no fiarse»; ningún mercado ni liga se excluye por su acierto. Un pronóstico por partido en la vista general y en cada mercado.
- Resultados separados: con cuota real (acierto y rendimiento real) y con cuota teórica (solo acierto).
- La caché de candidatos guarda todos los mercados desde el 40 % sin límite superior (se recalcula una vez).
- Un pronóstico registrado sin datos para resolverse (p. ej. sin córners en la fuente) se vuelve a intentar cada 6 h.

# Pronósticos de fútbol · V38.4

## Novedades de V38.4 (solo pestaña Predicciones)
- Periodos (hoy, ayer, 7 días, 30 días, fecha): pronósticos con resultado, acierto/fallo, pendientes y partidos sin datos suficientes; título según el periodo.
- Origen: Todos / Solo registrados / Solo reconstruidos. La tabla de rendimiento por categoría usa el periodo y el origen elegidos (total, aciertos, fallos, pendientes y % sobre resueltos).
- Caché de días anteriores guardada liga a liga (un cálculo interrumpido continúa), invalidada al cambiar motor, núcleo o datos históricos; los umbrales se aplican al mostrar, sin recalcular. Los registros originales no se tocan.

# Pronósticos de fútbol · V38.3

## Novedades de V38.3
- Predicciones · días anteriores (Ayer, 7 días, 30 días, fecha): además de lo registrado, «Todos» muestra los partidos sin registro con su previa guardada antes del partido o, si no existe, una reconstrucción con solo los datos anteriores a su inicio (como la ficha de un partido antiguo). El resultado solo marca acierto o fallo. «Solo registrados» los oculta. Cada día se calcula una vez y queda guardado.

# Pronósticos de fútbol · V38.2

## Novedades de V38.2 (sin cambios en el cálculo, la Rey ni el Top 5)
- **Predicciones** ya no sale de la Rey ni del Top 5: analiza todos los candidatos del motor elegido con sus probabilidades.
- Umbrales mínimos (iniciales, configurables con la clave `umbral382` de localStorage, pendientes de validación): ambos marcan sí 75 %, más de 2,5 goles 75 %, más de 1,5 goles 80 %, victoria directa 70 %, resto 80 %. Además, cuota ≥ 1,20 (real previa si existe; si no, justa) y fuera los mercados con fiabilidad «no fiarse».
- «Mejores del día»: un pronóstico por partido, el de más confianza (probabilidad menos penalización por fiabilidad) entre todos los válidos.
- Historial propio con selector de fecha (hoy, ayer, 7 días, 30 días, fecha concreta), registro automático antes del inicio, resultados, aciertos y resumen acumulado por categoría.

# Pronósticos de fútbol · V38.1

## Novedades de V38.1 (sin cambios en el cálculo)
- Pestaña **Predicciones de hoy**: los partidos del día por categorías (mejores, victoria, doble oportunidad, goles, ambos marcan, goles por equipo, por mitades, córners, tarjetas, remates y tiros a puerta). Cada partido aparece una sola vez por categoría, con la apuesta rey o una selección del Top 5 del motor, cuota de al menos 1,20 (real o, si falta, justa), resultado con acierto o fallo y «¿Por qué este pronóstico?». Usa la previa guardada antes del partido cuando existe y, si no, la marca como reconstrucción.
- Ficha: nueva pestaña **Tendencias** (local y visitante), con frases generadas de las estadísticas reales. Solo informativa.
- El marcador numérico se muestra en rojo (#FF0000) en el calendario y en la ficha.
- Un dato histórico corregido recalcula también los registros posteriores de su liga en el historial V38.
- La exportación abre un worker nuevo cada ~3000 partidos para liberar memoria (misma salida).
- Semilla historial38.json recalculada con la fecha del día, como la calcula el móvil.


## V38 Híbrido adaptativo (motor predeterminado en instalaciones nuevas)

Parte de V37 Híbrido DC y añade los ajustes validados en el laboratorio con partidos de 2025 y 2026:

- **AH · nivel goleador adaptativo.** Goles esperados × factor (local y visitante) común a todas las ligas: (goles reales + 300) / (goles previstos por el motor base + 300). Pesos exp(−días/60), goles recortados a 3 y solo fechas anteriores al partido.
- **HlC · goles por partes.** Reparto de la liga con los partidos anteriores, contraído hacia el 45 % (peso de 300 goles). 1.ª parte, 2.ª parte y descanso/final cuadran exactamente con el resultado final previsto.
- **C · remates, tiros a puerta y faltas.** El mismo ajuste de nivel por familia y lado (contracción de 100 partidos).
- **DTS-F · faltas dinámicas.** Filtro de Kalman por liga combinado con el motor base mediante coeficientes estimados con los semestres anteriores. Solo usa partidos con inicio anterior.
- **S · líneas simétricas** de Más/Menos alrededor de la media.
- **Apuesta rey** sin la exigencia obligatoria de fiabilidad del mercado. Los demás filtros no cambian (66 %, cuota mínima 1,20, historial de los equipos).

**Historial V38.** AH, C y DTS-F necesitan la predicción del motor base (V37 Híbrido DC sin ajustes) de cada partido jugado desde el 1-7-2025. Se guarda en este dispositivo (IndexedDB «historial38») y se completa sola en segundo plano con los partidos nuevos.

En una instalación nueva se parte de historial38.json, calculado con este mismo código. En cada liga, el móvil recalcula los dos partidos más recientes. Si no coinciden con su copia (datos distintos), recalcula la liga entera con sus datos. Sin historial38.json, el móvil lo calcula todo: unos 2 minutos en un ordenador.

Hasta completar el historial, la ficha lo indica, y el guardado automático y la exportación con V38 esperan a que termine.

Los motores anteriores (V33 a V37) siguen disponibles y calculan exactamente igual que en V37.4. Quien eligió un motor en Ajustes lo conserva; sin preferencia guardada, la app usa V38. Las previas automáticas se guardan con V38; las de V37 ya guardadas se conservan.

# Historial de versiones anteriores · V36.2 híbrida

Actualiza el mismo proyecto y dominio con el contenido del ZIP. En Ajustes puedes elegir V33 original, V34.2 K12, V35 IntegralFD, V35 Integral, V35 Shots o V36 Híbrido. Una instalación nueva empieza en K12, que sigue siendo el motor estable.

## V36 Híbrido

Goles (total, por equipo, por mitades, 1X2, doble oportunidad, ambos marcan y descanso/final) con Integral. Tarjetas, córners, tiros, tiros a puerta y faltas con IntegralFD. Si una familia no tiene datos suficientes, esa familia completa usa K12 y las demás conservan su componente avanzado. Los nulos no se tratan como ceros. La ficha muestra el componente usado en cada familia y la exportación lo detalla en «componentes» (componente, respaldo y motivo) y en cobertura.csv o informe.info.cobertura. Las preferencias explícitas y las previas existentes se conservan.


## V36.2 · Rendimiento

Antes de entrenar, la V36 comprueba si alguna familia avanzada tiene datos. En las ligas sin remates ni estadísticas (nórdicas, América…) no entrena y usa K12 al instante, con los mismos resultados. Las entradas de cada partido histórico se guardan en caché por liga, partido y pasado exacto, así que el entrenamiento ya no se repite cada día. Durante el entrenamiento se muestra el progreso.

## Exportación V36.1

La auditoría se descarga como un único ZIP (auditoria_json_V36.zip o auditoria_csv_V36.zip). Dentro van los mismos archivos de siempre y con el mismo contenido. Se calcula liga a liga y cada registro se comprime nada más crearse, así que la memoria ya no crece con el número de partidos. Durante el proceso se muestran el tiempo transcurrido y el tiempo restante estimado. Si una liga o un motor deja de responder durante 7 minutos con la app visible, ese cálculo se detiene, queda registrado en informe.info.fallosExportacion y en los avisos, y la exportación continúa. Cancelar conserva las ligas ya terminadas. Si vuelves a pulsar Exportar el mismo día con la misma configuración, se reanuda sin repetirlas.

## Cálculo y exportación

La ficha y la auditoría calculan con el histórico disponible antes del día del partido. La Rey y el Top 5 exigen una cuota mínima inclusiva de 1,20. Se utiliza el precio comercial previo del mercado exacto y, en su ausencia, la cuota justa sin redondear. El valor esperado y el ROI requieren precio comercial. Las medias de cuotas del calendario se conservan para consulta.

En Ajustes → Exportar auditoría, selecciona Los seis motores, el periodo y las ligas. Mantén activada la casilla de todos los candidatos para obtener también los mercados comunes. Deja que termine la carga de las ligas antes de exportar. El cálculo usa los datos disponibles en ese dispositivo. Conserva la aplicación abierta durante la exportación.

El JSON contiene partidos, candidatos, parámetros, mercados comunes y resultados. Cada par de mercadosComunes contiene probabilidad y observación (1, 0 o null). En CSV, mercados y parámetros tienen sus propias tablas, enlazadas por id, versión, tipo y registro. El resumen y las comparaciones de posiciones distinguen motores. Una fila de previa registrada y una reconstrucción pertenecen a muestras distintas. Las previas antiguas pueden carecer de parámetros. Los descartes mantienen sus probabilidades. La ausencia de una selección o de datos para una familia se conserva en la exportación.

## Instalar en el mismo proyecto de Vercel

1. Descomprime y actualiza el proyecto existente con todo el contenido, incluida la carpeta api. Conserva el mismo dominio. Despliega la nueva versión una vez.
2. Si ya funciona PitchAPI en este dispositivo, se conserva la configuración. Si necesitas cambiar la clave, abre Ajustes, pega una clave nueva de PitchAPI y pulsa Guardar clave. Comprueba que aparece «Guardada en este dispositivo». La conexión se prueba después. Si el proveedor no responde, puedes tocar Probar conexión sin volver a pegar la clave. Revoca cualquier clave que hayas compartido. Puedes sustituirla o eliminarla desde Ajustes. No hace falta configurar variables en Vercel. Si ya hay una clave del servidor se usa como alternativa cuando no hay clave local.
3. La clave queda en el almacenamiento local sin cifrar de este navegador. Se envía en una cabecera al servidor de tu app para consultar PitchAPI. Usa HTTPS y un dispositivo personal. Borrarla de la app no revoca la clave en PitchAPI. Sin clave, se mantienen los CSV.

Si el menú aún pone «Verificar y guardar», la app sigue usando la versión anterior. Comprueba el despliegue y vuelve a abrir la dirección de producción. No borres los datos del sitio si quieres conservar las previas. En la portada aparece v34.

Una clave guardada puede ser inválida o no tener acceso a determinados datos. Si aparece un error, revisa el aviso. 401 indica que se ha rechazado el acceso, 403 que falta permiso, 429 que hay un límite de consultas y 502 o 504 que ha fallado la comunicación con el proveedor. En caso de 404 o 405 comprueba que api/pitch.js esté desplegado junto a la web. No compartas la clave al pedir ayuda.

## Cuotas de API-Football

En Ajustes → API-Football · Cuotas, pega tu clave de API-SPORTS y pulsa Guardar clave. La conexión se prueba automáticamente. La clave de PitchAPI es independiente. Usa una clave nueva si compartiste la anterior. La clave de cuotas queda en este dispositivo sin cifrar y se transmite por HTTPS directamente a API-Football. Eliminarla del dispositivo no la revoca en el proveedor.

Abre un partido en Resumen. El panel muestra los mercados disponibles, con la hora de consulta en horario peninsular español. Antes del inicio se prioriza Bet365 cuando ofrece mercados compatibles. Si no está disponible se usa la casa con más mercados compatibles. El panel y los pronósticos muestran la misma fuente.

El panel distingue las ofertas previas de las de directo. Se admiten cuotas verificables de 1X2, dobles, ambos marcan y goles totales o por equipo. Cada motor recalcula sus selecciones al recibir una captura previa. La casilla Simular cuota sirve para comprobar un precio manual y su VE. Esa simulación no cambia la selección ni el histórico. El directo no interviene en la selección previa.

Se busca una coincidencia única por equipos y horario. La agenda diaria se reutiliza hasta tres horas por sesión. Solo se piden cuotas para la ficha visible, hasta 14 días antes del inicio. La previa se reutiliza tres horas y el directo dos minutos. El límite preventivo local es de 100 consultas diarias y 10 por minuto. El consumo real puede variar al usar varias pestañas o dispositivos. Probar conexión consulta el estado de la cuenta. Las cuotas dependen del plan, del partido y de los mercados que publique el proveedor.

## Historial de 31 días

En Partidos, toca el calendario superior o desliza las fechas hacia la derecha. Puedes elegir hoy y los 31 días anteriores. Los encuentros futuros disponibles siguen visibles. Para los días más antiguos se utiliza el historial disponible y se consulta PitchAPI al abrir la fecha. La cobertura depende de las fuentes y de la conexión. Un día vacío se mantiene seleccionado.

La ampliación permite consultar resultados y reconstrucciones. Las previas originales solo están disponibles si quedaron guardadas antes del partido.

## Consultar xG en la previa

Entra en una ficha y toca Equipos. En Todo y Goles verás las medias de xG a favor y en contra de cada equipo antes del encuentro. La columna verde destaca la condición en la que juega. Temporada, Últimos 10 y Últimos 5 se aplican por separado a General, Local y Visitante. El xG de este partido nunca se incluye en su propia previa.

«Partidos con xG» indica cuántos encuentros de la muestra tienen el dato para ambos equipos. Por ejemplo, 7/10 significa que se han promediado siete. Si falta toda la muestra aparece un guion. El xG puede completarse si llega información de partidos anteriores. Los pronósticos ya guardados se conservan.

Se aprovechan los CSV y los datos disponibles de PitchAPI. Cuando hay cobertura se buscan estadísticas que falten entre los diez encuentros anteriores de cada equipo. El plan o la liga pueden limitar los datos. Los goles previstos del resumen se siguen calculando con Poisson y pueden diferir de las medias históricas de xG.

## Ordenar ligas

En Ajustes o en Partidos → Vista y orden, toca Ordenar ligas. Arrastra las tres rayas o toca el número para elegir un puesto. Si llevas la fila hasta el borde, la lista se desplaza. Puedes mezclar ligas de Europa, América, Asia y Oceanía. Pulsa Guardar para aplicar el orden a Partidos y al selector de Ligas y estadísticas. Se conserva en este navegador y dominio. Cancelar descarta los cambios. Restablecer seguido de Guardar recupera el orden y los grupos originales.

Guardar activa la vista Por liga. Puedes volver a ordenar por probabilidad cuando quieras sin perder tu lista. Cada día solo se muestran las ligas con partidos disponibles.

## América · Primera división

En Ligas y estadísticas, con el orden original, busca el grupo América. Incluye Liga MX, Liga Profesional argentina, MLS, Liga 1 de Perú y las primeras divisiones de Brasil, Colombia, Chile, Ecuador, Paraguay, Bolivia y Venezuela. Las fechas y horas se muestran en horario peninsular español. Los partidos aparecen en la agenda cuando hay encuentros disponibles para la fecha seleccionada.

Configura PitchAPI en Ajustes para las once competiciones. La app consulta el catálogo por país y nombre, y carga la temporada actual. Si no está disponible, México, Argentina, Brasil y MLS también admiten los CSV de Football-Data. Las cuotas dependen de que el CSV contenga el encuentro y coincidan los equipos y la fecha. Se mantienen los filtros de mercados existentes. Los datos pueden ser insuficientes al comenzar la temporada. La clasificación estadística no reproduce los criterios oficiales de conferencias, fases o eliminatorias.

## Japón y Australia

En el orden original, el grupo «Asia y Oceanía» reúne la J1 League de Japón y la A-League Men de Australia. Ambas utilizan PitchAPI. Si ya tenías un orden personalizado, aparecen al final y puedes moverlas en Ajustes. La disponibilidad de estadísticas y cuotas depende de la fuente.

## Marcas de resultado

El círculo verde con una marca de verificación indica acierto. El círculo rojo con una cruz indica fallo. Un pronóstico sin resultado conocido se queda sin marca. Los porcentajes conservan su significado original.

## Diseño móvil

Al volver de una ficha se recupera la posición de la lista. Si el partido ya no está disponible, se usa el desplazamiento anterior.

En Equipos, las cifras de General, Local y Visitante comparten un margen fijo dentro de cada columna, tanto en la ficha como en el modo de captura.

La cabecera y la navegación inferior reservan espacio al sistema del móvil. Desliza las pestañas de una ficha para llegar a Clasificación. La vista de Equipos usa monogramas del club. Los colores de las tablas de probabilidad indican la magnitud de la probabilidad calculada. Una celda verde no implica rentabilidad.

En Ajustes puedes cambiar la paleta entre Claro y Noche y elegir Mini, Compacto o Normal. Se inicia con Claro y Compacto. Toca el calendario para elegir un día. También puedes deslizar la franja de fechas o usar las flechas para ver otros días disponibles.

En Partidos, toca Vista y orden para cambiar el dato y la ordenación. En Ligas y estadísticas puedes navegar por jornada, ver el ranking o consultar el balance. En la ficha toca la Apuesta rey o cada fila del Top 5 para ver más datos. Vista compacta oculta los menús para hacer una captura del apartado abierto. Pulsa Salir para recuperar los controles.

## Revisar un partido

Abre la ficha antes del inicio con hora conocida y datos suficientes. La primera previa se conserva automáticamente en ese navegador o aplicación instalada. Comprueba que aparece «Previa guardada aparte». Consultar solo la lista no fija una previa. El móvil conserva la selección, las probabilidades, las cuotas disponibles y los datos del cálculo en IndexedDB. No hace falta cuenta ni base de datos en el servidor.

Vuelve a Ligas y estadísticas, elige la liga y retrocede hasta la jornada. Abre la ficha para consultar el resultado y el balance. Si es la primera vez que abres un partido ya empezado, se identifica como reconstrucción. El balance de previas originales de la liga y temporada se muestra separado de la simulación histórica. La Apuesta rey puede estar también en el Top 5. Las selecciones sin datos para resolverlas siguen pendientes.

Conserva el mismo dispositivo, dominio y navegador o instalación. El modo privado, borrar datos del sitio o que el sistema libere espacio pueden hacer que pierdas las previas. No hay sincronización ni copia en la nube. Las previas anteriores a la instalación no se pueden recuperar como originales. Una reprogramación que cambie el día puede producir otra ficha.

## Datos y consumo

El original conserva la lógica de la v33. Cada roja computable suma dos. La disponibilidad de un mercado en una liga no garantiza que esté en cada partido. Los datos descriptivos pueden incluir estadísticas de mercados excluidos de la selección.

Los CSV aportan histórico, cuotas y estadísticas. PitchAPI añade calendario, directo y datos por encuentro según cobertura y plan. La app combina por competición, día y equipos. Un final tiene prioridad sobre un marcador provisional. Si hay dos finales distintos se da preferencia al final de PitchAPI y se avisa. Los proveedores no siempre indican la hora de revisión de cada estadística. V35 Integral puede incorporar el xG histórico en las cinco ligas contempladas por el modelo si hay al menos 30 partidos previos con xG de ambos equipos.

Con la app visible, el directo se consulta aproximadamente cada 30 segundos en la ficha, cada minuto en la lista y cada cinco minutos al detectar descanso. Se revisa la agenda cada media hora y se reintentan estadísticas recientes tras unos 15 minutos. El proveedor puede tener retrasos. En segundo plano se pausan los nuevos sondeos. Al volver se comprueba si corresponde actualizar.

La caché y los límites preventivos de 50 solicitudes por minuto y 12.000 al día reducen el consumo. Se aplican por navegador y por instancia del servidor. No constituyen un límite global de la cuenta. Si compartes el enlace, otros usuarios podrían consumir cuota a través de la aplicación. Mantén el proyecto para uso personal y revisa el consumo en PitchAPI.
