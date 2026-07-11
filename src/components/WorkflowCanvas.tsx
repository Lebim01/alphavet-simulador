import React, { useMemo, useEffect } from 'react';
import { 
  ReactFlow, 
  Background, 
  Controls, 
  useNodesState, 
  useEdgesState,
  Handle,
  Position,
  BackgroundVariant
} from '@xyflow/react';
import type { Node, Edge, NodeProps } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Stethoscope, BedDouble, ShieldAlert, Microscope } from 'lucide-react';
import type { Patient } from '../data/patients';

// ---------------------------------------------------------
// COMPONENTE PARA NODO PERSONALIZADO (MODO CLARO)
// ---------------------------------------------------------

interface VetNodeData extends Record<string, unknown> {
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  status: 'completed' | 'active' | 'pending' | 'pending_manual';
  onClick: () => void;
}

const VetNodeComponent = ({ data }: NodeProps<Node<VetNodeData>>) => {
  const Icon = data.icon;
  const status = data.status;

  let nodeCircleClasses = '';
  let badgeClasses = '';
  let badgeText = '';

  if (status === 'completed') {
    nodeCircleClasses = 'bg-emerald-50/90 border-emerald-500 text-emerald-600 shadow-md shadow-emerald-500/5 hover:shadow-emerald-500/15';
    badgeClasses = 'bg-emerald-100 text-emerald-700 border border-emerald-200/60';
    badgeText = 'Completado';
  } else if (status === 'active') {
    nodeCircleClasses = 'bg-blue-50/95 border-blue-500 text-blue-600 shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20';
    badgeClasses = 'bg-blue-100 text-blue-700 border border-blue-200/60';
    badgeText = 'En Curso';
  } else if (status === 'pending_manual') {
    nodeCircleClasses = 'bg-amber-50/90 border-amber-500 text-amber-600 shadow-md shadow-amber-500/5 hover:shadow-amber-500/15';
    badgeClasses = 'bg-amber-100 text-amber-700 border border-amber-200/60';
    badgeText = 'Resultados';
  } else {
    nodeCircleClasses = 'bg-slate-50 border-slate-200 text-slate-400 border-dashed hover:border-slate-350 hover:text-slate-650';
    badgeClasses = 'bg-slate-100 text-slate-555 border border-slate-200';
    badgeText = 'Pendiente';
  }

  return (
    <div 
      onClick={data.onClick}
      className="flex flex-col items-center select-none cursor-pointer transition-all duration-300 hover:-translate-y-1"
    >
      <Handle 
        type="target" 
        position={Position.Left} 
        style={{ background: 'transparent', border: 'none', width: 0, height: 0 }} 
      />
      
      <div className="relative">
        {status === 'active' && (
          <div className="absolute -inset-1.5 border-2 border-blue-500 rounded-full animate-circle-pulse pointer-events-none"></div>
        )}
        {status === 'pending_manual' && (
          <div className="absolute -inset-1 border border-amber-500/30 rounded-full animate-pulse pointer-events-none"></div>
        )}
        <div className={`w-[72px] h-[72px] rounded-full border-[3px] flex items-center justify-center text-2xl transition-all duration-300 ${nodeCircleClasses}`}>
          <Icon size={26} />
        </div>
      </div>

      <div className="mt-3 flex flex-col items-center gap-1 text-center font-outfit">
        <span className="text-xs font-bold text-slate-700 tracking-tight leading-none whitespace-nowrap">{data.label}</span>
        <span className={`text-[8.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full leading-none mt-1 ${badgeClasses}`}>
          {badgeText}
        </span>
      </div>

      <Handle 
        type="source" 
        position={Position.Right} 
        style={{ background: 'transparent', border: 'none', width: 0, height: 0 }} 
      />
    </div>
  );
};

const nodeTypes = {
  vetNode: VetNodeComponent,
};

// ---------------------------------------------------------
// CANVAS PRINCIPAL DEL DIAGRAMA
// ---------------------------------------------------------

interface WorkflowCanvasProps {
  activePatient: Patient;
  onNodeClick: (index: number, studyId?: string) => void;
}

