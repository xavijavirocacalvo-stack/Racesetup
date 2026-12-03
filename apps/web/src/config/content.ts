export const FEATURES = [
  { id: "suspension", ch: "CH03", title: "Setups de suspensión", text: "Horquilla, amortiguador, precarga, compresión, rebote, SAG y alturas. Cada parámetro con una explicación sencilla y todo el histórico guardado.", points: ["Duplica un setup y cambia solo lo necesario", "Detecta parámetros importantes sin rellenar", "Ficha PDF para el mecánico"] },
  { id: "geometria", ch: "CH04", title: "Geometría", text: "Altura de horquilla, altura trasera, distancia entre ejes, transmisión y cómo se midió cada valor. Con gráficas de evolución.", points: ["Registro histórico por moto", "Notas de medición y referencias", "Evolución de cada cota"] },
  { id: "neumaticos", ch: "CH05", title: "Neumáticos", text: "Inventario por marca, modelo, medida y compuesto. Presiones en frío y caliente, temperatura, estado y desgaste.", points: ["Historial de presiones con gráfica", "Vueltas acumuladas por neumático", "Informe PDF de inventario"] },
  { id: "jornadas", ch: "CH07", title: "Circuitos y jornadas", text: "Cada trackday con sus tandas, temperatura ambiente y de pista, meteorología y observaciones. La siguiente tanda hereda la configuración anterior.", points: ["Tandas con setup, neumáticos y presiones", "Condiciones por jornada y por tanda", "Resumen automático de la jornada"] },
  { id: "tiempos", ch: "CH08", title: "Tiempos y sectores", text: "Pega tus tiempos o importa un CSV. Mejor vuelta, media, consistencia, suma de mejores sectores y comparación entre tandas.", points: ["Entrada rápida: una vuelta por línea", "Importación CSV con mapeo de columnas", "Gráficas de evolución y diferencias por sector"] },
  { id: "comparador", ch: "CH09", title: "Comparador de setups", text: "Elige dos configuraciones y ve al instante qué parámetros cambiaron, cuánto y cómo ha evolucionado cada uno.", points: ["Diferencias resaltadas por grupo", "Evolución histórica de cualquier parámetro", "Comparativa en PDF"] },
  { id: "informes", ch: "CH10", title: "Informes PDF", text: "Informes profesionales de jornada, ficha de setup, comparativa y neumáticos. Descárgalos o compártelos con tu mecánico desde el móvil.", points: ["Diseño limpio y legible en papel", "Espacio para notas del mecánico", "Compartir directamente desde el teléfono"] },
  { id: "asistente", ch: "CH11", title: "Asistente inteligente", text: "Explica parámetros, resume diferencias, detecta registros incompletos, interpreta tu histórico y genera resúmenes de jornada. Solo con tus datos.", points: ["Nunca inventa datos", "Nunca recomienda ajustes mecánicos", "Funciona sin servicios externos de pago"] },
];

export const STEPS = [
  ["Registra tu moto", "Marca, modelo, año, cilindrada, categoría y componentes: horquilla, amortiguador, frenos, escape…"],
  ["Guarda tu setup base", "Anota suspensión, SAG, alturas y geometría. Cada parámetro incluye una explicación para que sepas qué estás registrando."],
  ["Crea la jornada", "Circuito, fecha, temperaturas y meteorología. Añade cada tanda con su setup, neumáticos y presiones."],
  ["Mete tus tiempos", "Escribe o pega tus tiempos y sectores, o importa un archivo CSV exportado de tu herramienta de cronometraje."],
  ["Analiza y compara", "Evolución de tiempos, comparación de tandas, diferencias entre setups y resumen del asistente."],
  ["Comparte con tu mecánico", "Genera un PDF de la jornada o del setup y envíalo desde el propio box."],
];

export const CATEGORIES = ["Pitbike", "Supermotard", "Supersport", "Superbike", "Naked", "Motos de circuito"];

export const FAQ: [string, string][] = [
  ["¿Qué es RACESETUP?", "Es un cuaderno técnico digital para pilotos de moto en circuito. Registras tus motos, setups de suspensión, geometría, neumáticos, jornadas y tiempos, y la aplicación te ayuda a ordenarlos, compararlos y compartirlos."],
  ["¿Cuánto cuesta?", "Actualmente el acceso es gratuito. No se solicitan datos de pago."],
  ["¿Necesito instalar algo?", "No. RACESETUP funciona en el navegador de ordenadores, tablets y móviles. Si quieres, puedes instalarla como aplicación (PWA) desde el propio navegador para abrirla a pantalla completa desde tu pantalla de inicio."],
  ["¿Es compatible con mi cronómetro o dispositivo de telemetría?", "RACESETUP no se conecta directamente con ningún dispositivo. Puedes importar tus tiempos desde archivos CSV o de texto: si tu herramienta permite exportar a CSV, podrás asignar qué columna es el tiempo, la vuelta y los sectores. También puedes escribirlos a mano en segundos."],
  ["¿El asistente me dice qué reglaje poner?", "No. El asistente explica qué significa cada parámetro y analiza los datos que has registrado (diferencias, evolución, registros incompletos y resúmenes). Por seguridad, nunca recomienda ajustes mecánicos: esas decisiones corresponden a un técnico cualificado."],
  ["¿Quién puede ver mis datos?", "Solo tú. Cada registro está asociado a tu cuenta y la aplicación comprueba la propiedad en cada consulta. El equipo de administración solo ve datos de cuenta (email, fechas) y recuentos, nunca tus setups o tiempos."],
  ["¿Puedo exportar o borrar mis datos?", "Sí. Desde tu perfil puedes descargar toda tu información en JSON y tus vueltas en CSV, y eliminar tu cuenta con todos sus datos de forma permanente."],
  ["¿Funciona sin cobertura en el circuito?", "La aplicación instalada abre una pantalla sin conexión cuando no hay red. Para guardar datos se necesita conexión, de modo que tus registros quedan siempre a salvo en el servidor."],
  ["¿Sirve para varias motos?", "Sí, puedes registrar todas las motos que quieras —de pitbike a superbike— cada una con sus componentes, setups y jornadas."],
];

export const SHOTS = [
  { file: "panel", title: "Panel de control", text: "Resumen de actividad, últimas jornadas y configuraciones, neumáticos y mejores tiempos." },
  { file: "tiempos", title: "Tiempos y telemetría", text: "Evolución por jornada, comparación de tandas y diferencias por sector." },
  { file: "comparador", title: "Comparador de setups", text: "Parámetros modificados, diferencias y evolución histórica." },
  { file: "tanda", title: "Detalle de tanda", text: "Vueltas, sectores, mejor vuelta y consistencia." },
  { file: "setup", title: "Ficha de setup", text: "Suspensión agrupada por horquilla, amortiguador, SAG y alturas." },
  { file: "asistente", title: "Asistente", text: "Explicaciones y resúmenes basados solo en tus datos." },
];

export const MOBILE_SHOTS = [
  { file: "movil-panel", title: "Panel en el móvil" },
  { file: "movil-tanda", title: "Tanda en el móvil" },
  { file: "movil-setup", title: "Nuevo setup con ayudas" },
];
