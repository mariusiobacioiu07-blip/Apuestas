# Pronósticos de fútbol · v23

## Instalar en el mismo proyecto de Vercel

1. Descomprime y actualiza el proyecto existente con todo el contenido, incluida la carpeta api. Conserva el mismo dominio. Despliega la nueva versión una vez.
2. En la app abre Ajustes, pega una clave nueva de PitchAPI y pulsa Verificar y guardar. Revoca cualquier clave que hayas compartido. Puedes sustituirla o eliminarla desde Ajustes. No hace falta configurar variables en Vercel. Si ya hay una clave del servidor se usa como alternativa cuando no hay clave local.
3. La clave queda en el almacenamiento local sin cifrar de este navegador. Se envía en una cabecera al servidor de tu app para consultar PitchAPI. Usa HTTPS y un dispositivo personal. Borrarla de la app no revoca la clave en PitchAPI. Sin clave, se mantienen los CSV.

## Diseño móvil

En Partidos, toca Vista y orden para cambiar el dato y la ordenación. En Ligas y estadísticas puedes navegar por jornada, ver el ranking o consultar el balance. En la ficha toca la Apuesta rey o cada fila del Top 5 para ver más datos. Vista compacta oculta los menús para hacer una captura del apartado abierto. Pulsa Salir para recuperar los controles.

## Revisar un partido

Abre la ficha antes del inicio con hora conocida y datos suficientes. La primera previa se conserva automáticamente en ese navegador o aplicación instalada. Comprueba que aparece «Previa original». Consultar solo la lista no fija una previa. El móvil conserva la selección, las probabilidades, las cuotas disponibles y los datos del cálculo en IndexedDB. No hace falta cuenta ni base de datos en el servidor.

Vuelve a Ligas y estadísticas, elige la liga y retrocede hasta la jornada. Abre la ficha para consultar el resultado y el balance. Si es la primera vez que abres un partido ya empezado, se identifica como reconstrucción. El balance de previas originales de la liga y temporada se muestra separado de la simulación histórica. La Apuesta rey puede estar también en el Top 5. Las selecciones sin datos para resolverlas siguen pendientes.

Conserva el mismo dispositivo, dominio y navegador o instalación. El modo privado, borrar datos del sitio o que el sistema libere espacio pueden hacer que pierdas las previas. No hay sincronización ni copia en la nube. Las previas anteriores a la instalación no se pueden recuperar como originales. Una reprogramación que cambie el día puede producir otra ficha.

## Datos y consumo

Se mantienen el motor matemático y los filtros de mercados de v21. Cada roja computable suma dos. La disponibilidad de un mercado en una liga no garantiza que esté en cada partido. Los datos descriptivos pueden incluir estadísticas de mercados excluidos de la selección.

Los CSV aportan histórico, cuotas y estadísticas. PitchAPI añade calendario, directo y datos por encuentro según cobertura y plan. La app combina por competición, día y equipos. Un final tiene prioridad sobre un marcador provisional. Si hay dos finales distintos se da preferencia al final de PitchAPI y se avisa. Los proveedores no siempre indican la hora de revisión de cada estadística. El xG observado se muestra por separado y no cambia la fórmula Poisson.

Con la app visible, el directo se consulta aproximadamente cada 30 segundos en la ficha, cada minuto en la lista y cada cinco minutos al detectar descanso. Se revisa la agenda cada media hora y se reintentan estadísticas recientes tras unos 15 minutos. El proveedor puede tener retrasos. En segundo plano se pausan los nuevos sondeos. Al volver se comprueba si corresponde actualizar.

La caché y los límites preventivos de 50 solicitudes por minuto y 12.000 al día reducen el consumo. Se aplican por navegador y por instancia del servidor. No constituyen un límite global de la cuenta. Si compartes el enlace, otros usuarios podrían consumir cuota a través de la aplicación. Mantén el proyecto para uso personal y revisa el consumo en PitchAPI.
