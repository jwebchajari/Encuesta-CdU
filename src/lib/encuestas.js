// Única fuente de las encuestas. De acá salen el formulario web, la hoja para imprimir, la validación y los resultados.
// `slug` y los id (p1, a1...) son claves en la base: no cambiarlos ni reordenar preguntas una vez que haya respuestas.
import { general } from "./general.js";

export const PUBLICOS = {
  empleados: { nombre: "Empleados", titulo: "Encuestas para el personal", ayuda: "Elegí la encuesta de tu área." },
  pacientes: { nombre: "Pacientes", titulo: "Encuestas para pacientes", ayuda: "Contanos cómo te atendimos." },
};

const VALORES = ["Muy insatisfecho", "Insatisfecho", "Neutro", "Satisfecho", "Muy satisfecho"];

export const NIVELES = ["Urgente", "Problema frecuente", "Oportunidad de mejora", "Punto bueno", "Punto fuerte"];
const ACCIONES = [
  "Hay que resolverlo inmediatamente.",
  "Hay que analizarlo y buscar una solución en el corto plazo.",
  "No es una emergencia, pero se puede ir optimizando.",
  "Hay que mantenerlo y reforzarlo.",
  "Es un valor de la clínica: hay que difundirlo y aprovecharlo.",
];

function simple({ detalles = [], partes, abiertas, ...resto }) {
  let n = 0;
  const escala = VALORES.map((nombre, i) => ({ valor: i + 1, corto: String(i + 1), nombre, detalle: detalles[i] }));
  const paso = {
    id: "unico",
    escala,
    bloques: [
      ...partes.map(([titulo, textos]) => ({
        titulo,
        items: textos.map((texto) => ({ id: `p${++n}`, tipo: "escala", texto, escala })),
      })),
      { titulo: "Preguntas abiertas", items: abiertas.map((texto, i) => ({ id: `a${i + 1}`, tipo: "texto", texto })) },
    ],
  };
  return { ...resto, pasos: () => [paso] };
}

