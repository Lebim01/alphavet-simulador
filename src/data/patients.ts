export interface ChecklistItem {
  name: string;
  done?: boolean;
  checked?: boolean;
}

export interface StudyCase {
  id: string; // 'hemograma' | 'bioquimica' | 'rx' | 'eco'
  name: string;
  status: 'pending_results' | 'completed';
  resultText: string;
  fileName?: string;
}

export interface StepDetails {
  sintomas?: string;
  diagnostico?: string;
  constantes?: string;
  tratamiento?: string;
  jaula?: string;
  fluidoterapia?: string;
  monitoreo?: string;
  medicamentos?: ChecklistItem[];
  cirugia?: string;
  anestesia?: string;
  procedimientos?: ChecklistItem[];
  postOp?: string;
  estudiosSolicitados?: string;
  resultadosEstudios?: string;
  tareasEstudios?: ChecklistItem[];
}

export interface ClinicStep {
  title: string;
  subtitle: string;
  status: 'completed' | 'active' | 'pending';
  doctor: string;
  role: string;
  date: string;
  summary: string;
  details: StepDetails;
}

export interface Patient {
  id: string;
  name: string;
  species: string;
  breed: string;
  age: string;
  weight: string;
  owner: string;
  reason: string;
  avatar: 'cat' | 'dog';
  vitals: {
    temp: string;
    bpm: string;
  };
  currentStep: number; // 0 = Consulta, 1 = Estudios, 2 = Hospitalización, 3 = Cirugía, 4 = Alta
  requiresStudies: boolean;
  selectedStudies: StudyCase[];
  requiresHospitalization: boolean;
  requiresSurgery: boolean;
  hospitalizationOrigin?: string;
  surgeryOrigin?: string;
  steps: {
    0: ClinicStep;
    1: ClinicStep;
    2: ClinicStep;
    3: ClinicStep;
  };
}

