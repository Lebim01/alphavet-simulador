import { useState } from 'react';
import Sidebar from './components/Sidebar';
import WorkflowCanvas from './components/WorkflowCanvas';
import DetailDrawer from './components/DetailDrawer';
import { initialPatients } from './data/patients';
import type { Patient } from './data/patients';
import { 
  Info, 
  FolderOpen, 
  CheckCircle2, 
  ArrowRight, 
  Thermometer, 
  Heart, 
  Stethoscope,
  BedDouble,
  ShieldAlert,
  Microscope,
  Activity,
  ClipboardList
} from 'lucide-react';

export default function App() {
  const [patients, setPatients] = useState<Patient[]>(initialPatients);
  const [activePatientId, setActivePatientId] = useState<string>(initialPatients[0].id);
  const [selectedNodeIndex, setSelectedNodeIndex] = useState<number | null>(null);
  const [selectedStudyId, setSelectedStudyId] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'simulator' | 'cases_list'>('cases_list');

  // Obtener el paciente activo actual
  const activePatient = patients.find(p => p.id === activePatientId) || patients[0];

  const handlePatientSelect = (id: string) => {
    setActivePatientId(id);
    setIsDrawerOpen(false);
    setSelectedNodeIndex(null);
    setSelectedStudyId(null);
  };

  // Manejar el cambio de fase del paciente
  const handleStepChange = (newStep: number) => {
    const updatedPatients = patients.map((p) => {
      if (p.id === activePatientId) {
        const updatedPatient = { ...p };
        updatedPatient.currentStep = newStep;

        // Actualizar el estado visual de cada una de las 4 fases
        const steps = { ...updatedPatient.steps };
        
        if (newStep === 4) {
          // Caso de Alta: todo completado
          steps[0] = { ...steps[0], status: 'completed' };
          steps[1] = { ...steps[1], status: 'completed' };
          steps[2] = { ...steps[2], status: 'completed' };
          steps[3] = { ...steps[3], status: 'completed' };
        } else {
          // Fase 0 (Consulta)
          if (newStep === 0) {
            steps[0] = { ...steps[0], status: 'active' };
          } else {
            steps[0] = { ...steps[0], status: 'completed' };
          }

          // Fase 1 (Estudios)
          if (newStep < 1) {
            steps[1] = { ...steps[1], status: 'pending' };
          } else if (newStep === 1) {
            steps[1] = { ...steps[1], status: 'active' };
          } else {
            steps[1] = { ...steps[1], status: 'completed' };
          }

          // Fase 2 (Hospitalización)
          if (newStep < 2) {
            steps[2] = { ...steps[2], status: 'pending' };
          } else if (newStep === 2) {
            steps[2] = { ...steps[2], status: 'active' };
          } else {
            steps[2] = { ...steps[2], status: 'completed' };
          }

          // Fase 3 (Cirugía)
          if (newStep < 3) {
            steps[3] = { ...steps[3], status: 'pending' };
          } else {
            steps[3] = { ...steps[3], status: 'active' };
          }
        }

        updatedPatient.steps = steps;
        return updatedPatient;
      }
      return p;
    });

    setPatients(updatedPatients);
  };

  // Actualizar los datos del paciente (p. ej. al marcar un checklist del drawer)
  const handlePatientUpdate = (updatedPatient: Patient) => {
    const updatedPatients = patients.map((p) => {
      if (p.id === updatedPatient.id) {
        return updatedPatient;
      }
      return p;
    });
    setPatients(updatedPatients);
  };

  // Al hacer clic en un nodo circular
  const handleNodeClick = (index: number, studyId?: string) => {
    setSelectedNodeIndex(index);
    setSelectedStudyId(studyId || null);
    setIsDrawerOpen(true);
  };

  // Obtener el título del caso actual
  const getCaseTitle = () => {
    if (activePatient.currentStep === 4) return `${activePatient.reason.slice(0, 30)}... [ALTA MÉDICA]`;
    const step = activePatient.steps[activePatient.currentStep as 0 | 1 | 2 | 3];
    return step ? `${step.title}` : 'Sin caso activo';
  };

  // Filtrar casos por estado (abiertos y cerrados)
  const openCases = patients.filter(p => p.currentStep < 4);
  const closedCases = patients.filter(p => p.currentStep === 4);

  const handleOpenCaseInSimulator = (id: string) => {
    setActivePatientId(id);
    setActiveTab('simulator');
    setIsDrawerOpen(false);
    setSelectedNodeIndex(null);
    setSelectedStudyId(null);
  };

  const handleStartNewCase = () => {
    const nextIdNumber = patients.length + 1;
    const formattedId = `PAT-${nextIdNumber < 10 ? '00' + nextIdNumber : nextIdNumber < 100 ? '0' + nextIdNumber : nextIdNumber}`;
    
    const newPatient: Patient = {
      id: formattedId,
      name: "Nuevo Paciente",
      species: "Perro",
      breed: "Mestizo",
      age: "1 año",
      weight: "10 kg",
      owner: "Propietario",
      reason: "Motivo de la consulta...",
      avatar: "dog",
      vitals: {
        temp: "38.5°C",
        bpm: "100 lpm",
      },
      currentStep: 0,
      requiresStudies: false,
      selectedStudies: [],
      requiresHospitalization: false,
      requiresSurgery: false,
      steps: {
        0: {
          title: "Consulta de Admisión",
          subtitle: "Fase 1",
          status: "active",
          doctor: "Dr. Veterinario",
          role: "Médico de Guardia",
          date: new Date().toLocaleString('es-ES', { hour12: false }),
          summary: "Paciente en consulta de admisión.",
          details: {
            sintomas: "",
            diagnostico: "",
            constantes: "Temperatura: 38.5°C, Frec. Cardíaca: 100 lpm.",
            tratamiento: ""
          }
        },
        1: {
          title: "Estudios Diagnósticos",
          subtitle: "Fase 2",
          status: "pending",
          doctor: "",
          role: "",
          date: "",
          summary: "No requeridos.",
          details: {}
        },
        2: {
          title: "Hospitalización",
          subtitle: "Fase 3",
          status: "pending",
          doctor: "",
          role: "",
          date: "",
          summary: "No requerida.",
          details: {
            jaula: "",
            fluidoterapia: "",
            medicamentos: []
          }
        },
        3: {
          title: "Cirugía",
          subtitle: "Fase 4",
          status: "pending",
          doctor: "",
          role: "",
          date: "",
          summary: "No requerida.",
          details: {}
        }
      }
    };

    setPatients([...patients, newPatient]);
    setActivePatientId(newPatient.id);
    setActiveTab('simulator');
    setIsDrawerOpen(false);
    setSelectedNodeIndex(null);
    setSelectedStudyId(null);
  };

  // Obtener texto descriptivo de la etapa activa para listado
  const getActiveStepLabel = (step: number) => {
    if (step === 0) return 'Consulta Inicial';
    if (step === 1) return 'Estudios Clínicos';
    if (step === 2) return 'Hospitalización';
    if (step === 3) return 'En Quirófano / Cirugía';
    return 'Alta Médica';
  };

  return (
    <div className="flex h-screen w-screen bg-slate-50 text-slate-800 overflow-hidden font-body">
      {/* Sidebar Izquierda (Menú de Navegación) */}
      <Sidebar 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Contenedor Principal */}
      <main className="flex-1 flex flex-col p-4 md:p-10 pb-28 md:pb-10 overflow-y-auto relative">
        
        {/* VISTA 1: SIMULADOR DE FLUJO */}
        {activeTab === 'simulator' && (
          <>
            <header className="flex justify-between items-center border-b border-slate-200 pb-6 mb-8 gap-4 flex-wrap">
              <div className="flex flex-col">
                <h2 className="font-outfit text-xl md:text-2xl font-extrabold tracking-tight text-slate-900">
                  Flujo Clínico: <span className="text-blue-600">{getCaseTitle()}</span>
                </h2>
                <p className="text-slate-500 text-[11px] md:text-xs mt-1">
                  Visualiza y gestiona la trazabilidad del proceso clínico interactivo en tiempo real.
                </p>
              </div>

              {/* Selector de Paciente y Constantes - ¡Integrado en la cabecera! */}
              <div className="flex items-center gap-2 md:gap-4 flex-wrap">
                {/* Info Compacta de Mascota */}
                <div className="hidden sm:flex items-center gap-2 bg-white border border-slate-200 px-3.5 py-2 rounded-xl text-xs shadow-xs font-semibold text-slate-700">
                  <span className="text-slate-400">Mascota:</span>
                  <span className="text-slate-950 font-bold">{activePatient.name}</span>
                  <span className="text-slate-300">|</span>
                  <span className="text-slate-500">{activePatient.species} ({activePatient.breed})</span>
                </div>

                {/* Constantes vitales en cabecera */}
                <div className="flex gap-2 text-xs">
                  <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200/80 px-3 py-2 rounded-xl text-amber-700 font-bold shadow-xs">
                    <Thermometer size={14} className="text-amber-500" />
                    <span>{activePatient.vitals.temp}</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-red-50 border border-red-200/80 px-3 py-2 rounded-xl text-red-700 font-bold shadow-xs">
                    <Heart size={13} className="text-red-500 fill-red-500/10" />
                    <span>{activePatient.vitals.bpm}</span>
                  </div>
                </div>

                {/* Dropdown de cambio rápido de paciente */}
                <div className="relative">
                  <select 
                    value={activePatient.id} 
                    onChange={(e) => handlePatientSelect(e.target.value)}
                    className="bg-white text-slate-800 border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 pl-4 pr-10 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider appearance-none cursor-pointer transition-all duration-300 outline-none shadow-sm"
                  >
                    {patients.map(p => (
                      <option key={p.id} value={p.id}>{p.name} - {p.id}</option>
                    ))}
                  </select>
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[9px] font-bold">
                    ▼
                  </div>
                </div>

                {/* Botón Iniciar Caso Nuevo */}
                <button 
                  onClick={handleStartNewCase}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-xl transition-all duration-300 flex items-center gap-1.5 shadow-sm cursor-pointer select-none border border-transparent"
                >
                  + Nuevo Caso
                </button>
              </div>
            </header>

            {/* Canvas de React Flow */}
            <div className="flex-1 flex flex-col mb-6 min-h-[380px]">
              <WorkflowCanvas 
                activePatient={activePatient} 
                onNodeClick={handleNodeClick} 
              />
            </div>

            {/* Caja de Instrucción */}
            <div className="bg-blue-50/50 border border-blue-100 px-5 py-4 rounded-xl flex items-center gap-3 text-slate-650 text-xs">
              <Info size={18} className="text-blue-600 shrink-0" />
              <p>
                Haz clic en cualquiera de los <strong>círculos del workflow</strong> anterior para abrir y examinar los detalles clínicos de esa fase del expediente de la mascota. Desde la ficha clínica de la fase activa podrás avanzar de etapa al paciente.
              </p>
            </div>
          </>
        )}

        {/* VISTA 2: LISTADO DE CASOS */}
        {activeTab === 'cases_list' && (
          <>
            <header className="flex justify-between items-center border-b border-slate-200 pb-6 mb-8 gap-4 flex-wrap">
              <div className="flex flex-col">
                <h2 className="font-outfit text-2xl font-extrabold tracking-tight text-slate-900">
                  Listado de Casos Clínicos
                </h2>
                <p className="text-slate-500 text-xs mt-1">
                  Consulte y gestione el historial y estado de todos los expedientes clínicos del hospital.
                </p>
              </div>
              
              <button 
                onClick={handleStartNewCase}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-xl transition-all duration-300 flex items-center gap-2 shadow-sm cursor-pointer select-none border border-transparent"
              >
                + Iniciar Caso Nuevo
              </button>
            </header>

            <div className="flex flex-col gap-10">
              
              {/* Sección: Casos Abiertos */}
              <div className="flex flex-col gap-4">
                <h3 className="font-outfit text-sm font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                  <FolderOpen size={16} className="text-blue-600" /> Casos Abiertos (En Proceso) 
                  <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-xs font-bold font-body leading-none">{openCases.length}</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {openCases.map((p) => {
                    const activeStepLabel = getActiveStepLabel(p.currentStep);
                    return (
                      <div 
                        key={p.id}
                        className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-slate-350 transition-all duration-300 flex flex-col justify-between gap-4 group"
                      >
                        <div className="flex flex-col gap-3">
                          {/* Mascota y Datos Básicos */}
                          <div className="flex justify-between items-start">
                            <div className="flex flex-col">
                              <h4 className="font-outfit text-base font-extrabold text-slate-900">{p.name}</h4>
                              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{p.species} • {p.breed}</span>
                            </div>
                            <span className="text-[9.5px] font-bold font-mono text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full uppercase">
                              {p.id}
                            </span>
                          </div>

                          {/* Etapa Activa Generica */}
                          <div className="bg-blue-50/30 border border-blue-100/50 rounded-xl px-3 py-2 flex items-center justify-between">
                            <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider">Etapa Activa:</span>
                            <div className="flex items-center gap-1.5 text-xs font-extrabold text-blue-700">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                              {activeStepLabel}
                            </div>
                          </div>

                          {/* Motivo de Ingreso Cortado */}
                          <p className="text-xs text-slate-500 bg-slate-50 p-2.5 border border-slate-200/40 rounded-lg line-clamp-2">
                            {p.reason}
                          </p>

                          {/* MAPA DE FLUJO INTEGRADO EN LA TARJETA */}
                          <div className="flex flex-col gap-2 border-t border-slate-100 pt-3.5 mt-1">
                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Trazabilidad en Vivo:</span>
                            <div className="flex flex-col gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200/50">
                              
                              {/* 1. Consulta */}
                              <div className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2">
                                  <Stethoscope size={14} className={p.currentStep > 0 ? "text-emerald-500" : "text-blue-500"} />
                                  <span className="font-bold text-slate-700">1. Consulta Inicial</span>
                                </div>
                                <span className={`text-[8px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                                  p.currentStep > 0
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                    : 'bg-blue-50 text-blue-700 border border-blue-100'
                                }`}>
                                  {p.currentStep > 0 ? 'Hecho' : 'Activo'}
                                </span>
                              </div>

                              {/* 2. Estudios (Si aplica) */}
                              {p.selectedStudies.length > 0 && (
                                <div className="flex flex-col gap-1.5 pl-4 border-l-2 border-slate-200">
                                  <span className="text-[8.5px] text-slate-400 font-bold uppercase">Estudios de Laboratorio/Imagen:</span>
                                  {p.selectedStudies.map((study) => (
                                    <div key={study.id} className="flex items-center justify-between text-[11px]">
                                      <div className="flex items-center gap-1.5 text-slate-650 font-medium">
                                        <Microscope size={12} className={study.status === 'completed' ? 'text-emerald-500' : 'text-amber-500'} />
                                        <span>{study.name}</span>
                                      </div>
                                      <span className={`text-[7.5px] font-extrabold uppercase px-1.5 py-0.5 rounded-full ${
                                        study.status === 'completed'
                                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                          : 'bg-amber-50 text-amber-700 border border-amber-100'
                                      }`}>
                                        {study.status === 'completed' ? 'Listo' : 'Pendiente'}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* 3. Hospitalización (Si aplica) */}
                              {p.requiresHospitalization && (
                                <div className="flex items-center justify-between text-xs">
                                  <div className="flex items-center gap-2">
                                    <BedDouble size={14} className={p.currentStep > 2 ? "text-emerald-500" : p.currentStep === 2 ? "text-blue-500" : "text-slate-400"} />
                                    <div className="flex flex-col">
                                      <span className="font-bold text-slate-700">2. Hospitalización</span>
                                      {p.hospitalizationOrigin && p.hospitalizationOrigin !== 'node-0' && (
                                        <span className="text-[8px] text-slate-400 leading-none">
                                          Origen: {p.selectedStudies.find(s => `study-${s.id}` === p.hospitalizationOrigin)?.name || 'Estudio'}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  <span className={`text-[8px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                                    p.currentStep > 2
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                      : p.currentStep === 2
                                      ? 'bg-blue-50 text-blue-700 border border-blue-100'
                                      : 'bg-slate-100 text-slate-400 border border-slate-200'
                                  }`}>
                                    {p.currentStep > 2 ? 'Hecho' : p.currentStep === 2 ? 'Activo' : 'Espera'}
                                  </span>
                                </div>
                              )}

                              {/* 4. Cirugía (Si aplica) */}
                              {p.requiresSurgery && (
                                <div className="flex items-center justify-between text-xs">
                                  <div className="flex items-center gap-2">
                                    <ShieldAlert size={14} className={p.currentStep > 3 ? "text-emerald-500" : p.currentStep === 3 ? "text-blue-500" : "text-slate-400"} />
                                    <div className="flex flex-col">
                                      <span className="font-bold text-slate-700">3. Cirugía</span>
                                      {p.surgeryOrigin && p.surgeryOrigin !== 'node-0' && (
                                        <span className="text-[8px] text-slate-400 leading-none">
                                          Origen: {p.selectedStudies.find(s => `study-${s.id}` === p.surgeryOrigin)?.name || 'Estudio'}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  <span className={`text-[8px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                                    p.currentStep > 3
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                      : p.currentStep === 3
                                      ? 'bg-blue-50 text-blue-700 border border-blue-100'
                                      : 'bg-slate-100 text-slate-400 border border-slate-200'
                                  }`}>
                                    {p.currentStep > 3 ? 'Hecho' : p.currentStep === 3 ? 'Activo' : 'Espera'}
                                  </span>
                                </div>
                              )}

                            </div>
                          </div>

                        </div>

                        {/* Botón de Acción */}
                        <button
                          onClick={() => handleOpenCaseInSimulator(p.id)}
                          className="w-full mt-2 py-3 px-4 bg-slate-900 hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-sm"
                        >
                          Abrir Simulador Flujo
                          <ArrowRight size={13} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Sección: Casos Cerrados */}
              <div className="flex flex-col gap-4">
                <h3 className="font-outfit text-sm font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-600" /> Casos Cerrados (Altas Médicas)
                  <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full text-xs font-bold font-body leading-none">{closedCases.length}</span>
                </h3>

                {closedCases.length === 0 ? (
                  <div className="bg-white border border-dashed border-slate-200 p-8 rounded-2xl text-center text-slate-400 text-xs font-medium shadow-xs">
                    No hay casos cerrados en este momento. Progresa a los pacientes al alta para cerrarlos.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {closedCases.map((p) => (
                      <div 
                        key={p.id}
                        className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between gap-4 opacity-85 hover:opacity-100 group"
                      >
                        <div className="flex flex-col gap-3">
                          <div className="flex justify-between items-start">
                            <div className="flex flex-col">
                              <h4 className="font-outfit text-base font-extrabold text-slate-800">{p.name}</h4>
                              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{p.species} • {p.breed}</span>
                            </div>
                            <span className="text-[9.5px] font-bold font-mono text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full uppercase">
                              {p.id}
                            </span>
                          </div>

                          <div className="bg-emerald-50 border border-emerald-100/50 rounded-xl p-3 flex flex-col gap-1">
                            <span className="text-[9px] text-emerald-600/80 font-bold uppercase tracking-wider">Estado del Expediente:</span>
                            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
                              <CheckCircle2 size={14} />
                              Alta Médica (Flujo Completado)
                            </div>
                          </div>

                          <p className="text-xs text-slate-500 bg-slate-50 p-2.5 border border-slate-200/40 rounded-lg line-clamp-2">
                            {p.reason}
                          </p>

                          {/* MAPA DE FLUJO INTEGRADO PARA CASOS COMPLETADOS */}
                          <div className="flex flex-col gap-2 border-t border-slate-100 pt-3.5 mt-1">
                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Flujo Completado:</span>
                            <div className="flex flex-col gap-2 bg-emerald-50/20 p-3 rounded-xl border border-emerald-100/50">
                              <div className="flex items-center gap-2 text-xs text-emerald-700 font-semibold">
                                <CheckCircle2 size={13} className="text-emerald-500" />
                                <span>Consulta Inicial completada</span>
                              </div>
                              {p.selectedStudies.length > 0 && (
                                <div className="flex items-center gap-2 text-xs text-emerald-700 font-semibold">
                                  <CheckCircle2 size={13} className="text-emerald-500" />
                                  <span>{p.selectedStudies.length} estudios cargados y firmados</span>
                                </div>
                              )}
                              {p.requiresHospitalization && (
                                <div className="flex items-center gap-2 text-xs text-emerald-700 font-semibold">
                                  <CheckCircle2 size={13} className="text-emerald-500" />
                                  <span>Hospitalización completada</span>
                                </div>
                              )}
                              {p.requiresSurgery && (
                                <div className="flex items-center gap-2 text-xs text-emerald-700 font-semibold">
                                  <CheckCircle2 size={13} className="text-emerald-500" />
                                  <span>Tratamiento quirúrgico finalizado</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => handleOpenCaseInSimulator(p.id)}
                          className="w-full mt-2 py-3 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-xs uppercase tracking-wider rounded-xl transition-all duration-300 flex items-center justify-center gap-2"
                        >
                          Ver Historial de Flujo
                          <ArrowRight size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </>
        )}
      </main>

      {/* Drawer de Detalles Lateral Derecho */}
      <DetailDrawer 
        isOpen={isDrawerOpen} 
        nodeIndex={selectedNodeIndex} 
        selectedStudyId={selectedStudyId}
        activePatient={activePatient} 
        onClose={() => setIsDrawerOpen(false)}
        onUpdatePatient={handlePatientUpdate}
        onStepChange={handleStepChange}
      />

      {/* Barra de Navegación Inferior (Sólo Móvil) */}
      <div className="flex md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-slate-200 z-40 justify-around items-center px-6 shadow-[0_-4px_12px_rgba(0,0,0,0.03)] font-body select-none">
        <button
          onClick={() => setActiveTab('simulator')}
          className={`flex flex-col items-center justify-center gap-1 outline-none transition-colors duration-300 ${
            activeTab === 'simulator' ? 'text-blue-600 font-bold' : 'text-slate-400 font-medium'
          }`}
        >
          <Activity size={18} />
          <span className="text-[9px] uppercase tracking-wider">Simulador</span>
        </button>

        <button
          onClick={() => setActiveTab('cases_list')}
          className={`flex flex-col items-center justify-center gap-1 outline-none transition-colors duration-300 ${
            activeTab === 'cases_list' ? 'text-blue-600 font-bold' : 'text-slate-400 font-medium'
          }`}
        >
          <ClipboardList size={18} />
          <span className="text-[9px] uppercase tracking-wider">Casos</span>
        </button>
      </div>
    </div>
  );
}
