import React from 'react';
import { X, Calendar, User, Syringe, HeartPulse, CheckSquare, ClipboardList, Info, Microscope, FileText, Upload, Trash2 } from 'lucide-react';
import type { Patient, StepDetails } from '../data/patients';

interface DetailDrawerProps {
  isOpen: boolean;
  nodeIndex: number | null;
  selectedStudyId: string | null; // ID del estudio seleccionado (ej: 'rx')
  activePatient: Patient;
  onClose: () => void;
  onUpdatePatient: (patient: Patient) => void;
  onStepChange: (step: number) => void; // Avance clínico
}

const AVAILABLE_STUDIES = [
  { id: 'hemograma', name: 'Hemograma completo' },
  { id: 'bioquimica', name: 'Bioquímica sanguínea' },
  { id: 'rx', name: 'Radiografía (Rx) digital' },
  { id: 'eco', name: 'Ecografía abdominal' }
];

export default function DetailDrawer({ 
  isOpen, 
  nodeIndex, 
  selectedStudyId,
  activePatient, 
  onClose, 
  onUpdatePatient,
  onStepChange
}: DetailDrawerProps) {
  if (!activePatient || nodeIndex === null) return null;

  const currentStep = activePatient.currentStep;
  const isStudyView = nodeIndex === 1 && selectedStudyId !== null;

  // Buscar el estudio si estamos en la vista de estudios
  const activeStudy = isStudyView 
    ? activePatient.selectedStudies.find(s => s.id === selectedStudyId) 
    : null;

  const stepData = activePatient.steps[nodeIndex as 0 | 1 | 2 | 3];
  
  // Determinar estado actual de la fase
  let badgeClass = 'bg-slate-100 text-slate-650 border border-slate-200';
  let badgeText = 'Pendiente';

  if (isStudyView && activeStudy) {
    if (activeStudy.status === 'completed') {
      badgeClass = 'bg-emerald-50 text-emerald-750 border border-emerald-200';
      badgeText = 'Completado';
    } else {
      badgeClass = 'bg-amber-50 text-amber-750 border border-amber-200';
      badgeText = 'Pendiente Resultados';
    }
  } else {
    if (activePatient.currentStep === 4) {
      badgeClass = 'bg-emerald-50 text-emerald-750 border border-emerald-200';
      badgeText = 'Completado';
    } else if (nodeIndex !== null && nodeIndex < currentStep) {
      badgeClass = 'bg-emerald-50 text-emerald-750 border border-emerald-200';
      badgeText = 'Completado';
    } else if (nodeIndex !== null && nodeIndex === currentStep) {
      badgeClass = 'bg-blue-50 text-blue-750 border border-blue-200';
      badgeText = 'En Curso';
    }
  }

  // --- LÓGICA DE PROGRESO CLÍNICO MULTIFACÉTICO ---

  const getNextStep = (current: number, p: Patient) => {
    if (current === 0) {
      if (p.requiresStudies) return 1;
      if (p.requiresHospitalization) return 2;
      if (p.requiresSurgery) return 3;
      return 4; // Alta
    }
    if (current === 1) {
      if (p.requiresHospitalization) return 2;
      if (p.requiresSurgery) return 3;
      return 4;
    }
    if (current === 2) {
      if (p.requiresSurgery) return 3;
      return 4;
    }
    if (current === 3) {
      return 4;
    }
    return 4;
  };
  
  const getAdvanceButtonText = () => {
    if (nodeIndex === 0) {
      if (activePatient.requiresStudies) return 'Cerrar Consulta e Iniciar Estudios';
      if (activePatient.requiresHospitalization) return 'Cerrar Consulta e Iniciar Hosp.';
      if (activePatient.requiresSurgery) return 'Cerrar Consulta e Iniciar Cirugía';
      return 'Finalizar Caso (Alta)';
    }
    if (nodeIndex === 1) {
      if (activePatient.requiresHospitalization) return 'Completar Fase e Iniciar Hosp.';
      if (activePatient.requiresSurgery) return 'Completar Fase e Iniciar Cirugía';
      return 'Completar Fase y Dar de Alta';
    }
    if (nodeIndex === 2) {
      if (activePatient.requiresSurgery) return 'Finalizar Hosp. e Iniciar Cirugía';
      return 'Finalizar Hosp. y Dar de Alta';
    }
    if (nodeIndex === 3) {
      return 'Finalizar Cirugía y Dar de Alta';
    }
    return 'Avanzar Etapa';
  };

  const handleAdvanceStep = () => {
    const nextStep = getNextStep(nodeIndex || 0, activePatient);
    onStepChange(nextStep);
    onClose(); // Cerrar drawer para ver la animación en el canvas
  };

  // --- HANDLERS PARA EDICIÓN EN TIEMPO REAL ---
  
  const handleFieldChange = (field: keyof Patient, value: string) => {
    const updatedPatient = { ...activePatient, [field]: value };
    if (field === 'species') {
      updatedPatient.avatar = value.toLowerCase() === 'gato' ? 'cat' : 'dog';
    }
    onUpdatePatient(updatedPatient);
  };

  const handleVitalChange = (field: 'temp' | 'bpm', value: string) => {
    const updatedPatient = { 
      ...activePatient, 
      vitals: { ...activePatient.vitals, [field]: value } 
    };
    const cTemp = field === 'temp' ? value : activePatient.vitals.temp;
    const cBpm = field === 'bpm' ? value : activePatient.vitals.bpm;
    updatedPatient.steps[0].details.constantes = `Temperatura: ${cTemp}, Frec. Cardíaca: ${cBpm}.`;
    onUpdatePatient(updatedPatient);
  };

  const handleStepDetailChange = (field: keyof StepDetails, value: string) => {
    const updatedPatient = JSON.parse(JSON.stringify(activePatient)) as Patient;
    const details = updatedPatient.steps[0].details;
    updatedPatient.steps[0].details = { ...details, [field]: value };
    
    const sintomas = field === 'sintomas' ? value : details.sintomas || '';
    const diag = field === 'diagnostico' ? value : details.diagnostico || '';
    updatedPatient.steps[0].summary = `Paciente en consulta. Síntomas observados: ${sintomas}. Diagnóstico presuntivo: ${diag}.`;
    
    onUpdatePatient(updatedPatient);
  };

  const handleDerivationChange = (field: 'requiresStudies' | 'requiresHospitalization' | 'requiresSurgery', checked: boolean) => {
    const updatedPatient = JSON.parse(JSON.stringify(activePatient)) as Patient;
    updatedPatient[field] = checked;
    
    if (field === 'requiresStudies') {
      if (checked) {
        // Al marcar Estudios por primera vez, seleccionamos Hemograma por defecto
        const firstStudy = AVAILABLE_STUDIES[0];
        updatedPatient.selectedStudies = [
          { id: firstStudy.id, name: firstStudy.name, status: 'pending_results', resultText: '' }
        ];
        updatedPatient.steps[1].details.estudiosSolicitados = firstStudy.name;
      } else {
        // Al desmarcar, vaciamos la lista
        updatedPatient.selectedStudies = [];
        updatedPatient.steps[1].details.estudiosSolicitados = '';
      }
    }

    if (field === 'requiresHospitalization') {
      if (checked) {
        updatedPatient.hospitalizationOrigin = isStudyView && selectedStudyId ? `study-${selectedStudyId}` : 'node-0';
      } else {
        updatedPatient.hospitalizationOrigin = undefined;
      }
    }

    if (field === 'requiresSurgery') {
      if (checked) {
        updatedPatient.surgeryOrigin = isStudyView && selectedStudyId ? `study-${selectedStudyId}` : 'node-0';
      } else {
        updatedPatient.surgeryOrigin = undefined;
      }
    }
    
    // Si desactivamos una etapa en la que el paciente está actualmente, recalculamos su posición
    if (field === 'requiresStudies' && !checked && activePatient.currentStep === 1) {
      updatedPatient.currentStep = getNextStep(0, updatedPatient);
    }
    if (field === 'requiresHospitalization' && !checked && activePatient.currentStep === 2) {
      updatedPatient.currentStep = getNextStep(1, updatedPatient);
    }
    if (field === 'requiresSurgery' && !checked && activePatient.currentStep === 3) {
      updatedPatient.currentStep = 4;
    }
    onUpdatePatient(updatedPatient);
  };

  // Manejar el toggle de estudios específicos en consulta
  const isStudySelected = (studyName: string) => {
    const list = activePatient.selectedStudies || [];
    return list.some(study => study.name.includes(studyName));
  };

  const handleStudyToggle = (studyName: string, checked: boolean) => {
    const updatedPatient = JSON.parse(JSON.stringify(activePatient)) as Patient;
    let list = updatedPatient.selectedStudies || [];
    const studyTemplate = AVAILABLE_STUDIES.find(s => s.name === studyName);

    if (studyTemplate) {
      if (checked) {
        if (!list.some(s => s.id === studyTemplate.id)) {
          list.push({
            id: studyTemplate.id,
            name: studyTemplate.name,
            status: 'pending_results',
            resultText: ''
          });
        }
      } else {
        list = list.filter(s => s.id !== studyTemplate.id);
      }
    }
    
    updatedPatient.selectedStudies = list;
    const hasStudies = list.length > 0;
    updatedPatient.requiresStudies = hasStudies;
    updatedPatient.steps[1].details.estudiosSolicitados = list.map(s => s.name).join(', ');
    
    if (!hasStudies && activePatient.currentStep === 1) {
      updatedPatient.currentStep = getNextStep(0, updatedPatient);
    }
    onUpdatePatient(updatedPatient);
  };

  // --- LÓGICA DE EDICIÓN DEL ESTUDIO INDIVIDUAL ---
  
  const handleStudyResultChange = (resultText: string) => {
    if (!selectedStudyId) return;
    const updatedPatient = JSON.parse(JSON.stringify(activePatient)) as Patient;
    const study = updatedPatient.selectedStudies.find(s => s.id === selectedStudyId);
    if (study) {
      study.resultText = resultText;
    }
    onUpdatePatient(updatedPatient);
  };

  const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedStudyId) return;
    
    const updatedPatient = JSON.parse(JSON.stringify(activePatient)) as Patient;
    const study = updatedPatient.selectedStudies.find(s => s.id === selectedStudyId);
    if (study) {
      study.fileName = file.name;
      if (!study.resultText.trim()) {
        study.resultText = `Informe de ${study.name} cargado con éxito (${(file.size / 1024).toFixed(1)} KB). Se observan hallazgos significativos que justifican la derivación y seguimiento clínico inmediato.`;
      }
    }
    onUpdatePatient(updatedPatient);
  };

  const handleRemoveFile = () => {
    if (!selectedStudyId) return;
    const updatedPatient = JSON.parse(JSON.stringify(activePatient)) as Patient;
    const study = updatedPatient.selectedStudies.find(s => s.id === selectedStudyId);
    if (study) {
      study.fileName = undefined;
      study.resultText = '';
    }
    onUpdatePatient(updatedPatient);
  };

  const handleSaveStudyResult = () => {
    if (!selectedStudyId) return;
    const updatedPatient = JSON.parse(JSON.stringify(activePatient)) as Patient;
    const study = updatedPatient.selectedStudies.find(s => s.id === selectedStudyId);
    if (study) {
      study.status = 'completed';
    }
    onUpdatePatient(updatedPatient);
    onClose();
  };

  const handleHospitalDetailsChange = (field: 'jaula' | 'fluidoterapia' | 'monitoreo', value: string) => {
    const updatedPatient = JSON.parse(JSON.stringify(activePatient)) as Patient;
    updatedPatient.steps[2].details = { ...updatedPatient.steps[2].details, [field]: value };
    onUpdatePatient(updatedPatient);
  };

  const handleSurgeryDetailsChange = (field: 'cirugia' | 'anestesia' | 'postOp', value: string) => {
    const updatedPatient = JSON.parse(JSON.stringify(activePatient)) as Patient;
    updatedPatient.steps[3].details = { ...updatedPatient.steps[3].details, [field]: value };
    onUpdatePatient(updatedPatient);
  };

  const handleCheckboxChange = (type: 'estudios' | 'hospitalizacion' | 'cirugia', itemIndex: number) => {
    const updatedPatient = JSON.parse(JSON.stringify(activePatient)) as Patient;
    if (type === 'hospitalizacion') {
      const items = updatedPatient.steps[2].details.medicamentos;
      if (items && items[itemIndex]) {
        items[itemIndex].done = !items[itemIndex].done;
      }
    } else if (type === 'cirugia') {
      const items = updatedPatient.steps[3].details.procedimientos;
      if (items && items[itemIndex]) {
        items[itemIndex].checked = !items[itemIndex].checked;
      }
    }
    onUpdatePatient(updatedPatient);
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className={`fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Drawer (MODO CLARO) */}
      <aside 
        className={`fixed right-0 top-0 h-screen w-full max-w-[480px] bg-white border-l border-slate-200 shadow-2xl z-50 flex flex-col transition-transform duration-400 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Cabecera del Drawer */}
        <div className="p-6 border-b border-slate-200 flex justify-between items-start">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-blue-600 font-bold font-outfit">
              {isStudyView ? 'Estudio Diagnóstico' : `Fase ${nodeIndex === 0 ? 1 : nodeIndex === 2 ? 3 : 4}`}
            </span>
            <h3 className="font-outfit text-xl font-extrabold text-slate-800 mt-1">
              {isStudyView && activeStudy ? activeStudy.name : stepData?.title}
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="bg-slate-50 border border-slate-200 text-slate-500 w-8 h-8 rounded-full flex items-center justify-center hover:bg-slate-100 hover:text-slate-800 transition-all duration-300 outline-none"
          >
            <X size={16} />
          </button>
        </div>

        {/* Barra de Estado */}
        <div className="bg-slate-50 px-6 py-3 border-b border-slate-200 flex justify-between items-center text-xs font-semibold text-slate-600">
          <span>Estado de la Fase:</span>
          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${badgeClass}`}>
            {badgeText}
          </span>
        </div>

        {/* Contenido */}
        <div className="p-6 overflow-y-auto flex flex-col gap-5 flex-1 font-body">
          
          {/* FASE 0: CONSULTA */}
          {nodeIndex === 0 && (
            <div className="flex flex-col gap-5">
              {/* Ficha de Identificación */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex flex-col gap-3.5">
                <h4 className="font-outfit text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-2">
                  <User size={13} className="text-blue-500" /> Identificación del Paciente
                </h4>
                <div className="flex flex-col gap-3 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-slate-400 uppercase font-semibold">Nombre Mascota</label>
                      <input 
                        type="text" 
                        value={activePatient.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        className="bg-white border border-slate-200 focus:border-blue-500 p-2.5 rounded-lg text-slate-800 outline-none transition-all shadow-2xs font-semibold"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-slate-400 uppercase font-semibold">Especie</label>
                      <select 
                        value={activePatient.species}
                        onChange={(e) => handleFieldChange('species', e.target.value)}
                        className="bg-white border border-slate-200 focus:border-blue-500 p-2.5 rounded-lg text-slate-800 outline-none transition-all cursor-pointer shadow-2xs font-semibold"
                      >
                        <option value="Perro">Perro</option>
                        <option value="Gato">Gato</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-slate-400 uppercase font-semibold">Raza</label>
                      <input 
                        type="text" 
                        value={activePatient.breed}
                        onChange={(e) => handleFieldChange('breed', e.target.value)}
                        className="bg-white border border-slate-200 focus:border-blue-500 p-2.5 rounded-lg text-slate-800 outline-none transition-all shadow-2xs font-medium"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-slate-400 uppercase font-semibold">Edad</label>
                      <input 
                        type="text" 
                        value={activePatient.age}
                        onChange={(e) => handleFieldChange('age', e.target.value)}
                        className="bg-white border border-slate-200 focus:border-blue-500 p-2.5 rounded-lg text-slate-800 outline-none transition-all shadow-2xs font-medium"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-slate-400 uppercase font-semibold">Peso</label>
                      <input 
                        type="text" 
                        value={activePatient.weight}
                        onChange={(e) => handleFieldChange('weight', e.target.value)}
                        className="bg-white border border-slate-200 focus:border-blue-500 p-2.5 rounded-lg text-slate-800 outline-none transition-all shadow-2xs font-medium"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-slate-400 uppercase font-semibold">Propietario / Dueño</label>
                    <input 
                      type="text" 
                      value={activePatient.owner}
                      onChange={(e) => handleFieldChange('owner', e.target.value)}
                      className="bg-white border border-slate-200 focus:border-blue-500 p-2.5 rounded-lg text-slate-800 outline-none transition-all shadow-2xs font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* Registro de Consulta */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex flex-col gap-3.5">
                <h4 className="font-outfit text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-2">
                  <HeartPulse size={13} className="text-blue-500" /> Registro de Consulta
                </h4>
                <div className="flex flex-col gap-3 text-xs">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-slate-400 uppercase font-semibold">Motivo de Ingreso</label>
                    <input 
                      type="text" 
                      value={activePatient.reason}
                      onChange={(e) => handleFieldChange('reason', e.target.value)}
                      className="bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 p-2.5 rounded-lg text-slate-800 outline-none transition-all"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-slate-400 uppercase font-semibold">Sintomatología</label>
                    <textarea 
                      value={stepData?.details.sintomas || ''}
                      onChange={(e) => handleStepDetailChange('sintomas', e.target.value)}
                      className="bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 p-2.5 rounded-lg text-slate-800 h-16 resize-none outline-none transition-all"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-slate-400 uppercase font-semibold">Diagnóstico Presuntivo</label>
                    <textarea 
                      value={stepData?.details.diagnostico || ''}
                      onChange={(e) => handleStepDetailChange('diagnostico', e.target.value)}
                      className="bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 p-2.5 rounded-lg text-slate-800 h-16 resize-none outline-none transition-all"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-slate-400 uppercase font-semibold">Temperatura (°C)</label>
                      <input 
                        type="text" 
                        value={activePatient.vitals.temp}
                        onChange={(e) => handleVitalChange('temp', e.target.value)}
                        className="bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 p-2.5 rounded-lg text-slate-800 outline-none transition-all"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-slate-400 uppercase font-semibold">Frec. Cardíaca (lpm)</label>
                      <input 
                        type="text" 
                        value={activePatient.vitals.bpm}
                        onChange={(e) => handleVitalChange('bpm', e.target.value)}
                        className="bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 p-2.5 rounded-lg text-slate-800 outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex flex-col gap-3">
                <h4 className="font-outfit text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-2">
                  <ClipboardList size={13} className="text-blue-500" /> Cierre de Consulta y Derivación
                </h4>
                <p className="text-[11px] text-slate-500 leading-normal">
                  Define las derivaciones clínicas. Cada requerimiento activará dinámicamente un nodo del workflow saliendo directamente desde la consulta.
                </p>
                
                <div className="flex flex-col gap-2 mt-1">
                  {/* Requerimiento de Estudios Clínicos */}
                  <div className="flex flex-col bg-white border border-slate-200 rounded-xl p-3 gap-2">
                    <label className="flex items-center gap-3.5 cursor-pointer select-none">
                      <input 
                        type="checkbox"
                        checked={activePatient.requiresStudies}
                        onChange={(e) => handleDerivationChange('requiresStudies', e.target.checked)}
                        className="w-4.5 h-4.5 accent-blue-600 cursor-pointer"
                      />
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-800">Requerimiento de Estudios Clínicos</span>
                        <span className="text-[9.5px] text-slate-400">Activa análisis de laboratorio e imagenología.</span>
                      </div>
                    </label>

                    {/* Sub-lista de Selección de Estudios Específicos */}
                    {activePatient.requiresStudies && (
                      <div className="border-t border-slate-200 pt-2.5 mt-1 flex flex-col gap-2 pl-8">
                        <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Selecciona los estudios solicitados:</span>
                        <div className="grid grid-cols-1 gap-2">
                          {AVAILABLE_STUDIES.map((study) => {
                            const isSelected = isStudySelected(study.name);
                            return (
                              <label key={study.id} className="flex items-center gap-2.5 cursor-pointer select-none text-[11px] text-slate-600 hover:text-slate-900">
                                <input 
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={(e) => handleStudyToggle(study.name, e.target.checked)}
                                  className="w-4 h-4 accent-purple-600 cursor-pointer"
                                />
                                <span>{study.name}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <label className="flex items-center gap-3.5 p-3 bg-white border border-slate-200 rounded-xl cursor-pointer hover:border-slate-350 transition-all select-none">
                    <input 
                      type="checkbox"
                      checked={activePatient.requiresHospitalization}
                      onChange={(e) => handleDerivationChange('requiresHospitalization', e.target.checked)}
                      className="w-4.5 h-4.5 accent-blue-600 cursor-pointer"
                    />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-800">Derivar a Hospitalización</span>
                      <span className="text-[9.5px] text-slate-400">Activa el seguimiento de jaulas, fluidos y monitoreo.</span>
                    </div>
                  </label>
                  
                  <label className="flex items-center gap-3.5 p-3 bg-white border border-slate-200 rounded-xl cursor-pointer hover:border-slate-350 transition-all select-none">
                    <input 
                      type="checkbox"
                      checked={activePatient.requiresSurgery}
                      onChange={(e) => handleDerivationChange('requiresSurgery', e.target.checked)}
                      className="w-4.5 h-4.5 accent-blue-600 cursor-pointer"
                    />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-800">Derivar a Cirugía / Quirófano</span>
                      <span className="text-[9.5px] text-slate-400">Activa pre-operatorio, quirófano e implantes.</span>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* FASE 1: ESTUDIO DIAGNÓSTICO INDIVIDUAL (INTERACTIVO CON SUBIDA Y DERIVACIÓN) */}
          {isStudyView && activeStudy && (
            <div className="flex flex-col gap-5">
              {/* Resultados del Estudio */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex flex-col gap-3.5">
                <h4 className="font-outfit text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-2">
                  <Microscope size={13} className="text-blue-500" /> Carga de Resultados
                </h4>
                <div className="flex flex-col gap-3 text-xs">
                  <label className="text-[10px] text-slate-400 uppercase font-semibold">Informe Adjunto (PDF o Imagen)</label>
                  
                  {activeStudy.fileName ? (
                    <div className="flex items-center justify-between p-3.5 bg-white border border-slate-200 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600">
                          <FileText size={18} />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-slate-700 truncate max-w-[200px]">{activeStudy.fileName}</span>
                          <span className="text-[9px] text-emerald-600 font-bold uppercase tracking-wider">Archivo Cargado</span>
                        </div>
                      </div>
                      <button 
                        onClick={handleRemoveFile}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-200 hover:border-slate-350 bg-slate-50 hover:bg-slate-100 rounded-xl cursor-pointer transition-all text-center select-none">
                        <input 
                          type="file" 
                          onChange={handleLocalFileChange} 
                          className="hidden" 
                        />
                        <Upload size={24} className="text-slate-400 mb-2 animate-bounce" />
                        <span className="text-xs font-bold text-slate-600">Subir Documento o Imagen</span>
                        <span className="text-[10px] text-slate-400 mt-1">Haz clic para buscar o arrastra el archivo aquí</span>
                      </label>
                    </div>
                  )}
                  
                  <div className="flex flex-col gap-1 mt-2">
                    <label className="text-[9px] text-slate-400 uppercase font-semibold">Reporte / Interpretación del Estudio</label>
                    <textarea 
                      value={activeStudy.resultText}
                      onChange={(e) => handleStudyResultChange(e.target.value)}
                      placeholder="Escribe los resultados o sube la interpretación del estudio aquí..."
                      className="bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 p-2.5 rounded-lg text-slate-800 h-28 resize-none outline-none font-medium text-xs leading-relaxed placeholder:text-slate-400 transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Derivación Directa desde el Estudio */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex flex-col gap-3">
                <h4 className="font-outfit text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-2">
                  <ClipboardList size={13} className="text-blue-500" /> Derivación Médica
                </h4>
                <p className="text-[11px] text-slate-500 leading-normal">
                  Basándote en los hallazgos de este estudio, puedes derivar al paciente a nuevos procesos directamente.
                </p>
                
                <div className="flex flex-col gap-2 mt-2">
                  <label className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl cursor-pointer hover:border-slate-350 transition-all select-none">
                    <input 
                      type="checkbox"
                      checked={activePatient.requiresHospitalization}
                      onChange={(e) => handleDerivationChange('requiresHospitalization', e.target.checked)}
                      className="w-4.5 h-4.5 accent-amber-600 cursor-pointer"
                    />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-800">Derivar a Hospitalización</span>
                      <span className="text-[9.5px] text-slate-400">Mandar al área de hospitalización a causa de los resultados.</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl cursor-pointer hover:border-slate-350 transition-all select-none">
                    <input 
                      type="checkbox"
                      checked={activePatient.requiresSurgery}
                      onChange={(e) => handleDerivationChange('requiresSurgery', e.target.checked)}
                      className="w-4.5 h-4.5 accent-amber-600 cursor-pointer"
                    />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-800">Derivar a Quirófano (Cirugía)</span>
                      <span className="text-[9.5px] text-slate-400">Programar intervención quirúrgica urgente/correctiva.</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Botón de Guardar en el Estudio */}
              <div className="border-t border-slate-200 pt-4 mt-2">
                <button
                  onClick={handleSaveStudyResult}
                  disabled={!activeStudy.resultText.trim()}
                  className={`w-full py-3.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 shadow-md ${
                    activeStudy.resultText.trim()
                      ? 'bg-amber-500 hover:bg-amber-450 text-slate-900 shadow-amber-500/5'
                      : 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {activeStudy.status === 'completed' ? 'Actualizar y Guardar Resultados' : 'Registrar y Completar Estudio'}
                </button>
              </div>
            </div>
          )}

          {/* FASE 2: HOSPITALIZACIÓN */}
          {nodeIndex === 2 && stepData?.details && (
            <div className="flex flex-col gap-5">
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex flex-col gap-3.5">
                <h4 className="font-outfit text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-2">
                  <CheckSquare size={13} className="text-blue-500" /> Registro de Jaula y Fluidos
                </h4>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-slate-400 uppercase font-semibold">Jaula Asignada</label>
                    <input 
                      type="text" 
                      value={stepData.details.jaula || ''}
                      onChange={(e) => handleHospitalDetailsChange('jaula', e.target.value)}
                      className="bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 p-2 rounded-lg text-slate-800 outline-none transition-all"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-slate-400 uppercase font-semibold">Fluidoterapia (ml/h)</label>
                    <input 
                      type="text" 
                      value={stepData.details.fluidoterapia || ''}
                      onChange={(e) => handleHospitalDetailsChange('fluidoterapia', e.target.value)}
                      className="bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 p-2 rounded-lg text-slate-800 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex flex-col gap-3.5">
                <h4 className="font-outfit text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-2">
                  <CheckSquare size={13} className="text-blue-500" /> Tareas e Indicaciones
                </h4>
                {stepData.details.medicamentos && (
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] text-slate-450 uppercase font-bold tracking-wider mb-0.5">Control de Medicación y Ayuno:</span>
                    <ul className="flex flex-col gap-1.5">
                      {stepData.details.medicamentos.map((item, idx) => (
                        <li 
                          key={idx}
                          className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-xs transition-all duration-300 cursor-pointer ${
                            item.done 
                              ? 'bg-emerald-50 border-emerald-100 text-slate-400 line-through' 
                              : 'bg-white border-slate-200 text-slate-700 hover:border-slate-350'
                          }`}
                          onClick={() => handleCheckboxChange('hospitalizacion', idx)}
                        >
                          <input 
                            type="checkbox"
                            checked={!!item.done}
                            onChange={() => {}}
                            className="w-4.5 h-4.5 accent-emerald-500 cursor-pointer pointer-events-none"
                          />
                          <span className="font-medium">{item.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* FASE 3: CIRUGÍA */}
          {nodeIndex === 3 && stepData?.details && (
            <div className="flex flex-col gap-5">
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex flex-col gap-3.5">
                <h4 className="font-outfit text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-2">
                  <Syringe size={13} className="text-blue-500" /> Registro Quirúrgico
                </h4>
                <div className="flex flex-col gap-3 text-xs">
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-slate-400 uppercase font-semibold">Cirugía Proyectada</label>
                    <input 
                      type="text" 
                      value={stepData.details.cirugia || ''}
                      onChange={(e) => handleSurgeryDetailsChange('cirugia', e.target.value)}
                      className="bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 p-2 rounded-lg text-slate-800 outline-none transition-all"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-slate-400 uppercase font-semibold">Protocolo de Anestesia</label>
                    <input 
                      type="text" 
                      value={stepData.details.anestesia || ''}
                      onChange={(e) => handleSurgeryDetailsChange('anestesia', e.target.value)}
                      className="bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 p-2 rounded-lg text-slate-800 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex flex-col gap-3.5">
                <h4 className="font-outfit text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-2">
                  <Syringe size={13} className="text-blue-500" /> Protocolo Quirúrgico
                </h4>
                {stepData.details.procedimientos && (
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] text-slate-450 uppercase font-bold tracking-wider">Lista de Chequeo de Cirugía:</span>
                    <ul className="flex flex-col gap-1.5">
                      {stepData.details.procedimientos.map((item, idx) => (
                        <li 
                          key={idx}
                          className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-xs transition-all duration-300 cursor-pointer ${
                            item.checked 
                              ? 'bg-emerald-50 border-emerald-100 text-slate-400 line-through' 
                              : 'bg-white border-slate-200 text-slate-700 hover:border-slate-350'
                          }`}
                          onClick={() => handleCheckboxChange('cirugia', idx)}
                        >
                          <input 
                            type="checkbox"
                            checked={!!item.checked}
                            onChange={() => {}}
                            className="w-4.5 h-4.5 accent-emerald-500 cursor-pointer pointer-events-none"
                          />
                          <span className="font-medium">{item.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="flex flex-col gap-1 mt-3">
                  <label className="text-[9px] text-slate-400 uppercase font-semibold">Cuidado Post-Operatorio Inmediato</label>
                  <textarea 
                    value={stepData.details.postOp || ''}
                    onChange={(e) => handleSurgeryDetailsChange('postOp', e.target.value)}
                    className="bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 p-2 rounded-lg text-slate-800 h-16 resize-none outline-none text-xs transition-all"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Resumen Informativo General */}
          {!isStudyView && nodeIndex !== 0 && (
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex flex-col gap-2">
              <h4 className="font-outfit text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-2">
                <ClipboardList size={13} className="text-blue-500" /> Resumen de Evento
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed font-medium mt-1">
                {stepData?.summary || "Sin registro para esta fase clínica."}
              </p>
            </div>
          )}

          {/* Personal Veterinario */}
          {!isStudyView && stepData?.doctor && (
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex flex-col gap-3">
              <h4 className="font-outfit text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-2">
                <User size={13} className="text-blue-500" /> Responsable Clínico
              </h4>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                  {stepData.doctor.split(' ').pop()?.charAt(0) || 'D'}
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-slate-800">{stepData.doctor}</span>
                  <span className="text-[10px] text-slate-400 font-medium">{stepData.role || 'Médico Veterinario'}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium mt-1 font-body">
                <Calendar size={12} />
                <span>Registro: {stepData.date}</span>
              </div>
            </div>
          )}

          {/* BOTÓN DE AVANCE DE ETAPA CLÍNICA GENERAL */}
          {!isStudyView && nodeIndex === currentStep && currentStep < 4 && (
            <div className="border-t border-slate-200 pt-4 mt-2">
              {nodeIndex === 2 && activePatient.requiresSurgery ? (
                <div className="flex flex-col gap-2">
                  <button
                    onClick={handleAdvanceStep}
                    className="w-full py-3.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 shadow-md bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/10"
                  >
                    Finalizar Hosp. e Iniciar Cirugía
                  </button>
                  <button
                    onClick={() => {
                      onStepChange(4);
                      onClose();
                    }}
                    className="w-full py-3.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 shadow-md bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-500/10"
                  >
                    Dar de Alta Directa al Paciente
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleAdvanceStep}
                  className={`w-full py-3.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 shadow-md ${
                    nodeIndex === 0
                      ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/10'
                      : nodeIndex === 1
                      ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-500/10'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-500/10'
                  }`}
                >
                  {getAdvanceButtonText()}
                </button>
              )}
            </div>
          )}

          {/* Nota descriptiva */}
          <div className="mt-auto pt-4 flex items-start gap-2.5 text-[11px] text-slate-400">
            <Info size={14} className="mt-0.5 text-slate-500 shrink-0" />
            <p>Puedes editar los campos de texto e interactuar con los checklists. Las modificaciones se reflejarán instantáneamente en toda la aplicación.</p>
          </div>

        </div>
      </aside>
    </>
  );
}