export const initialPatients: Patient[] = [
  {
    id: "PAT-001",
    name: "Luna",
    species: "Gato",
    breed: "Siamés",
    age: "2 años",
    weight: "3.8 kg",
    owner: "María Gómez",
    reason: "Fractura de fémur tras caída de balcón (segundo piso). Presenta claudicación severa.",
    avatar: "cat",
    vitals: {
      temp: "39.1°C",
      bpm: "145 lpm",
    },
    currentStep: 0, // Inicia en Consulta de forma predeterminada
    requiresStudies: true,
    selectedStudies: [
      { 
        id: 'hemograma', 
        name: 'Hemograma completo', 
        status: 'pending_results', 
        resultText: ''
      },
      { 
        id: 'rx', 
        name: 'Radiografía (Rx) digital', 
        status: 'pending_results', 
        resultText: '' 
      }
    ],
    requiresHospitalization: false,
    requiresSurgery: false,
    steps: {
      0: {
        title: "Consulta de Emergencia",
        subtitle: "Fase 1",
        status: "active", // Inicialmente activo
        doctor: "Dr. Carlos Mendoza",
        role: "Traumatólogo Veterinario",
        date: "11/07/2026 10:15",
        summary: "Paciente felino ingresa por dolor agudo y claudicación. Se realiza estabilización inicial con vendaje blando de Robert Jones y Buprenorfina.",
        details: {
          sintomas: "Dolor severo en miembro posterior derecho, crepitación palpable en zona femoral.",
          diagnostico: "Sospecha de fractura diafisiaria de fémur. Se ordenan estudios radiológicos urgentes.",
          constantes: "Temperatura: 39.1°C, Frec. Cardíaca: 145 lpm.",
          tratamiento: "Analgesia de emergencia con Buprenorfina IV y vendaje de inmovilización provisional."
        }
      },
      1: {
        title: "Estudios Diagnósticos",
        subtitle: "Fase 2 (Derivada)",
        status: "pending",
        doctor: "Dra. Sofía Ortega",
        role: "Especialista en Imagenología",
        date: "11/07/2026 10:35",
        summary: "Estudios complementarios solicitados. Pendiente subir informes y placas para confirmar reducción quirúrgica.",
        details: {
          estudiosSolicitados: "Hemograma completo, Radiografía (Rx) digital de fémur AP/Lateral.",
          resultadosEstudios: "Pendiente de cargar resultados en la plataforma.",
        }
      },
      2: {
        title: "Hospitalización Pre-Quirúrgica",
        subtitle: "Fase 3 (Derivada)",
        status: "pending",
        doctor: "Dra. Laura Torres",
        role: "Médico de Cuidado Crítico",
        date: "Pendiente",
        summary: "Pendiente de admisión.",
        details: {
          jaula: "H-04",
          fluidoterapia: "Ringer Lactato a 8 ml/h.",
          medicamentos: [
            { name: "Buprenorfina c/8h IV", done: false },
            { name: "Cefazolina c/12h IV", done: false }
          ]
        }
      },
      3: {
        title: "Osteosíntesis de Fémur",
        subtitle: "Fase 4 (Derivada)",
        status: "pending",
        doctor: "Dr. Carlos Mendoza",
        role: "Cirujano de Turno",
        date: "Pendiente",
        summary: "Pendiente de programación de quirófano.",
        details: {
          cirugia: "Osteosíntesis femoral derecha (Placa + Tornillos)",
          anestesia: "Anestesia general inhalatoria.",
          procedimientos: [
            { name: "Tricotomía y desinfección quirúrgica", checked: false },
            { name: "Colocación de implante placa titanio 2.0mm", checked: false }
          ]
        }
      }
    }
  },
  {
    id: "PAT-002",
    name: "Max",
    species: "Perro",
    breed: "Golden Retriever",
    age: "4 años",
    weight: "32.5 kg",
    owner: "Juan Pérez",
    reason: "Gastroenteritis hemorrágica severa. Cuerpo extraño lineal detectado por ecografía.",
    avatar: "dog",
    vitals: {
      temp: "39.8°C",
      bpm: "120 lpm",
    },
    currentStep: 0, // Inicia en Consulta de forma predeterminada
    requiresStudies: true,
    selectedStudies: [
      { 
        id: 'hemograma', 
        name: 'Hemograma completo', 
        status: 'pending_results', 
        resultText: ''
      },
      { 
        id: 'eco', 
        name: 'Ecografía abdominal', 
        status: 'pending_results', 
        resultText: ''
      }
    ],
    requiresHospitalization: true,
    requiresSurgery: true,
    hospitalizationOrigin: "study-eco", // Derivación preconfigurada desde ecografía
    surgeryOrigin: "study-eco",
    steps: {
      0: {
        title: "Consulta General",
        subtitle: "Fase 1",
        status: "active",
        doctor: "Dr. Andrés Silva",
        role: "Médico General",
        date: "10/07/2026 16:30",
        summary: "Paciente ingresa por vómitos repetidos y diarrea sanguinolenta. Presenta deshidratación del 8%. Se canaliza vía periférica.",
        details: {
          sintomas: "Vómitos continuos, diarrea con sangre fresca y letargia moderada.",
          diagnostico: "Gastroenteritis infecciosa vs Obstrucción por cuerpo extraño. Se remite a ecografía urgente.",
          constantes: "Temperatura: 39.8°C, Frec. Cardíaca: 120 lpm.",
          tratamiento: "Bolo inicial de NaCl 0.9% y antiemético sistémico."
        }
      },
      1: {
        title: "Estudios Diagnósticos",
        subtitle: "Fase 2 (Derivada)",
        status: "pending",
        doctor: "Dr. Felipe Castro",
        role: "Especialista en Imagenología",
        date: "10/07/2026 17:15",
        summary: "Estudios diagnósticos complementarios. Pendiente ecografía de abdomen.",
        details: {
          estudiosSolicitados: "Hemograma y Ecografía abdominal multiparámetrica.",
          resultadosEstudios: "Pendiente cargar resultados."
        }
      },
      2: {
        title: "Hospitalización y Soporte",
        subtitle: "Fase 3 (Derivada)",
        status: "pending",
        doctor: "Dra. Laura Torres",
        role: "Especialista en Urgencias",
        date: "10/07/2026 18:00",
        summary: "Admitido en área de aislados. Se inicia fluidoterapia agresiva continua para corregir el desequilibrio hidroelectrolítico y antibioterapia doble.",
        details: {
          jaula: "H-01 (Área de Aislados)",
          fluidoterapia: "Ringer Lactato con Cloruro de Potasio (KCl) a 120 ml/h.",
          monitoreo: "Monitoreo del volumen de micción, consistencia de heces y hematocrito cada 4 horas.",
          medicamentos: [
            { name: "Maropitant c/24h IV (Antiemético)", done: false },
            { name: "Ranitidina c/12h IV (Protector gástrico)", done: false },
            { name: "Metronidazol + Ampicilina IV (Terapia antibiótica doble)", done: false }
          ]
        }
      },
      3: {
        title: "Enterotomía de Rescate",
        subtitle: "Fase 4 (Derivada)",
        status: "pending",
        doctor: "Dr. Felipe Castro",
        role: "Cirujano / Endoscopista",
        date: "Pendiente",
        summary: "Procedimiento quirúrgico de enterotomía para remoción del cuerpo extraño lineal en duodeno.",
        details: {
          cirugia: "Enterotomía abdominal de rescate",
          anestesia: "Neuroleptoanalgesia + Mantenimiento Sevoflurano.",
          procedimientos: [
            { name: "Consentimiento informado firmado por propietario", checked: false },
            { name: "Lavado y tricotomía de cavidad abdominal", checked: false },
            { name: "Enterotomía y extracción del cuerpo extraño (cuerda de juguete)", checked: false }
          ]
        }
      }
    }
  },
  {
    id: "PAT-003",
    name: "Rocky",
    species: "Perro",
    breed: "Bulldog Francés",
    age: "1 año",
    weight: "11.2 kg",
    owner: "Andrea Rivas",
    reason: "Orquiectomía (castración) y corrección de estenosis de narinas. Buen estado general.",
    avatar: "dog",
    vitals: {
      temp: "38.6°C",
      bpm: "98 lpm",
    },
    currentStep: 0, // Inicia en Consulta de forma predeterminada
    requiresStudies: true,
    selectedStudies: [
      { 
        id: 'bioquimica', 
        name: 'Bioquímica sanguínea', 
        status: 'pending_results', 
        resultText: ''
      }
    ],
    requiresHospitalization: false,
    requiresSurgery: true,
    surgeryOrigin: "node-0", // Cirugía decidida y derivada directamente en la Consulta inicial
    steps: {
      0: {
        title: "Evaluación Pre-Quirúrgica",
        subtitle: "Fase 1",
        status: "active",
        doctor: "Dra. Sofía Ortega",
        role: "Médico General",
        date: "11/07/2026 14:00",
        summary: "Paciente sano ingresa para cirugía programada de esterilización y corrección respiratoria leve. Se toman muestras de sangre para perfil pre-anestésico.",
        details: {
          sintomas: "Estertor respiratorio leve, narinas estenóticas de grado II. Cardiopulmonar normal.",
          diagnostico: "Paciente sano (ASA I) apto para orquiectomía programada.",
          constantes: "Temperatura: 38.6°C, Frec. Cardíaca: 98 lpm.",
          tratamiento: "Programación pre-quirúrgica y orden de análisis bioquímico sanguíneo."
        }
      },
      1: {
        title: "Estudios Diagnósticos",
        subtitle: "Fase 2 (Derivada)",
        status: "pending",
        doctor: "Dra. Sofía Ortega",
        role: "Especialista de Laboratorio",
        date: "11/07/2026 14:20",
        summary: "Perfil bioquímico solicitado. Pendiente cargar resultados.",
        details: {
          estudiosSolicitados: "Bioquímica pre-anestésica de 6 elementos.",
          resultadosEstudios: "Pendiente de bioquímica."
        }
      },
      2: {
        title: "Hospitalización",
        subtitle: "Fase 3",
        status: "pending",
        doctor: "Dra. Laura Torres",
        role: "Médico de Hospital",
        date: "Pendiente",
        summary: "No requerida en el pre-operatorio (cirugía ambulatoria de día).",
        details: {
          jaula: "",
          fluidoterapia: ""
        }
      },
      3: {
        title: "Orquiectomía + Rinoplastia",
        subtitle: "Fase 4 (Derivada)",
        status: "pending",
        doctor: "Dr. Felipe Castro",
        role: "Cirujano Principal",
        date: "11/07/2026 14:35",
        summary: "Paciente en quirófano. Se realiza monitorización cardíaca multiparámetrica continua. Iniciando tricotomía y preparación aséptica.",
        details: {
          cirugia: "Orquiectomía Bilateral + Resección de Alar Nasal",
          anestesia: "Inducción rápida Propofol, intubación y mantenimiento con Sevoflurano. Bloqueo epidural sacro.",
          procedimientos: [
            { name: "Monitoreo cardíaco electrocardiográfico continuo", checked: false },
            { name: "Orquiectomía pre-escrotal y sutura intradérmica", checked: false },
            { name: "Resección en cuña de cartílago alar con bisturí frío", checked: false },
            { name: "Sutura de narinas con material absorbible 5-0", checked: false }
          ]
        }
      }
    }
  },
  {
    id: "PAT-004",
    name: "Thor",
    species: "Perro",
    breed: "Pastor Alemán",
    age: "5 años",
    weight: "38.2 kg",
    owner: "Carlos Ruiz",
    reason: "Otitis bilateral severa e infección bacteriana. Limpieza y tratamiento tópico.",
    avatar: "dog",
    vitals: {
      temp: "38.9°C",
      bpm: "105 lpm",
    },
    currentStep: 4, // Caso Completado / Alta Médica
    requiresStudies: false,
    selectedStudies: [],
    requiresHospitalization: false,
    requiresSurgery: false,
    steps: {
      0: {
        title: "Consulta Especializada",
        subtitle: "Fase 1",
        status: "completed",
        doctor: "Dra. Sofía Ortega",
        role: "Médico General",
        date: "09/07/2026 09:00",
        summary: "Paciente con otitis severa. Se realiza otoscopia detectando abundante secreción purulenta y eritema. Se hace limpieza del canal y se prescribe tratamiento tópico.",
        details: {
          sintomas: "Sacudidas de cabeza, dolor a la palpación auricular, olor fétido bilateral.",
          diagnostico: "Otitis externa supurativa de origen bacteriano (Malassezia descartada).",
          constantes: "Temperatura: 38.9°C, Frec. Cardíaca: 105 lpm.",
          tratamiento: "Limpieza profunda con solución ótica y prescripción de gotas con Enrofloxacina + Ketoconazol cada 12h por 10 días."
        }
      },
      1: {
        title: "Estudios Diagnósticos",
        subtitle: "Fase 2",
        status: "completed",
        doctor: "",
        role: "",
        date: "",
        summary: "No requeridos para el cuadro actual.",
        details: {}
      },
      2: {
        title: "Hospitalización",
        subtitle: "Fase 3",
        status: "completed",
        doctor: "",
        role: "",
        date: "",
        summary: "No requerida (tratamiento ambulatorio en casa).",
        details: {}
      },
      3: {
        title: "Cirugía",
        subtitle: "Fase 4",
        status: "completed",
        doctor: "",
        role: "",
        date: "",
        summary: "No requerida.",
        details: {}
      }
    }
  },
  {
    id: "PAT-005",
    name: "Kira",
    species: "Perro",
    breed: "Pug",
    age: "3 años",
    weight: "8.5 kg",
    owner: "Elena Torres",
    reason: "Parto distócico prolongado. Requiere soporte de fluidos e infusión de oxitocina.",
    avatar: "dog",
    vitals: {
      temp: "37.5°C",
      bpm: "115 lpm",
    },
    currentStep: 0, // Inicia en Consulta de forma predeterminada
    requiresStudies: false,
    selectedStudies: [],
    requiresHospitalization: true,
    requiresSurgery: false,
    hospitalizationOrigin: "node-0", // Derivación directa desde la Consulta
    steps: {
      0: {
        title: "Consulta de Urgencia",
        subtitle: "Fase 1",
        status: "active",
        doctor: "Dr. Andrés Silva",
        role: "Médico de Emergencias",
        date: "11/07/2026 13:00",
        summary: "Kira ingresa con trabajo de parto prolongado de 6 horas sin expulsión de cachorros. Temperatura basal disminuida (fisiológica pre-parto). Mucosas rosadas.",
        details: {
          sintomas: "Contracciones débiles e infrecuentes, secreción vulvar serosanguinolenta.",
          diagnostico: "Distocia uterina primaria por inercia uterina. Se decide hospitalizar para inducción farmacológica médica.",
          constantes: "Temperatura: 37.5°C, Frec. Cardíaca: 115 lpm.",
          tratamiento: "Ingreso inmediato a hospitalización para monitorización fetal ecográfica y soporte."
        }
      },
      1: {
        title: "Estudios Diagnósticos",
        subtitle: "Fase 2",
        status: "pending",
        doctor: "",
        role: "",
        date: "",
        summary: "No requeridos (diagnóstico físico concluyente).",
        details: {}
      },
      2: {
        title: "Monitoreo Obstétrico y Soporte",
        subtitle: "Fase 3 (Derivada)",
        status: "pending",
        doctor: "Dra. Laura Torres",
        role: "Médico de Turno",
        date: "11/07/2026 13:20",
        summary: "Hospitalizada en jaula H-09. Fluidoterapia instalada. Se realiza monitoreo ecográfico continuo de la viabilidad cardíaca de los fetos y se inicia protocolo controlado de Oxitocina.",
        details: {
          jaula: "H-09 (Obstetricia)",
          fluidoterapia: "Solución Glucosada al 5% a 25 ml/h.",
          monitoreo: "Frecuencia cardíaca fetal por ecodoppler portátil cada 30 minutos.",
          medicamentos: [
            { name: "Oxitocina infusión controlada IV c/30min", done: false },
            { name: "Gluconato de Calcio al 10% lento IV", done: false },
            { name: "Preparación de instrumental de cesárea por si falla inducción", done: false }
          ]
        }
      },
      3: {
        title: "Cesárea Quirúrgica",
        subtitle: "Fase 4",
        status: "pending",
        doctor: "Dr. Carlos Mendoza",
        role: "Cirujano",
        date: "Pendiente",
        summary: "Procedimiento quirúrgico de emergencia si no hay respuesta a la inducción farmacológica médica tras 2 horas.",
        details: {
          cirugia: "Cesárea abdominal de emergencia",
          anestesia: "Protocolo seguro para neonatos: Propofol + Isoflurano."
        }
      }
    }
  },
  {
    id: "PAT-006",
    name: "Bella",
    species: "Perro",
    breed: "Labrador",
    age: "6 años",
    weight: "28.4 kg",
    owner: "Pedro Infante",
    reason: "Torsión gástrica aguda (GDV). Resuelta con éxito mediante gastropexia incisional y lavado gástrico.",
    avatar: "dog",
    vitals: {
      temp: "38.5°C",
      bpm: "90 lpm",
    },
    currentStep: 4, // Caso Completado / Alta Médica
    requiresStudies: true,
    selectedStudies: [
      { 
        id: 'hemograma', 
        name: 'Hemograma completo', 
        status: 'completed', 
        resultText: 'Hemograma pre-quirúrgico dentro de límites normales. Leucocitosis reactiva moderada.',
        fileName: 'bella_hemograma.pdf'
      },
      { 
        id: 'rx', 
        name: 'Radiografía (Rx) digital', 
        status: 'completed', 
        resultText: 'Radiografía abdominal revela el característico "sombrero del Papa" confirmando vólvulo gástrico.',
        fileName: 'bella_gdv_rx.png'
      }
    ],
    requiresHospitalization: true,
    requiresSurgery: true,
    hospitalizationOrigin: "study-rx", // Derivado de la Radiografía
    surgeryOrigin: "study-rx",         // Cirugía también derivada de la Radiografía
    steps: {
      0: {
        title: "Consulta de Emergencia",
        subtitle: "Fase 1",
        status: "completed",
        doctor: "Dr. Carlos Mendoza",
        role: "Cirujano",
        date: "08/07/2026 18:30",
        summary: "Paciente ingresa en estado de shock por dilatación-vólvulo gástrico. Se realiza descompresión percutánea y fluidoterapia de shock.",
        details: {
          sintomas: "Distensión abdominal severa, arcadas improductivas, salivación profusa.",
          diagnostico: "Sospecha de Torsión gástrica (GDV). Se indica radiografía de abdomen de urgencia.",
          constantes: "Temperatura: 38.5°C, Frec. Cardíaca: 90 lpm.",
          tratamiento: "Trocarización percutánea descompresiva de urgencia y cateterización doble."
        }
      },
      1: {
        title: "Estudios Diagnósticos",
        subtitle: "Fase 2 (Derivada)",
        status: "completed",
        doctor: "Dra. Sofía Ortega",
        role: "Radióloga",
        date: "08/07/2026 18:50",
        summary: "Placa radiográfica confirma vólvulo de 180 grados. Se remite inmediatamente a cirugía.",
        details: {
          estudiosSolicitados: "Radiografía de abdomen lateral derecho.",
          resultadosEstudios: "Imagen compatible con vólvulo gástrico agudo. Se requiere cirugía inmediata."
        }
      },
      2: {
        title: "Hospitalización y Estabilización",
        subtitle: "Fase 3 (Derivada)",
        status: "completed",
        doctor: "Dra. Laura Torres",
        role: "Intensivista",
        date: "08/07/2026 19:10",
        summary: "Monitorización continua de arritmias cardíacas (muy común en GDV). Estabilización hidroelectrolítica.",
        details: {
          jaula: "H-02 (Urgencias)",
          fluidoterapia: "Solución Salina a 250 ml/h.",
          monitoreo: "Monitoreo por ECG continuo para detectar extrasístoles ventriculares."
        }
      },
      3: {
        title: "Gastropexia Incisional",
        subtitle: "Fase 4 (Derivada)",
        status: "completed",
        doctor: "Dr. Carlos Mendoza",
        role: "Cirujano Principal",
        date: "08/07/2026 19:40",
        summary: "Reposicionamiento anatómico del estómago, lavado gástrico por sonda de Faucher y fijación de pared gástrica a pared abdominal (gastropexia).",
        details: {
          cirugia: "Gastropexia incisional derecha",
          anestesia: "Inducción Propofol, mantenimiento Sevoflurano. Infusión de lidocaína post-quirúrgica.",
          procedimientos: [
            { name: "Lavado gástrico descompresivo intraoperatorio", checked: true },
            { name: "Gastropexia de fijación", checked: true }
          ]
        }
      }
    }
  },
  {
    id: "PAT-007",
    name: "Coco",
    species: "Gato",
    breed: "Angora",
    age: "3 años",
    weight: "4.5 kg",
    owner: "Isabel Allende",
    reason: "Obstrucción uretral felina (FLUTD). Resuelto mediante sondaje uretral bajo sedación.",
    avatar: "cat",
    vitals: {
      temp: "38.2°C",
      bpm: "135 lpm",
    },
    currentStep: 4, // Caso Completado / Alta Médica
    requiresStudies: true,
    selectedStudies: [
      { 
        id: 'eco', 
        name: 'Ecografía abdominal', 
        status: 'completed', 
        resultText: 'Ecografía de vejiga revela abundante sedimento urinario y microcálculos. Riñones normales.',
        fileName: 'coco_eco_vejiga.png'
      }
    ],
    requiresHospitalization: true,
    requiresSurgery: false,
    hospitalizationOrigin: "study-eco", // Derivado de la Ecografía
    steps: {
      0: {
        title: "Consulta Clínica",
        subtitle: "Fase 1",
        status: "completed",
        doctor: "Dr. Andrés Silva",
        role: "Médico de Turno",
        date: "07/07/2026 11:00",
        summary: "Paciente ingresa con estranguria y distensión vesical severa (globo vesical). Mucosas rosadas.",
        details: {
          sintomas: "Esfuerzos improductivos para orinar, maullidos de dolor, abdomen tenso.",
          diagnostico: "Obstrucción uretral felina. Se ordena ecografía para evaluar cálculos.",
          constantes: "Temperatura: 38.2°C, Frec. Cardíaca: 135 lpm.",
          tratamiento: "Cateterización uretral de urgencia con sonda Tom Cat bajo sedación con Propofol."
        }
      },
      1: {
        title: "Estudios de Laboratorio",
        subtitle: "Fase 2 (Derivada)",
        status: "completed",
        doctor: "Dra. Sofía Ortega",
        role: "Imagenóloga",
        date: "07/07/2026 11:30",
        summary: "La ecografía confirma sedimento urolítico abundante. Se decide hospitalizar para lavado vesical constante.",
        details: {
          estudiosSolicitados: "Ecografía vesical y renal.",
          resultadosEstudios: "Sedimento abundante en vejiga sin obstrucción ureteral superior."
        }
      },
      2: {
        title: "Hospitalización y Sonda",
        subtitle: "Fase 3 (Derivada)",
        status: "completed",
        doctor: "Dra. Laura Torres",
        role: "Intensivista",
        date: "07/07/2026 12:00",
        summary: "Paciente con sonda fija por 48 horas. Fluidoterapia intravenosa continua para inducir diuresis y lavado vesical retrógrado.",
        details: {
          jaula: "H-07 (Felinos)",
          fluidoterapia: "Fisiológico 0.9% a 15 ml/h.",
          monitoreo: "Monitoreo de flujo urinario y permeabilidad de la sonda cada 2 horas.",
          medicamentos: [
            { name: "Prazosina c/12h VO (Relajante uretral)", done: true },
            { name: "Meloxicam c/24h SC (Antiinflamatorio)", done: true }
          ]
        }
      },
      3: {
        title: "Cirugía",
        subtitle: "Fase 4",
        status: "completed",
        doctor: "",
        role: "",
        date: "",
        summary: "No requerida. Caso resuelto médicamente.",
        details: {}
      }
    }
  },
  {
    id: "PAT-008",
    name: "Toby",
    species: "Perro",
    breed: "Pug",
    age: "8 años",
    weight: "9.6 kg",
    owner: "Gabriela Mistral",
    reason: "Profilaxis dental (limpieza) y extracciones múltiples por enfermedad periodontal grado IV.",
    avatar: "dog",
    vitals: {
      temp: "38.4°C",
      bpm: "100 lpm",
    },
    currentStep: 4, // Caso Completado / Alta Médica
    requiresStudies: false,
    selectedStudies: [],
    requiresHospitalization: false,
    requiresSurgery: true,
    surgeryOrigin: "node-0", // Derivado directo de la Consulta
    steps: {
      0: {
        title: "Evaluación Odontológica",
        subtitle: "Fase 1",
        status: "completed",
        doctor: "Dr. Carlos Mendoza",
        role: "Odontólogo Veterinario",
        date: "06/07/2026 09:00",
        summary: "Paciente con halitosis severa, sarro generalizado y movilidad dental. Apto para procedimiento bajo anestesia general.",
        details: {
          sintomas: "Dificultad para masticar, dolor al comer, inflamación gingival severa.",
          diagnostico: "Enfermedad periodontal avanzada. Se programa limpieza y extracciones.",
          constantes: "Temperatura: 38.4°C, Frec. Cardíaca: 100 lpm.",
          tratamiento: "Programación de profilaxis dental directa con anestesia general inhalatoria."
        }
      },
      1: {
        title: "Estudios",
        subtitle: "Fase 2",
        status: "completed",
        doctor: "",
        role: "",
        date: "",
        summary: "No requeridos.",
        details: {}
      },
      2: {
        title: "Hospitalización",
        subtitle: "Fase 3",
        status: "completed",
        doctor: "",
        role: "",
        date: "",
        summary: "No requerida (ambulatoria).",
        details: {}
      },
      3: {
        title: "Profilaxis y Cirugía Oral",
        subtitle: "Fase 4 (Derivada)",
        status: "completed",
        doctor: "Dr. Carlos Mendoza",
        role: "Cirujano Principal",
        date: "06/07/2026 09:30",
        summary: "Limpieza con ultrasonido, pulido y extracción quirúrgica de 4 piezas dentales con raíces compromised y osteotomía.",
        details: {
          cirugia: "Profilaxis dental completa con extracciones alveolares múltiples",
          anestesia: "Inhalatoria con intubación endotraqueal. Bloqueo local infraorbitario.",
          procedimientos: [
            { name: "Limpieza ultrasónica de sarro supra y subgingival", checked: true },
            { name: "Extracción quirúrgica de incisivos comprometidos", checked: true }
          ]
        }
      }
    }
  }
];
