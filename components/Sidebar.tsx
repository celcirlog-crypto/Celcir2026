
import React, { useState, useEffect } from 'react';
import LogoComponent from './LogoComponent';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  isCollapsed?: boolean;
  setIsCollapsed?: (collapsed: boolean) => void;
  isOnline?: boolean;
  isSyncing?: boolean; 
  version?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  setActiveTab, 
  isOpen, 
  setIsOpen, 
  isCollapsed = false,
  setIsCollapsed,
  isOnline = true, 
  isSyncing = false,
  version = '4.4.0'
}) => {
  const [openSubmenus, setOpenSubmenus] = useState<Record<string, boolean>>({
    fretes: false,
    conjuntos: false,
    cursos: false
  });

  const [stableOnline, setStableOnline] = useState(isOnline);

  useEffect(() => {
    if (isOnline) {
      setStableOnline(true);
    } else {
      const timer = setTimeout(() => setStableOnline(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isOnline]);

  useEffect(() => {
    if (!isCollapsed) {
      if (activeTab.startsWith('fretes-')) setOpenSubmenus(prev => ({ ...prev, fretes: true }));
      if (activeTab.startsWith('cursos-')) setOpenSubmenus(prev => ({ ...prev, cursos: true }));
      if (['cavalos', 'carretas', 'aparelhos'].includes(activeTab)) setOpenSubmenus(prev => ({ ...prev, conjuntos: true }));
    }
  }, [activeTab, isCollapsed]);

  const menuItems = [
    { id: 'dashboard', icon: 'fa-grip', label: 'Dashboard', color: 'text-sky-400', activeHex: '#38bdf8' },
    { 
      id: 'fretes', icon: 'fa-box', label: 'Fretes', color: 'text-emerald-400', activeHex: '#34d399',
      hasSubmenu: true,
      subItems: [{ id: 'fretes-sider', label: 'Sider' }, { id: 'fretes-camara', label: 'Câmara Fria' }]
    },
    { id: 'acertos', icon: 'fa-dollar-sign', label: 'Acertos', color: 'text-amber-400', activeHex: '#fbbf24' },
    { id: 'despesas', icon: 'fa-file-invoice-dollar', label: 'Despesas', color: 'text-rose-400', activeHex: '#fb7185' },
    { id: 'manutencoes', icon: 'fa-wrench', label: 'Manutenções', color: 'text-orange-400', activeHex: '#fb923c' },
    { id: 'abastecimentos', icon: 'fa-gas-pump', label: 'Abastecimentos', color: 'text-cyan-400', activeHex: '#22d3ee' },
    { id: 'pedagio', icon: 'fa-road', label: 'Pedágio', color: 'text-yellow-400', activeHex: '#facc15' },
    { id: 'multas', icon: 'fa-triangle-exclamation', label: 'Multas', color: 'text-[#0099ff]', activeHex: '#0099ff' },
    { 
      id: 'cursos', icon: 'fa-graduation-cap', label: 'Cursos/Exames', color: 'text-purple-400', activeHex: '#c084fc',
      hasSubmenu: true,
      subItems: [{ id: 'cursos-aso', label: 'Aso' }, { id: 'cursos-toxicologico', label: 'Toxicológico' }, { id: 'cursos-direcao', label: 'Direção' }]
    },
    { id: 'pontuacao', icon: 'fa-star', label: 'Pontuação', color: 'text-indigo-400', activeHex: '#818cf8' },
    { id: 'documentos-entregues', icon: 'fa-file-lines', label: 'Docs Entregues', color: 'text-teal-400', activeHex: '#2dd4bf' },
    { id: 'validade-documentos', icon: 'fa-file-circle-check', label: 'Validade Documentos', color: 'text-lime-400', activeHex: '#a3e635' },
    { id: 'logins', icon: 'fa-key', label: 'Logins/Senhas', color: 'text-violet-400', activeHex: '#a78bfa' },
    { id: 'motoristas', icon: 'fa-users-gear', label: 'Motoristas', color: 'text-[#0099ff]', activeHex: '#0099ff' },
    { 
      id: 'conjuntos', icon: 'fa-truck-moving', label: 'Frota', color: 'text-slate-400', activeHex: '#94a3b8',
      hasSubmenu: true,
      subItems: [{ id: 'cavalos', label: 'Cavalos' }, { id: 'carretas', label: 'Carretas' }, { id: 'aparelhos', label: 'Aparelhos' }]
    }
  ];

  const handleTabClick = (id: string, hasSubmenu?: boolean) => {
    if (isCollapsed && hasSubmenu) {
      setIsCollapsed?.(false);
      setOpenSubmenus(prev => ({ ...prev, [id]: true }));
      return;
    }
    if (hasSubmenu) setOpenSubmenus(prev => ({ ...prev, [id]: !prev[id] }));
    else { setActiveTab(id); if (window.innerWidth < 1024) setIsOpen(false); }
  };

  const isTabActive = (item: any) => {
    if (activeTab === item.id) return true;
    if (item.hasSubmenu && item.subItems?.some((s: any) => s.id === activeTab)) return true;
    return false;
  };

  const getStatusText = () => {
    if (isSyncing) return 'Sincronizando...';
    if (stableOnline) return 'Online';
    return 'Offline';
  };

  const getStatusColor = () => {
    if (isSyncing) return 'bg-amber-400 animate-pulse shadow-[0_0_8px_#fbbf24]';
    if (stableOnline) return 'bg-[#39FF14] shadow-[0_0_8px_#39FF14]';
    return 'bg-slate-500 opacity-50';
  };

  return (
    <>
      <style>{`
        .sidebar-nav-container { direction: rtl; }
        .sidebar-nav-content { direction: ltr; }
        .sidebar-nav-container::-webkit-scrollbar { width: 4px; }
        .sidebar-nav-container::-webkit-scrollbar-thumb { background: rgba(59, 130, 246, 0.4); border-radius: 10px; }
        .sidebar-nav-container::-webkit-scrollbar-track { background: transparent; }
      `}</style>
      
      <div className={`fixed inset-0 bg-black/60 z-[45] lg:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsOpen(false)} />
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 transition-all duration-300 ease-in-out bg-[#162a64] text-white ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} ${isCollapsed ? 'w-20' : 'w-60'} flex flex-col h-full border-r border-sky-200/20`}>
        <div className="flex flex-col items-center justify-center px-4 py-6 border-b border-white/5 bg-black/10 relative text-center shrink-0">
          <button onClick={() => setIsOpen(false)} className="absolute top-3 right-3 text-white/40 hover:text-white lg:hidden transition-colors p-2">
            <i className="fas fa-times text-lg"></i>
          </button>
          
          <button onClick={() => setIsCollapsed?.(!isCollapsed)} className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-blue-600 text-white rounded-full hidden lg:flex items-center justify-center text-[10px] shadow-xl border border-white/10 z-[60] hover:bg-blue-500 transition-colors">
            <i className={`fas fa-chevron-${isCollapsed ? 'right' : 'left'}`}></i>
          </button>
          
          <div className={`${isCollapsed ? 'mb-2' : 'mb-3'} transition-all duration-300`}>
             <LogoComponent type="orbit" size={isCollapsed ? 'sm' : 'md'} />
          </div>
          {!isCollapsed && <h1 className="font-montserrat font-black italic text-2xl tracking-tight text-white leading-none uppercase">CELCIR&nbsp;<span className="text-cyan-400">LOG</span></h1>}
        </div>

        <nav className="flex-1 py-4 overflow-y-auto sidebar-nav-container">
          <div className="sidebar-nav-content space-y-0.5">
            {menuItems.map((item) => {
              const active = isTabActive(item);
              return (
                <div key={item.id} className="relative group">
                  <button 
                    onClick={() => handleTabClick(item.id, item.hasSubmenu)} 
                    className={`group relative w-full flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} px-4 py-1.5 transition-all duration-300 text-[13px] 
                      ${active ? 'bg-slate-100 text-[#162a64] font-black rounded-l-3xl shadow-lg -right-[1px]' : 'text-white/80 hover:text-white hover:bg-white/5'}`}
                  >
                    <div className="flex items-center gap-3 relative z-10">
                      <i className={`fas ${item.icon} w-5 text-center transition-all duration-300 ${active ? 'scale-110' : item.color} ${isCollapsed ? 'scale-125' : ''}`} style={active || item.id === 'multas' || item.id === 'motoristas' ? { color: item.activeHex } : {}}></i>
                      {!isCollapsed && <span className="tracking-tight font-medium">{item.label}</span>}
                    </div>
                    {!isCollapsed && item.hasSubmenu && <i className={`fas fa-chevron-down text-[8px] transition-transform duration-300 relative z-10 ${openSubmenus[item.id] ? '' : '-rotate-90'}`}></i>}
                  </button>
                  
                  {!isCollapsed && item.hasSubmenu && openSubmenus[item.id] && (
                    <div className="mt-1 mb-2 ml-10 border-l-2 border-white/10 pl-2 space-y-0.5">
                      {item.subItems?.map(sub => (
                        <button key={sub.id} onClick={() => handleTabClick(sub.id)} className={`w-full text-left px-3 py-1 rounded-lg text-[11px] transition-all ${activeTab === sub.id ? 'bg-blue-600 text-white font-black shadow-md' : 'text-white/50 hover:text-white hover:bg-white/5'}`}>{sub.label}</button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

        <div className="mt-auto py-4 px-3 bg-black/30 border-t border-white/5 text-center shrink-0">
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-1.5">
              <div className={`w-1.5 h-1.5 rounded-full transition-all duration-700 ${getStatusColor()}`}></div>
              {!isCollapsed && <span className="text-[9px] font-black text-white/70 uppercase tracking-widest">{getStatusText()}</span>}
            </div>
            {!isCollapsed && <p className="text-[8px] font-black text-white leading-none mt-0.5 uppercase opacity-30">Versão {version}</p>}
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
