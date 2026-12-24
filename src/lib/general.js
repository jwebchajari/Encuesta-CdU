// Encuesta general: todos responden A, C y D; la parte B cambia según el sector.
// Los id son claves en la base: no cambiarlos una vez que haya respuestas.

const escala = (...nombres) => nombres.map((nombre, i) => ({ valor: i + 1, corto: String(i + 1), nombre }));
const nc = (nombre) => ({ valor: 0, corto: "N/C", nombre });

const ACUERDO = [
  ...escala("Muy en desacuerdo", "En desacuerdo", "Ni de acuerdo ni en desacuerdo", "De acuerdo", "Muy de acuerdo"),
  nc("No corresponde o no sé"),
];
const COORDINACION = [...escala("Muy mal", "Mal", "Regular", "Bien", "Muy bien"), nc("No trabajo con ese sector")];

// ---------- Parte A: para todos ----------
const GENERAL = [
  ["Recursos e instalaciones", [
    "Tengo los insumos y materiales que necesito para hacer mi trabajo.",
    "Los equipos que uso funcionan bien.",
    "Los espacios donde trabajo están en buenas condiciones.",
  ]],
  ["Comunicación y coordinación", [
    "La información que necesito me llega a tiempo.",
    "Los cambios de turno se hacen con la información completa.",
    "Cuando surge un problema entre sectores, se resuelve.",
  ]],
  ["Jefatura y dirección", [
    "Puedo hablar con mi jefatura cuando tengo que resolver algo complejo.",
    "Mi jefatura me trata de manera justa.",
    "La dirección da respuesta a los problemas que planteamos.",
  ]],
  ["Carga de trabajo y descanso", [
    "La cantidad de trabajo es razonable para el tiempo que tengo.",
    "Somos suficientes personas para cubrir el turno.",
    "Puedo tomarme los descansos que me corresponden.",
  ]],
  ["Seguridad y trato", [
    "Me siento físicamente a salvo en mi lugar de trabajo.",
    "Mis compañeros me tratan con respeto.",
    "Si sufriera un maltrato en el trabajo, la clínica me respaldaría.",
  ]],
  ["Capacitación y protocolos", [
    "Los protocolos de mi tarea están actualizados.",
    "Puedo consultar los protocolos con facilidad cuando los necesito.",
    "Recibo la capacitación que necesito.",
  ]],
  ["Reconocimiento y condiciones", [
    "En la clínica se valora mi trabajo.",
    "Se cumplen las condiciones de pago acordadas.",
    "Tengo posibilidades de crecer dentro de la clínica.",
  ]],
  ["Calidad y seguridad del paciente", [
    "Puedo avisar un error sin miedo a que me castiguen.",
    "Cuando ocurre un error, se hacen cambios para que no se repita.",
    "Elegiría esta clínica para que se atienda un familiar mío.",
  ]],
].map(([titulo, textos], d) => ({
  titulo,
  preguntas: textos.map((texto, k) => ({ id: `A${d * 3 + k + 1}`, texto })),
}));

