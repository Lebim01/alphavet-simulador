import { Activity, ClipboardList } from 'lucide-react';

interface SidebarProps {
  activeTab: 'simulator' | 'cases_list';
  setActiveTab: (tab: 'simulator' | 'cases_list') => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  return (
    <aside className="hidden md:flex w-64 bg-white border-r border-slate-200/80 flex flex-col p-6 gap-6 shadow-sm h-screen shrink-0">
      {/* Brand Logotipo */}
      <div className="flex items-center gap-3 mb-4 select-none">
        <div className="bg-blue-500/10 p-2.5 rounded-xl border border-blue-500/20 text-blue-600">
          <Activity size={24} />
        </div>
        <div className="flex flex-col">
          <h1 className="font-outfit text-xl font-extrabold text-slate-900 tracking-tight leading-none">AlphaVet</h1>
          <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Flow Manager</span>
        </div>
      </div>

      {/* Menú de Navegación */}
      <nav className="flex flex-col gap-2">
        <button
          onClick={() => setActiveTab('simulator')}
          className={`flex items-center gap-3 px-4 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 outline-none select-none border ${
            activeTab === 'simulator'
              ? 'bg-blue-50 text-blue-650 border-blue-100/60 shadow-xs'
              : 'text-slate-500 border-transparent hover:text-slate-800 hover:bg-slate-50'
          }`}
        >
          <Activity size={16} />
          Simulador Flujo
        </button>

        <button
          onClick={() => setActiveTab('cases_list')}
          className={`flex items-center gap-3 px-4 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 outline-none select-none border ${
            activeTab === 'cases_list'
              ? 'bg-blue-50 text-blue-650 border-blue-100/60 shadow-xs'
              : 'text-slate-500 border-transparent hover:text-slate-800 hover:bg-slate-50'
          }`}
        >
          <ClipboardList size={16} />
          Listado de Casos
        </button>
      </nav>
    </aside>
  );
}