export const ENCUESTAS = [
  simple({
    slug: "enfermeria",
    publico: "empleados",
    nombre: "Enfermería",
    titulo: "Encuesta de satisfacción para enfermería",
    objetivo: "Queremos conocer tu opinión para mejorar las condiciones de trabajo de todo el equipo.",
    detalles: [
      "Es algo urgente de cambiar, afecta mucho mi día a día",
      "Es un problema, me genera dificultades frecuentes",
      "Ni bien ni mal: no me genera grandes problemas, pero tampoco me parece excelente",
      "Está bien, funciona correctamente",
      "Es un punto fuerte, me siento muy cómodo con esto",
    ],
    partes: [
      ["Condiciones de trabajo", [
        "¿Considerás que tenés el tiempo suficiente para realizar todas tus tareas diarias?",
        "¿Los insumos, medicamentos y materiales que necesitás están disponibles cuando los requerís?",
        "¿El equipo de protección (guantes, barbijos, batas) es suficiente y adecuado?",
        "¿La carga laboral se distribuye de forma justa entre todo el personal de enfermería?",
      ]],
      ["Comunicación y apoyo", [
        "¿Sentís que podés comunicar tus problemas o sugerencias a jefatura o dirección?",
        "¿Recibís el apoyo suficiente de los médicos durante la atención de los pacientes?",
        "¿La comunicación entre los compañeros de enfermería es fluida y buena?",
      ]],
      ["Capacitación y reconocimiento", [
        "¿Recibís capacitaciones periódicas para actualizar tus conocimientos?",
        "¿Sentís que se reconoce tu trabajo y esfuerzo?",
        "¿Considerás que tenés posibilidades de crecer dentro de la clínica?",
      ]],
      ["Sueldo, horarios y descanso", [
        "¿Estás conforme con los horarios, francos y descansos?",
        "¿Considerás que la remuneración es adecuada para las tareas que realizás?",
      ]],
    ],
    abiertas: [
      "¿Qué es lo que más te gusta de trabajar acá?",
      "¿Cuál es el principal problema o cosa que cambiarías primero?",
      "¿Qué sugerencias nos darías para mejorar el día a día del personal de enfermería?",
    ],
    acciones: [
      "Es el primer punto que tenés que resolver. Genera mucho malestar y afecta directamente la atención a los pacientes.",
      "Es un problema frecuente. Hay que buscar una solución en el corto plazo.",
      "No es una emergencia, pero es una oportunidad para mejorar.",
      "Funciona bien, hay que mantenerlo.",
      "Es algo que hay que valorar, resaltar y aprovechar.",
    ],
    ejemplo: "Si en \"tiempo suficiente para realizar las tareas\" la mayoría respondió 1 o 2, hay sobrecarga laboral: revisá primero cómo redistribuir tareas, contratar más personal o reorganizar los turnos.",
  }),
  simple({
    slug: "uci",
    publico: "empleados",
    nombre: "Enfermería de UCI",
    titulo: "Encuesta de satisfacción para enfermería de UCI",
    objetivo: "Queremos conocer tu experiencia diaria en la UCI, tus dificultades y sugerencias, para mejorar las condiciones de trabajo, la seguridad del profesional y la atención del paciente crítico.",
    detalles: [
      "Afecta gravemente la seguridad del paciente crítico y tu propia seguridad",
      "Genera dificultades importantes en la atención",
      "Ni bueno ni malo, se puede optimizar",
      "Funciona correctamente",
      "Punto fuerte, muy positivo",
    ],
    partes: [
      ["Insumos, medicamentos, equipamiento y seguridad del paciente", [
        "Contás con todos los insumos, materiales y medicamentos necesarios en el momento exacto para atender al paciente crítico",
        "Los equipos de UCI (monitores, respiradores, bombas de infusión, desfibrilador, etc.) están calibrados, en buen estado y disponibles cuando se necesitan",
        "Existe stock de emergencia (carro de paro, medicamentos de urgencia) completo y siempre controlado",
        "Tenés espacio, iluminación y condiciones de higiene adecuadas en cada una de las 5 camas de la unidad",
      ]],
      ["Carga laboral, relación enfermera/paciente y tiempo", [
        "La cantidad de pacientes críticos asignados por enfermera es razonable, y te permite brindar una atención cercana y segura",
        "El tiempo disponible para realizar todos los cuidados, controles, registros y curaciones es suficiente",
        "La distribución de turnos, descansos y francos se organiza de forma justa y se respeta",
      ]],
      ["Comunicación interdisciplinaria", [
        "La comunicación con los médicos intensivistas es fluida, rápida y clara ante cualquier cambio del paciente",
        "La comunicación con kinesiología, farmacia, laboratorio y demás sectores es ágil y no genera demoras",
        "Podés informar rápidamente cualquier incidente o evento adverso sin miedo a represalias",
        "La comunicación con los familiares de los pacientes cuenta con el respaldo suficiente del equipo",
      ]],
      ["Protocolos, capacitación y reconocimiento", [
        "Los protocolos de UCI (sepsis, paro, sedación, prevención de UPP, etc.) están actualizados, accesibles y son claros",
        "Recibís capacitaciones y actualizaciones periódicas específicas para cuidados de paciente crítico",
        "Sentís que se reconoce la complejidad y el esfuerzo que implica trabajar en UCI",
      ]],
    ],
    abiertas: [
      "¿Cuál es el problema más frecuente que te impide brindar una atención más segura al paciente crítico?",
      "¿Qué recurso, insumo, equipo o cambio organizacional sería el primero que implementarías en la UCI?",
      "¿Sentís que hay alguna situación de sobrecarga, falta de personal o demora con otro sector que se repite? Contalo brevemente.",
      "¿Qué es lo positivo que querés resaltar del trabajo en esta UCI?",
    ],
    acciones: [
      "Prioridad n.º 1. Si aparece en insumos, equipos o relación enfermera-paciente, representa un riesgo directo para la vida del paciente crítico. Hay que resolverlo de forma inmediata.",
      "Genera demoras o dificultades recurrentes que pueden comprometer la atención. Hay que analizarlo en reunión de equipo.",
      "No es una emergencia, pero se puede ir optimizando para ganar seguridad y calidad.",
      "Hay que mantenerlo y reforzarlo.",
      "Es un valor muy importante de la unidad, hay que difundirlo y aprovecharlo.",
    ],
    ejemplo: "Si en \"cantidad de pacientes asignados por enfermera\" la mayoría respondió 1 o 2, hay sobrecarga. En una UCI de 5 camas es extremadamente peligroso, porque cada paciente crítico necesita monitoreo constante.",
  }),
  simple({
    slug: "quirofano",
    publico: "empleados",
    nombre: "Quirófano",
    descripcion: "Enfermería y personal del bloque quirúrgico.",
    titulo: "Encuesta de satisfacción para enfermería y personal de quirófano",
    objetivo: "Queremos conocer tu experiencia diaria en el bloque quirúrgico, tus dificultades y sugerencias, para mejorar la eficiencia, la seguridad, la organización, las condiciones de trabajo y la atención del paciente.",
    detalles: [
      "Afecta gravemente la seguridad del paciente y tu propia seguridad",
      "Genera demoras importantes en las cirugías",
      "Ni bueno ni malo, se puede optimizar",
      "Funciona correctamente",
      "Punto fuerte, muy positivo",
    ],
    partes: [
      ["Insumos, materiales, esterilización y equipamiento", [
        "Los insumos, materiales, instrumental y medicamentos que se necesitan para cada cirugía están completos y disponibles antes de que empiece",
        "El proceso de esterilización funciona bien, llega a tiempo y se controla correctamente",
        "Los equipos del quirófano (mesa, lámparas, aspiradores, bisturí, monitores, etc.) están en buen estado y calibrados",
        "Existe un stock de emergencia para cirugías imprevistas o de urgencia",
      ]],
      ["Organización, agenda y tiempos quirúrgicos", [
        "La agenda de cirugías está bien organizada, con tiempos realistas, y no se superponen constantemente",
        "El tiempo de preparación previa del quirófano y del paciente es suficiente para hacerlo bien, sin apuros",
        "La distribución de tareas entre el personal del bloque es clara y justa",
        "Los turnos, descansos y francos se respetan, incluso cuando se alargan las cirugías",
      ]],
      ["Comunicación interdisciplinaria", [
        "La comunicación con los cirujanos y anestesistas es clara, fluida y respetuosa durante cada procedimiento",
        "La comunicación con esterilización, farmacia, enfermería de sala y administración es ágil y no genera demoras",
        "Se realiza el checklist de seguridad quirúrgica de forma completa y seria antes de cada cirugía",
        "Podés comunicar cualquier incidente o duda de seguridad sin miedo a represalias",
      ]],
      ["Protocolos, capacitación y reconocimiento", [
        "Los protocolos del bloque quirúrgico (esterilidad, prevención de infecciones, manejo de residuos, etc.) están actualizados y accesibles",
        "Recibís capacitaciones específicas para nuevos equipos, materiales o procedimientos quirúrgicos",
        "Sentís que se reconoce la responsabilidad y el esfuerzo que implica trabajar en quirófano",
      ]],
    ],
    abiertas: [
      "¿Cuál es la causa más frecuente de demoras al inicio de las cirugías?",
      "¿Qué cambio organizacional, de material o de agenda harías primero para que el bloque quirúrgico sea más eficiente?",
      "¿Hay alguna falla de comunicación o coordinación entre sectores que se repite habitualmente? Contalo brevemente.",
      "¿Qué es lo positivo que querés resaltar del trabajo en el bloque quirúrgico?",
    ],
    acciones: [
      "Prioridad n.º 1. Si aparece en insumos, esterilización, equipos o checklist, representa un riesgo directo para la seguridad del paciente. Hay que resolverlo de forma inmediata.",
      "Genera demoras constantes en la agenda quirúrgica. Hay que reunirse con el equipo para reorganizar.",
      "No es una emergencia, pero se puede ir optimizando para ganar agilidad.",
      "Hay que mantenerlo y reforzarlo.",
      "Es un valor muy importante del bloque, hay que difundirlo y aprovecharlo.",
    ],
    ejemplo: "Si en \"los materiales están completos antes de empezar la cirugía\" la mayoría respondió 1 o 2, se pierde mucho tiempo en cada procedimiento buscando insumos: revisá el circuito de preparación prequirúrgica.",
  }),
  simple({
    slug: "guardia",
    publico: "empleados",
    nombre: "Médicos de guardia",
    titulo: "Encuesta de satisfacción para médicos de guardia",
    objetivo: "Queremos conocer tu experiencia en la guardia, tus dificultades y sugerencias, para mejorar las condiciones de trabajo y la atención que reciben los pacientes.",
    detalles: [
      "Afecta gravemente la atención del paciente y tu trabajo",
      "Genera dificultades importantes",
      "Ni bueno ni malo, se puede mejorar",
      "Funciona correctamente",
      "Punto fuerte, muy positivo",
    ],
    partes: [
      ["Recursos, insumos y equipamiento", [
        "Considerás que contás con los insumos, medicamentos y materiales necesarios en el momento de atender una urgencia",
        "El equipamiento médico (monitores, oxígeno, desfibrilador, etc.) está en condiciones y calibrado cuando lo necesitás",
        "Tenés acceso rápido a las historias clínicas, estudios previos y análisis de los pacientes que ingresan a guardia",
        "El tiempo disponible por paciente en la guardia te permite hacer una evaluación completa y adecuada",
      ]],
      ["Comunicación y apoyo interdisciplinario", [
        "La comunicación con enfermería durante la guardia es fluida y eficaz",
        "Recibís el apoyo administrativo necesario para derivaciones, facturación, documentación de pacientes",
        "La comunicación con jefatura o dirección es accesible cuando tenés que resolver una situación compleja",
        "La relación con los familiares de los pacientes cuenta con el respaldo suficiente por parte de la clínica",
      ]],
      ["Carga laboral, cansancio y seguridad del médico", [
        "La cantidad de pacientes que ingresan por guardia se distribuye de forma razonable, sin sobrecarga extrema",
        "Los tiempos de descanso dentro de la guardia son respetados",
        "Te sentís seguro físicamente durante la guardia (frente a situaciones de tensión con familiares o pacientes)",
      ]],
      ["Capacitación, protocolos y reconocimiento", [
        "Los protocolos de urgencia están actualizados, son claros y están disponibles para consultar",
        "Recibís capacitaciones o actualizaciones periódicas relacionadas con la atención de urgencias",
        "Sentís que se valora tu trabajo y tu dedicación en la guardia",
      ]],
    ],
    abiertas: [
      "¿Cuál es el problema más frecuente que te impide brindar una mejor atención al paciente en la guardia?",
      "¿Qué recurso, insumo o cambio organizacional sería el primero que implementarías para mejorar la guardia?",
      "¿Cuáles son tus mayores preocupaciones al momento de trabajar en la guardia?",
      "¿Hay algo positivo que quieras resaltar sobre la guardia actual?",
    ],
    acciones: [
      "Prioridad n.º 1. Afecta directamente la seguridad del paciente y del profesional. Hay que resolverlo inmediatamente.",
      "Hay que analizarlo y buscar una solución en el corto plazo.",
      "No es una emergencia, pero es un punto para ir optimizando.",
      ACCIONES[3],
      ACCIONES[4],
    ],
    ejemplo: "Si en \"insumos y medicamentos en urgencias\" la mayoría respondió 1, existe un riesgo real para los pacientes y es lo primero que tenés que corregir.",
  }),
  simple({
    slug: "mucama-cocina",
    publico: "empleados",
    nombre: "Mucamas y cocina",
    titulo: "Encuesta de satisfacción para personal de mucama y cocina",
    objetivo: "Queremos conocer tu experiencia diaria, tus dificultades y sugerencias, para mejorar las condiciones de trabajo, los materiales, la organización y el servicio que se brinda a los pacientes.",
    detalles: [
      "Afecta gravemente mi trabajo diario",
      "Genera dificultades importantes",
      "Ni bueno ni malo, se puede optimizar",
      "Funciona correctamente",
      "Punto fuerte, muy positivo",
    ],
    partes: [
      ["Materiales, insumos y equipamiento", [
        "Contás con los productos, utensilios, elementos y materiales que necesitás para realizar tu tarea todos los días",
        "Los elementos de protección personal (guantes, barbijos, delantales, calzado adecuado) son suficientes y adecuados",
        "Las herramientas, máquinas y equipos que usás están en buen estado para trabajar",
      ]],
      ["Organización, carga y tiempo", [
        "El tiempo asignado para realizar todas tus tareas diarias es suficiente",
        "La distribución de las tareas entre los compañeros del sector es justa",
        "Los horarios, descansos y francos se respetan correctamente",
      ]],
      ["Comunicación, relaciones y apoyo", [
        "La comunicación con los compañeros de tu sector es fluida y buena",
        "La comunicación con enfermería, médicos y administración es clara y no genera conflictos",
        "Podés comunicar tus problemas o sugerencias a jefatura o dirección sin dificultad",
        "El clima laboral dentro de tu sector es agradable y respetuoso",
      ]],
      ["Capacitación, reconocimiento y crecimiento", [
        "Recibís indicaciones o capacitaciones cuando se cambian procedimientos o normas de trabajo",
        "Sentís que se reconoce tu trabajo y tu esfuerzo",
      ]],
    ],
    abiertas: [
      "¿Cuál es el principal problema que te dificulta hacer bien tu trabajo todos los días?",
      "¿Qué cambio harías primero para que el trabajo sea más fácil, rápido y seguro?",
      "¿Hay alguna situación de comunicación con otros sectores que te genere dificultades? Contalo brevemente.",
      "¿Qué es lo positivo que querés resaltar de tu trabajo en la clínica?",
    ],
    acciones: [
      "Prioridad n.º 1. Sin materiales, tiempo o protección no pueden hacer bien el trabajo, y eso afecta la higiene y la atención de los pacientes. Hay que resolverlo inmediatamente.",
      "Genera fricciones, demoras o malestar de forma recurrente. Hay que analizarlo y buscar solución en el corto plazo.",
      ACCIONES[2],
      ACCIONES[3],
      ACCIONES[4],
    ],
    ejemplo: "Si en \"contás con los productos y materiales necesarios\" la mayoría respondió 1 o 2, no están pudiendo garantizar la higiene correcta y es lo primero que tenés que corregir.",
  }),
  simple({
    slug: "administrativos",
    publico: "empleados",
    nombre: "Administrativos",
    titulo: "Encuesta de satisfacción para personal administrativo",
    objetivo: "Queremos conocer tu experiencia diaria, tus dificultades y sugerencias, para mejorar los procesos, la rapidez, la comunicación y las condiciones de trabajo de todo el equipo administrativo.",
    detalles: [
      "Afecta gravemente mi rendimiento y mi día a día",
      "Genera demoras y dificultades importantes",
      "Ni bueno ni malo, se puede optimizar",
      "Funciona correctamente",
      "Punto fuerte, muy positivo",
    ],
    partes: [
      ["Herramientas, sistemas y eficiencia", [
        "Los sistemas informáticos, programas y software que usás son ágiles, funcionan bien y te permiten trabajar rápido",
        "Contás con los elementos, insumos y equipos (computadora, impresora, papelería) necesarios para realizar tu tarea sin demoras",
        "Los procedimientos y circuitos administrativos están claros, definidos y son ágiles",
        "La cantidad de tareas que recibís se puede resolver en la jornada, sin generar acumulación excesiva",
      ]],
      ["Comunicación y relaciones interpersonales", [
        "La comunicación entre los compañeros administrativos es fluida, clara y eficaz",
        "La comunicación con enfermería, médicos y otros sectores es buena y no genera demoras",
        "Podés comunicar tus problemas, dudas o sugerencias a jefatura o dirección sin dificultad",
        "El clima laboral dentro de tu sector es agradable y respetuoso",
      ]],
      ["Carga, horarios y organización", [
        "Los horarios, descansos y francos se respetan correctamente",
        "La distribución de las tareas entre el personal administrativo es justa",
        "Cuando llega mucha demanda al mismo tiempo (pacientes, obras sociales, llamados), existe una forma organizada de resolverlo",
      ]],
      ["Capacitación, reconocimiento y crecimiento", [
        "Recibís capacitaciones cuando se implementan nuevos sistemas o procedimientos",
        "Sentís que se reconoce tu trabajo y esfuerzo",
        "Considerás que tenés posibilidades de aprender y crecer dentro de la clínica",
      ]],
    ],
    abiertas: [
      "¿Cuál es el trámite, circuito o procedimiento que más demoras genera hoy en día?",
      "¿Qué cambio organizacional, de sistema o de comunicación harías primero para trabajar más rápido y mejor?",
      "¿Hay algún problema de relación entre sectores que dificulte tu trabajo diario? Si es así, contalo brevemente.",
      "¿Qué es lo positivo que querés resaltar de tu trabajo en la clínica?",
    ],
    acciones: [
      "Prioridad n.º 1. Está generando demoras graves, malestar o directamente impide trabajar bien. Hay que resolverlo inmediatamente.",
      "Genera fricciones o lentitud de forma recurrente. Hay que analizarlo y buscar solución en el corto plazo.",
      "No es una emergencia, pero se puede ir optimizando para ganar rapidez y eficacia.",
      ACCIONES[3],
      ACCIONES[4],
    ],
    ejemplo: "Si en \"los circuitos administrativos son ágiles\" la mayoría respondió 1 o 2, los trámites están ralentizando todo: revisá y simplificá esos circuitos.",
  }),
  { ...general, acciones: ACCIONES },
  simple({
    slug: "internacion",
    publico: "pacientes",
    nombre: "Pacientes internados",
    descripcion: "Trato, habitación, comida, información y alta.",
    titulo: "Encuesta de satisfacción para pacientes internados",
    objetivo: "Queremos conocer tu experiencia durante la internación para mejorar la atención, la comodidad, la higiene, la rapidez y el trato de toda la clínica.",
    partes: [
      ["Trato y atención del personal", [
        "El trato recibido por los médicos fue respetuoso, claro y amable",
        "El trato recibido por enfermería fue respetuoso, atento y oportuno cuando lo necesitaste",
        "El trato recibido por mucamas y personal de limpieza fue correcto y amable",
        "El trato del personal administrativo y de recepción fue bueno",
      ]],
      ["Higiene, comodidad y mantenimiento de la habitación", [
        "La limpieza e higiene de la habitación fue la adecuada durante toda tu estadía",
        "La cama, ropa de cama y elementos de la habitación estaban cómodos y en buen estado",
        "La iluminación, temperatura y silencio de la habitación fueron adecuados para poder descansar",
      ]],
      ["Alimentación", [
        "La comida que recibiste estaba en condiciones adecuadas de temperatura, sabor y presentación",
        "Se respetaron tus dietas o restricciones alimentarias indicadas por el médico",
      ]],
      ["Tiempos, información y comunicación", [
        "Cuando llamaste para pedir ayuda, el personal llegó en un tiempo razonable",
        "Los médicos te explicaron claramente tu diagnóstico, los estudios y el tratamiento en palabras sencillas",
        "La información para el alta fue clara y completa",
      ]],
      ["Valoración general", [
        "Volverías a elegir nuestra clínica si necesitaras una internación",
        "Recomendarías nuestra clínica a un familiar o amigo",
      ]],
    ],
    abiertas: [
      "¿Qué es lo que más te gustó de tu internación?",
      "¿Qué es lo que más te molestó o te pareció que debemos mejorar?",
      "¿Tenés alguna sugerencia para que podamos brindar una mejor atención?",
    ],
    acciones: [
      "Hay que corregirlo de inmediato, porque el paciente se fue muy insatisfecho.",
      "Es algo que se repite y hay que analizarlo para mejorar en el corto plazo.",
      "No es grave, pero se puede optimizar.",
      "Hay que mantenerlo.",
      "Es algo que hay que resaltar y aprovechar.",
    ],
    ejemplo: "Si en \"cuando llamaste, el personal llegó en un tiempo razonable\" hay muchas respuestas 1 o 2, los tiempos de respuesta son lentos y es lo primero que tenés que revisar.",
  }),
];