// ---------- Parte B: según el sector. Cada ítem es [dimensión de la parte A (1 a 8), afirmación] ----------
const SECTORES = [
  { id: "MG", nombre: "Guardia médica", items: [
    [1, "Cuento con los medicamentos e insumos necesarios al atender una urgencia."],
    [1, "El monitor, el oxígeno y el desfibrilador están listos cuando los necesito."],
    [2, "Accedo rápido a la historia clínica y a los estudios previos del paciente."],
    [2, "Recibo el apoyo administrativo necesario para derivar y documentar pacientes."],
    [3, "Cuando un caso se complica, encuentro a un responsable que decide."],
    [4, "Los pacientes se reparten de forma razonable entre los médicos de guardia."],
    [4, "El tiempo por paciente me permite hacer una evaluación completa."],
    [5, "La clínica me respalda ante situaciones de tensión con familiares."],
    [6, "Los protocolos de urgencia son claros."],
    [6, "Recibo actualizaciones periódicas sobre atención de urgencias."],
    [7, "Se reconoce mi dedicación en la guardia."],
    [8, "El triage permite atender primero a los pacientes más graves."],
  ] },
  { id: "EN", nombre: "Enfermería", items: [
    [1, "Tengo a mano el material y la medicación para mis pacientes."],
    [1, "Las camas, las bombas de infusión y los monitores de mi sector funcionan bien."],
    [2, "Las indicaciones médicas me llegan por escrito y sin ambigüedades."],
    [3, "La supervisión de enfermería responde cuando necesito ayuda en el turno."],
    [4, "La cantidad de pacientes a mi cargo me permite cuidarlos bien."],
    [5, "Cuento con ayuda o elementos para movilizar pacientes sin lesionarme."],
    [6, "Me capacitan antes de usar un equipo o una técnica nueva."],
    [7, "Se respeta la organización de los francos."],
    [8, "Tengo tiempo para hacer los controles de seguridad antes de dar una medicación."],
  ] },
  { id: "IM", nombre: "Médicos de internación y terapia intensiva", items: [
    [1, "Dispongo de equipos acordes a la gravedad de cada paciente."],
    [2, "Los resultados y las interconsultas llegan a tiempo para decidir."],
    [3, "La coordinación médica define criterios claros de ingreso y alta."],
    [4, "La cantidad de pacientes a mi cargo me permite reevaluarlos cuando hace falta."],
    [5, "Cuento con respaldo para manejar conflictos con las familias."],
    [6, "Los protocolos de pacientes críticos se aplican igual en todos los turnos."],
    [7, "Se reconoce el trabajo fuera de la atención directa, como informes y pases."],
    [8, "El pase de pacientes entre médicos incluye toda la información importante."],
  ] },
  { id: "QX", nombre: "Quirófano y esterilización", items: [
    [1, "El instrumental llega completo y estéril a cada cirugía."],
    [2, "Los cambios en la programación de cirugías se avisan con tiempo."],
    [3, "Cuando hay un conflicto de agenda, alguien con autoridad lo resuelve."],
    [4, "El tiempo entre cirugías alcanza para preparar bien la sala."],
    [5, "Cuento con protección adecuada contra radiación, cortes y fluidos."],
    [6, "Me capacitan en el uso del equipamiento del quirófano."],
    [7, "Se compensan las horas extra cuando una cirugía se extiende."],
    [8, "La lista de verificación quirúrgica se completa en todas las cirugías."],
  ] },
  { id: "CE", nombre: "Consultorios externos", items: [
    [1, "El consultorio tiene lo necesario para la especialidad que se atiende."],
    [2, "Los cambios de agenda se avisan a tiempo."],
    [3, "La coordinación responde cuando hay un problema con la agenda."],
    [4, "La duración de los turnos permite atender bien a cada paciente."],
    [5, "Cuento con apoyo cuando un paciente reacciona mal por una demora."],
    [6, "Sé cómo actuar si un paciente se descompensa en el consultorio."],
    [7, "Se tiene en cuenta mi opinión al organizar los horarios."],
    [8, "El paciente se va con indicaciones claras sobre cómo seguir."],
  ] },
  { id: "DX", nombre: "Laboratorio e imágenes", items: [
    [1, "Los reactivos e insumos alcanzan para la demanda diaria."],
    [1, "Los equipos tienen el mantenimiento y la calibración al día."],
    [2, "Las órdenes llegan completas y con los datos correctos."],
    [3, "Mi coordinación define qué estudios tienen prioridad cuando hay mucha demanda."],
    [4, "Puedo atender las urgencias sin desordenar el resto del trabajo."],
    [5, "Cuento con protección adecuada contra radiación, muestras y químicos."],
    [6, "Me capacitan cuando cambia un equipo o un método."],
    [7, "Los otros sectores valoran el trabajo que hacemos."],
    [8, "Los resultados críticos se avisan enseguida al médico responsable."],
  ] },
  { id: "FA", nombre: "Farmacia", items: [
    [1, "El stock cubre la demanda habitual de los sectores."],
    [2, "Los pedidos de los sectores llegan completos y claros."],
    [3, "Los responsables de compras responden a tiempo ante un faltante."],
    [4, "Tengo tiempo suficiente para preparar los pedidos sin errores."],
    [5, "Tengo condiciones seguras para manipular medicación de riesgo."],
    [6, "El procedimiento para la medicación controlada es claro."],
    [7, "Se consulta a farmacia en las decisiones sobre medicamentos."],
    [8, "Los medicamentos de nombre o envase parecido están bien diferenciados."],
  ] },
  { id: "AD", nombre: "Admisión, administración y facturación", items: [
    [1, "El sistema informático funciona bien durante mi turno."],
    [2, "Los sectores asistenciales me envían la documentación completa."],
    [3, "Tengo a quién consultar cuando se traba una autorización de cobertura."],
    [4, "Puedo atender la demanda de mi puesto sin que se desborde."],
    [5, "Cuento con respaldo ante reclamos o agresiones del público."],
    [6, "Me informan los cambios de convenios y requisitos de las coberturas."],
    [7, "Se reconoce mi aporte a la atención del paciente."],
    [8, "La identidad del paciente se controla siempre al ingresar."],
  ] },
  { id: "SG", nombre: "Limpieza, mantenimiento, camilleros y cocina", items: [
    [1, "Tengo los elementos y productos que necesito para mi tarea."],
    [2, "Los pedidos de los sectores llegan claros y con su prioridad."],
    [3, "Mi encargado responde cuando hay un problema en el turno."],
    [4, "Las tareas se reparten de forma pareja."],
    [5, "Tengo la ropa y los elementos de protección que necesito."],
    [6, "Me enseñaron a manejar los residuos y productos peligrosos de mi tarea."],
    [7, "El resto del personal me trata como parte del equipo."],
    [8, "Puedo cumplir las normas de higiene aun cuando hay apuro."],
  ] },
].map((s) => ({
  id: s.id,
  nombre: s.nombre,
  preguntas: s.items.map(([dimension, texto], k) => ({ id: `${s.id}${k + 1}`, dimension, texto })),
}));
const OTRO = "Otro sector";
const NOMBRES_SECTOR = [...SECTORES.map((s) => s.nombre), OTRO];