export default function WorkflowCanvas({ activePatient, onNodeClick }: WorkflowCanvasProps) {
  const currentStep = activePatient.currentStep;

  // Determinar estado de los nodos estándar por índice
  const getNodeStatus = (index: number): 'completed' | 'active' | 'pending' => {
    if (currentStep === 4) return 'completed'; // Alta médica
    if (index < currentStep) return 'completed';
    if (index === currentStep) return 'active';
    return 'pending';
  };

  // 1. Mapear coordenadas y columnas de los nodos
  const initialNodes = useMemo<Node<VetNodeData>[]>(() => {
    const nodesList: Node<VetNodeData>[] = [];
    
    // Separar nodos derivados por columna
    const col2List: any[] = [];
    const col3List: any[] = [];

    // Cada estudio solicitado en Consulta va siempre en la Columna 2
    activePatient.selectedStudies.forEach((study) => {
      col2List.push({
        id: `study-${study.id}`,
        label: study.name,
        icon: Microscope,
        status: study.status === 'completed' ? 'completed' : 'pending_manual',
        onClick: () => onNodeClick(1, study.id),
      });
    });

    // Hospitalización
    if (activePatient.requiresHospitalization) {
      const isCol2 = !activePatient.hospitalizationOrigin || activePatient.hospitalizationOrigin === 'node-0';
      const nodeObj = {
        id: 'node-2',
        label: '3. Hospitalización',
        icon: BedDouble,
        status: getNodeStatus(2),
        onClick: () => onNodeClick(2),
      };
      if (isCol2) {
        col2List.push(nodeObj);
      } else {
        col3List.push(nodeObj);
      }
    }

    // Cirugía
    if (activePatient.requiresSurgery) {
      const isCol2 = !activePatient.surgeryOrigin || activePatient.surgeryOrigin === 'node-0';
      const nodeObj = {
        id: 'node-3',
        label: '4. Cirugía',
        icon: ShieldAlert,
        status: getNodeStatus(3),
        onClick: () => onNodeClick(3),
      };
      if (isCol2) {
        col2List.push(nodeObj);
      } else {
        col3List.push(nodeObj);
      }
    }

    const hasDerivations = col2List.length > 0 || col3List.length > 0;

    // Nodo 0: Consulta (Columna 1)
    nodesList.push({
      id: 'node-0',
      type: 'vetNode',
      position: { x: hasDerivations ? 100 : 350, y: 120 },
      data: {
        label: '1. Consulta',
        icon: Stethoscope,
        status: getNodeStatus(0),
        onClick: () => onNodeClick(0),
      },
    });

    const spacing = 200;

    // Posicionar Columna 2 (x: 480)
    const N2 = col2List.length;
    col2List.forEach((child, idx) => {
      const offset = (idx - (N2 - 1) / 2) * spacing;
      nodesList.push({
        id: child.id,
        type: 'vetNode',
        position: { x: 480, y: 120 + offset },
        data: {
          label: child.label,
          icon: child.icon,
          status: child.status,
          onClick: child.onClick,
        },
      });
    });

    // Posicionar Columna 3 (x: 820)
    const N3 = col3List.length;
    col3List.forEach((child, idx) => {
      const offset = (idx - (N3 - 1) / 2) * spacing;
      nodesList.push({
        id: child.id,
        type: 'vetNode',
        position: { x: 820, y: 120 + offset },
        data: {
          label: child.label,
          icon: child.icon,
          status: child.status,
          onClick: child.onClick,
        },
      });
    });

    return nodesList;
  }, [activePatient.selectedStudies, activePatient.requiresHospitalization, activePatient.hospitalizationOrigin, activePatient.requiresSurgery, activePatient.surgeryOrigin, currentStep, onNodeClick]);

  // 2. Crear las conexiones de flujo con sus respectivos orígenes
  const initialEdges = useMemo<Edge[]>(() => {
    const edgesList: Edge[] = [];

    const getEdgeParams = (targetStatus: string) => {
      const isCompleted = targetStatus === 'completed';
      const isPendingManual = targetStatus === 'pending_manual';
      
      let stroke = '#cbd5e1'; // Light mode pending grey
      let strokeWidth = 3;
      let strokeDasharray: string | undefined = '5,5';
      let animated = false;

      if (isCompleted) {
        stroke = '#10b981'; // Emerald
        strokeWidth = 3.5;
        strokeDasharray = undefined;
        animated = true;
      } else if (isPendingManual) {
        stroke = '#f59e0b'; // Amber
        strokeWidth = 4;
        strokeDasharray = '6,6';
        animated = true;
      } else if (targetStatus === 'active') {
        stroke = '#3b82f6'; // Blue
        strokeWidth = 4.5;
        strokeDasharray = '8,8';
        animated = true;
      }

      return { stroke, strokeWidth, strokeDasharray, animated };
    };

    // Conectar estudios a Consulta (node-0)
    activePatient.selectedStudies.forEach((study) => {
      const targetStatus = study.status === 'completed' ? 'completed' : 'pending_manual';
      const { stroke, strokeWidth, strokeDasharray, animated } = getEdgeParams(targetStatus);
      edgesList.push({
        id: `edge-node-0-study-${study.id}`,
        source: 'node-0',
        target: `study-${study.id}`,
        animated,
        style: { stroke, strokeWidth, strokeDasharray },
        type: 'default',
      });
    });

    // Conectar Hospitalización a su origen correspondiente
    if (activePatient.requiresHospitalization) {
      const origin = activePatient.hospitalizationOrigin || 'node-0';
      const status = getNodeStatus(2);
      const { stroke, strokeWidth, strokeDasharray, animated } = getEdgeParams(status);
      edgesList.push({
        id: `edge-${origin}-node-2`,
        source: origin,
        target: 'node-2',
        animated,
        style: { stroke, strokeWidth, strokeDasharray },
        type: 'default',
      });
    }

    // Conectar Cirugía a su origen correspondiente
    if (activePatient.requiresSurgery) {
      const origin = activePatient.surgeryOrigin || 'node-0';
      const status = getNodeStatus(3);
      const { stroke, strokeWidth, strokeDasharray, animated } = getEdgeParams(status);
      edgesList.push({
        id: `edge-${origin}-node-3`,
        source: origin,
        target: 'node-3',
        animated,
        style: { stroke, strokeWidth, strokeDasharray },
        type: 'default',
      });
    }

    return edgesList;
  }, [activePatient.selectedStudies, activePatient.requiresHospitalization, activePatient.hospitalizationOrigin, activePatient.requiresSurgery, activePatient.surgeryOrigin, currentStep]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Sincronización reactiva
  useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-4 min-h-[380px] h-full relative shadow-sm overflow-hidden flex flex-col justify-between select-none">
      
      {/* Contenedor React Flow */}
      <div className="flex-1 w-full h-[320px] relative z-20">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.3 }}
          minZoom={0.3}
          maxZoom={1.5}
          zoomOnScroll={true}
          panOnDrag={true}
          preventScrolling={false}
          nodesConnectable={false}
          nodesDraggable={true}
          className="h-full w-full"
        >
          <Background 
            variant={BackgroundVariant.Dots} 
            color="rgba(203, 213, 225, 0.6)" 
            gap={20} 
            size={1.5} 
          />
          
          <Controls 
            showInteractive={false}
            className="!bg-white !border-slate-200 !text-slate-700 !rounded-lg [&>button]:!border-slate-200 [&>button]:!text-slate-650 hover:[&>button]:!bg-slate-50 [&>button]:!fill-slate-600"
          />
        </ReactFlow>
      </div>

      {/* Leyenda de los estados */}
      <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 border-t border-slate-200/80 pt-4 bg-slate-50/50 z-30 px-4 text-center">
        <span className="text-xs text-slate-500 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block shadow-xs"></span> Completado
        </span>
        <span className="text-xs text-slate-500 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block animate-pulse shadow-xs"></span> En Curso
        </span>
        <span className="text-xs text-slate-500 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block shadow-xs"></span> Pendiente Resultados (Manual)
        </span>
        <span className="text-xs text-slate-500 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full border border-dashed border-slate-400 inline-block"></span> Pendiente
        </span>
      </div>
    </div>
  );
}