export const MAX_TEXTO = 1000;

export const encuestasDe = (publico) => ENCUESTAS.filter((e) => e.publico === publico);
export const buscar = (slug, publico) => ENCUESTAS.find((e) => e.slug === slug && (!publico || e.publico === publico));

export const itemsDe = (encuesta, sector) => encuesta.pasos(sector).flatMap((p) => p.bloques.flatMap((b) => b.items));

// Todas las preguntas que alguien pudo haber visto, sin importar el sector.
export function todosLosItems(encuesta) {
  const items = [undefined, ...(encuesta.sectores ?? [])].flatMap((s) => itemsDe(encuesta, s));
  return [...new Map(items.map((i) => [i.id, i])).values()];
}

function cumple(v, item) {
  if (item.tipo === "una") return item.opciones.includes(v);
  if (item.tipo === "varias")
    return Array.isArray(v) && v.length > 0 && new Set(v).size === v.length && v.every((x) => item.opciones.includes(x));
  if (item.tipo === "texto") return typeof v === "string" && v.length <= MAX_TEXTO;
  return item.escala.some((e) => e.valor === v);
}

export const contestada = (v) => v !== undefined && !(typeof v === "string" && !v.trim());

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

// Devuelve { slug, id, respuestas } limpio, o null si algo no corresponde. Lo que no es de la encuesta se descarta.
// Hay que responder algo, y lo marcado como obligatorio; el resto es opcional.
export function validarEnvio(cuerpo) {
  if (!cuerpo || typeof cuerpo !== "object") return null;
  const { slug, id, respuestas } = cuerpo;
  const encuesta = typeof slug === "string" && buscar(slug);
  if (!encuesta || typeof id !== "string" || !UUID.test(id) || !respuestas || typeof respuestas !== "object") return null;

  const limpias = {};
  let opcionales = 0;
  for (const item of itemsDe(encuesta, respuestas.sector)) {
    const v = respuestas[item.id];
    if (v === undefined) {
      if (item.obligatoria) return null;
      continue;
    }
    if (!cumple(v, item)) return null;
    if (!contestada(v)) continue;
    limpias[item.id] = item.tipo === "texto" ? v.trim() : v;
    if (!item.obligatoria) opcionales++;
  }
  return opcionales ? { slug, id, respuestas: limpias } : null;
}