// ---------- Parte C: la red entre sectores ----------
const RED = [
  ...SECTORES.map((s) => ({ id: `C1_${s.id}`, texto: s.nombre })),
  { id: "C1_DI", texto: "Dirección y jefaturas" },
];
const MEJORAR = [...RED.map((d) => d.texto), "Ninguno"];
const FALLAS = [
  "Demoras", "Información incompleta", "Falta de respuesta", "Trato",
  "Responsabilidades poco claras", "Sistema informático", "No suele fallar nada",
];

// ---------- Parte D: cierre ----------
const PERMANENCIA = ["Sí", "No lo sé", "No", "Prefiero no decir"];
const CIERRE = [
  { id: "D4", texto: "¿Cuál es el problema más frecuente que te impide trabajar mejor?" },
  { id: "D5", texto: "¿Qué recurso o cambio de organización implementarías primero?" },
  { id: "D6", texto: "¿Cuál es tu mayor preocupación cuando estás trabajando?" },
  { id: "D7", texto: "¿Qué cosa positiva de tu sector o de la clínica querés resaltar?" },
];

const likert = (preguntas, escala) => preguntas.map(({ id, texto }) => ({ id, tipo: "escala", texto, escala }));
const extremos = (desde, hasta, a, b) =>
  Array.from({ length: hasta - desde + 1 }, (_, i) => ({ valor: desde + i, corto: String(desde + i), nombre: { [desde]: a, [hasta]: b }[desde + i] }));

function pasos(sector) {
  const propio = SECTORES.find((x) => x.nombre === sector);
  return [
    { id: "datos", titulo: "Tu sector", bloques: [{ items: [
      { id: "sector", tipo: "una", obligatoria: true, texto: "Sector donde trabajás la mayor parte del tiempo", opciones: NOMBRES_SECTOR },
    ] }] },
    { id: "A", titulo: "Parte A: Tu trabajo en general", escala: ACUERDO,
      bloques: GENERAL.map((g) => ({ titulo: g.titulo, items: likert(g.preguntas, ACUERDO) })) },
    propio && { id: "B", titulo: `Parte B: ${propio.nombre}`, escala: ACUERDO, bloques: [{ items: likert(propio.preguntas, ACUERDO) }] },
    { id: "C", titulo: "Parte C: La red entre sectores", escala: COORDINACION,
      nota: "¿Cómo funciona la coordinación diaria con cada sector? En tu propio sector, respondé por la coordinación interna del equipo.",
      bloques: [
        { items: likert(RED, COORDINACION).map((i) => ({ ...i, resumen: `Coordinación con: ${i.texto}` })) },
        { items: [
          { id: "C2", tipo: "una", texto: "¿Con qué sector habría que mejorar primero la coordinación?", opciones: MEJORAR },
          { id: "C3", tipo: "varias", texto: "¿Qué suele fallar en esa coordinación? Podés marcar varias.", opciones: FALLAS },
        ] },
      ] },
    { id: "D", titulo: "Parte D: Cierre", bloques: [
      { items: [
        { id: "D1", tipo: "escala", texto: "En general, ¿qué tan satisfecho o satisfecha estás con tu trabajo en la clínica?", escala: extremos(1, 5, "Muy insatisfecho/a", "Muy satisfecho/a") },
        { id: "D2", tipo: "escala", texto: "¿Cuánto recomendarías la clínica como lugar de trabajo?", escala: extremos(0, 10, "Nada", "Totalmente") },
        { id: "D3", tipo: "una", texto: "¿Te ves trabajando en la clínica dentro de 12 meses?", opciones: PERMANENCIA },
      ] },
      { titulo: "Preguntas abiertas", items: CIERRE.map((a) => ({ ...a, tipo: "texto" })) },
    ] },
  ].filter(Boolean);
}

export const general = {
  slug: "general",
  publico: "empleados",
  nombre: "Encuesta general",
  descripcion: "Para todos los sectores. Es más larga: suma la coordinación entre áreas.",
  titulo: "Encuesta general de satisfacción laboral",
  objetivo: "Queremos conocer tu experiencia para mejorar las condiciones de trabajo y la atención de los pacientes.",
  sectores: NOMBRES_SECTOR,
  pasos,
};
