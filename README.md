# Pronósticos de fútbol · v34.2

## Comparar en el iPhone

Actualiza el mismo proyecto y dominio con el ZIP completo. Incluye audit34.js en la raíz junto a index.html y sw.js. Abre de nuevo la aplicación y comprueba la versión. Evita borrar datos del sitio. Conserva el ZIP v33 como copia de seguridad. Las previas privadas permanecen en el navegador, al margen de los archivos del proyecto.

En Ajustes → Motor de pronósticos elige Original u Optimizado. El original usa las fórmulas de la v33 con el nuevo corte. Selecciona Ambos motores en la exportación para obtener también una tercera serie con la referencia histórica v33 sin filtrar. La elección se guarda localmente. La ficha de un partido terminado vuelve a calcular el pronóstico del motor activo aunque haya una previa guardada. El balance y la exportación distinguen los registros previos de las reconstrucciones.

El optimizado es experimental. Aumenta la regularización de goles de 6 a 12 y elimina el techo específico de la Rey del 82 %. Se mantienen los requisitos estadísticos de cada motor. En ambos, la Rey y el Top 5 aplican el corte inclusivo de 1,20 por selección antes de agrupar líneas. Se utiliza el precio real previo de la selección exacta, o 1/p sin redondear cuando ese precio falta. Un precio real de 1,20 pasa aunque la justa sea 1,30. Un precio real de 1,08 queda fuera incluso cuando la justa supera el corte. No se usa el valor esperado para ordenar ni para excluir. Si faltan opciones se muestran menos de cinco y puede quedar la Rey vacía. Los mercados descriptivos y los candidatos descartados se conservan para el análisis.

## Primero la precisión

Las reconstrucciones aplican el mismo mínimo. En el archivo, cuotaFiltro indica el precio empleado, origenFiltro identifica su procedencia y cumpleMinimo identifica el resultado del corte. La referencia v33 se contabiliza aparte sin aplicar el corte. La cuota justa se almacena en justaTeorica y el corte en minimaTeorica. El VE se calcula exclusivamente cuando hay cuota real previa. Los resúmenes de rentabilidad excluyen precios teóricos. Se mantienen los registros previos de versiones anteriores en grupos de archivo separados.

## Exportar auditoría estadística

1. Deja que se carguen los partidos. En Ajustes abre Exportar auditoría estadística. Elige ambos motores, 30 días y las competiciones que te interesen.
2. Usa JSON para enviar un único archivo. Para abrir las tablas por separado elige CSV, con separador punto y coma, decimales con punto y UTF-8. Excel puede importarlo mediante Datos → Desde texto/CSV. El CSV incluye enlaces independientes para auditoría, resumen, comparativa, diferencias y control.
3. Pulsa Exportar auditoría y conserva la app abierta. Al terminar toca Guardar o Compartir si lo admite el navegador. En iOS puedes elegir Guardar en Archivos. El historial completo con todos los candidatos puede ocupar cientos de MB. Divide por ligas o desmarca los candidatos para ahorrar memoria.
4. Comprueba los avisos de cobertura. El periodo incluye hoy y los días naturales anteriores. Todo el histórico significa el disponible en el dispositivo. El proceso trabaja en segundo plano con una copia de las filas locales. La exportación no consulta la API. La actualización normal de la app puede seguir activa.

En JSON, partidos contiene los registros por partido, motor y tipo. informe incluye resumen, comparativa por posición y diferencias partido a partido. En cada pronóstico, posiciones identifica Rey y cada Top. Una misma selección aparece una sola vez. Los candidatos descartados tienen posiciones vacías. Las filas sin historial suficiente se identifican como incompletas. Si no había marcador de una mitad u otra estadística, quedan pendientes los mercados afectados. Los nulos se reservan para liquidaciones conocidas. Las líneas actuales de medio punto no generan devolución por empate.

Las probabilidades, el acierto, el VE y el ROI son fracciones. Los promedios de rendimiento solo consideran resultados resueltos. El ROI simula una unidad por selección liquidada con precio registrado. La caída máxima se calcula para el total con precios por fecha y orden de exportación dentro del día. El resumen separa las selecciones de los candidatos, cuando se incluyen. Las comparaciones directas exigen que ambas posiciones estén resueltas en el mismo partido. La misma posición puede corresponder a mercados diferentes.

Los precios históricos proceden de la última captura previa compatible disponible en este dispositivo. Las capturas posteriores y el directo se excluyen. La fecha de consulta y la actualización del proveedor pueden diferir. La ficha futura original conserva sus referencias de Football-Data. Las cuotas medias no se presentan como una apuesta real. Las previas se fijan al abrir la ficha y pueden preceder a la respuesta de la API. Los precios que llegan después se conservan aparte para reconstruir. El registro antiguo puede carecer de versión, candidatos o precios. Se mantiene vacío lo desconocido.

Los dos motores usan probabilidades sin recalibración externa. El campo pCalibrada queda vacío hasta disponer de una calibración validada. Los valores xgLocal y xgVisitante son goles previstos por el modelo. El identificador combina código de competición, día y equipos normalizados. La app excluye la jornada del mismo día de los datos de entrenamiento, incluso si un partido comenzó antes. Las fuentes pueden corregir estadísticas posteriormente. Solo una previa guardada documenta los datos vistos entonces.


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

Los CSV aportan histórico, cuotas y estadísticas. PitchAPI añade calendario, directo y datos por encuentro según cobertura y plan. La app combina por competición, día y equipos. Un final tiene prioridad sobre un marcador provisional. Si hay dos finales distintos se da preferencia al final de PitchAPI y se avisa. Los proveedores no siempre indican la hora de revisión de cada estadística. El xG observado se muestra por separado y no cambia la fórmula Poisson.

Con la app visible, el directo se consulta aproximadamente cada 30 segundos en la ficha, cada minuto en la lista y cada cinco minutos al detectar descanso. Se revisa la agenda cada media hora y se reintentan estadísticas recientes tras unos 15 minutos. El proveedor puede tener retrasos. En segundo plano se pausan los nuevos sondeos. Al volver se comprueba si corresponde actualizar.

La caché y los límites preventivos de 50 solicitudes por minuto y 12.000 al día reducen el consumo. Se aplican por navegador y por instancia del servidor. No constituyen un límite global de la cuenta. Si compartes el enlace, otros usuarios podrían consumir cuota a través de la aplicación. Mantén el proyecto para uso personal y revisa el consumo en PitchAPI.
