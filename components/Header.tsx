
import React, { useState } from 'react';
import NotificationModal from './NotificationModal';
import { AppNotification } from '../types';
import LogoComponent from './LogoComponent';
import { auth } from '../services/firebase';
import { signOut } from 'firebase/auth';

interface HeaderProps {
  activeTab: string;
  setIsSidebarOpen: (open: (prev: boolean) => boolean) => void;
  notifications: AppNotification[];
  notificationsEnabled: boolean;
  setNotificationsEnabled: (enabled: boolean) => void;
  setActiveTab: (tab: string) => void;
  onDismissNotification: (id: string) => void;
  onSave?: () => void;
  isSyncing?: boolean;
  isOnline?: boolean;
  userEmail?: string;
}

const Header: React.FC<HeaderProps> = ({ 
  activeTab, 
  setIsSidebarOpen, 
  notifications,
  notificationsEnabled,
  setNotificationsEnabled,
  setActiveTab,
  onDismissNotification,
  onSave,
  isSyncing = false,
  isOnline = false,
  userEmail = 'Usuário'
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const formatTitle = (tab: string) => {
    return tab.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const handleActionNotification = (item: AppNotification) => {
    if (item.targetTab) {
      setActiveTab(item.targetTab);
      setShowNotifications(false);
    }
  };

  const toggleProfileMenu = () => setShowProfileMenu(!showProfileMenu);

  const handleLogout = async () => {
    // Usando uma confirmação simples mas garantindo que o estado de carregamento seja mostrado
    if (window.confirm('Deseja realmente sair do sistema?')) {
      try {
        setIsLoggingOut(true);
        // Fecha o menu antes de deslogar
        setShowProfileMenu(false);
        
        await signOut(auth);
        
        // Opcional: Limpar caches específicos do navegador se necessário
        // localStorage.clear(); // Cuidado: isso apaga as configurações de logo e dados offline
        
      } catch (error) {
        console.error("Erro ao sair:", error);
        alert("Erro ao encerrar sessão. Tente novamente.");
      } finally {
        setIsLoggingOut(false);
      }
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-30 shadow-sm/50">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => setIsSidebarOpen(prev => !prev)}
          className="p-2 hover:bg-slate-100 rounded-xl text-slate-600 lg:hidden transition-colors"
        >
          <i className="fas fa-bars text-lg"></i>
        </button>
        <div>
          <h2 className="text-sm font-black text-slate-800 uppercase tracking-tight">{formatTitle(activeTab)}</h2>
        </div>
      </div>

      <div className="flex items-center gap-2">
        
        {/* Botão Salvar (Disquete) */}
        <button 
          onClick={onSave}
          disabled={isSyncing}
          className={`relative w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
            isSyncing ? 'bg-amber-50 text-amber-600' : 'text-[#162a64] hover:bg-slate-50'
          }`}
          title={isOnline ? "Sincronizar com a Nuvem" : "Salvando apenas Localmente"}
        >
          {isSyncing ? (
            <i className="fas fa-spinner fa-spin text-sm"></i>
          ) : (
            <div className="relative">
              <i className="fas fa-floppy-disk text-sm"></i>
              <span className={`absolute -top-1 -right-1 w-1.5 h-1.5 rounded-full border border-white transition-colors duration-500 ${
                isOnline ? 'bg-emerald-500 shadow-[0_0_5px_#10b981]' : 'bg-slate-300'
              } ${isSyncing ? 'animate-ping' : ''}`}></span>
            </div>
          )}
        </button>

        {/* Notificações */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className={`relative w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
              showNotifications ? 'bg-blue-50 text-[#162a64]' : 'text-[#162a64] hover:bg-slate-50'
            }`}
          >
            <i className="fas fa-bell text-sm"></i>
            {notificationsEnabled && notifications.length > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border border-white animate-pulse"></span>
            )}
          </button>
          
          {notificationsEnabled && (
            <NotificationModal 
              isOpen={showNotifications} 
              onClose={() => setShowNotifications(false)}
              onDismiss={onDismissNotification}
              onAction={handleActionNotification}
              notifications={notifications}
            />
          )}
        </div>
        
        <div className="h-8 w-px bg-slate-100 mx-1"></div>

        {/* Perfil */}
        <div className="relative">
          <button 
            onClick={toggleProfileMenu}
            disabled={isLoggingOut}
            className="flex items-center gap-3 hover:bg-slate-50 p-1 rounded-2xl transition-all border border-transparent hover:border-slate-100"
          >
            <div className="w-8 h-8 rounded-lg bg-[#162a64] flex items-center justify-center shadow-md overflow-hidden shrink-0 border border-white/10">
               {isLoggingOut ? <i className="fas fa-spinner fa-spin text-white text-xs"></i> : <LogoComponent type="orbit" size="sm" />}
            </div>
            <div className="text-right hidden sm:block">
              <p className="text-[10px] font-black text-slate-800 uppercase italic leading-none truncate max-w-[100px]">
                {userEmail.split('@')[0]}
              </p>
              <p className="text-[8px] font-bold text-slate-400 tracking-wide mt-0.5 uppercase">Celcir Log</p>
            </div>
            <i className={`fas fa-chevron-down text-[8px] text-slate-300 transition-transform duration-300 ${showProfileMenu ? 'rotate-180' : ''}`}></i>
          </button>

          {/* Menu Dropdown do Perfil */}
          {showProfileMenu && (
            <>
              <div className="fixed inset-0 z-[140]" onClick={() => setShowProfileMenu(false)} />
              <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-slate-100 overflow-hidden z-[150] animate-in fade-in zoom-in-95 duration-150 origin-top-right">
                <div className="p-4 border-b border-slate-50 bg-slate-50/50">
                  <p className="text-[10px] font-black text-slate-800 uppercase leading-none">Minha Conta</p>
                  <p className="text-[9px] text-slate-400 truncate mt-1">{userEmail}</p>
                </div>
                <div className="p-2 space-y-1">
                  <label className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors group">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${notificationsEnabled ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'}`}>
                        <i className="fas fa-bell text-xs"></i>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-700 uppercase">Notificações</p>
                      </div>
                    </div>
                    <div className={`w-8 h-4 rounded-full p-0.5 transition-colors duration-300 ${notificationsEnabled ? 'bg-blue-600' : 'bg-slate-200'}`}>
                      <div className={`w-3 h-3 bg-white rounded-full shadow-sm transform transition-transform duration-300 ${notificationsEnabled ? 'translate-x-4' : 'translate-x-0'}`}></div>
                    </div>
                    <input 
                      type="checkbox" 
                      className="hidden" 
                      checked={notificationsEnabled} 
                      onChange={(e) => setNotificationsEnabled(e.target.checked)} 
                    />
                  </label>

                  <button 
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-rose-50 text-slate-600 hover:text-rose-600 transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-rose-100 flex items-center justify-center transition-colors">
                      <i className={`fas ${isLoggingOut ? 'fa-spinner fa-spin' : 'fa-sign-out-alt'} text-xs`}></i>
                    </div>
                    <span className="text-[10px] font-black uppercase">{isLoggingOut ? 'Saindo...' : 'Sair do Sistema'}</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
