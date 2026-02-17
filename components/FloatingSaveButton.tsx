
import React, { useState, useEffect } from 'react';

interface FloatingSaveButtonProps {
  onSave: () => Promise<boolean>;
  isSyncing?: boolean;
  isOnline?: boolean;
}

const FloatingSaveButton: React.FC<FloatingSaveButtonProps> = ({ onSave, isSyncing = false, isOnline = false }) => {
  const [showToast, setShowToast] = useState(false);
  const [toastType, setToastType] = useState<'success' | 'warning'>('success');
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);

  useEffect(() => {
    // Se terminou de sincronizar e deu certo, atualiza o tempo
    if (!isSyncing && isOnline) {
      setLastSyncTime(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
    }
  }, [isSyncing, isOnline]);

  const handleClick = async () => {
    if (isSyncing) return;
    
    const success = await onSave();
    
    if (success) {
      setToastType('success');
      setLastSyncTime(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
    } else {
      // Se falhou ou está em modo local, mostra aviso
      setToastType('warning');
    }
    
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <>
      {/* Toast Notification */}
      <div className={`fixed top-10 left-1/2 -translate-x-1/2 z-[1000] transition-all duration-500 transform ${showToast ? 'translate-y-0 opacity-100' : '-translate-y-10 opacity-0 pointer-events-none'}`}>
        <div className={`${toastType === 'success' ? 'bg-[#0f172a]' : 'bg-amber-600'} text-white px-6 py-4 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] flex items-center gap-4 border border-white/10 backdrop-blur-2xl`}>
          <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg ${toastType === 'success' ? 'bg-emerald-500' : 'bg-white/20'}`}>
            <i className={`fas ${toastType === 'success' ? 'fa-check' : 'fa-exclamation-triangle'} text-white text-lg`}></i>
          </div>
          <div>
            <p className="font-black text-xs uppercase tracking-widest text-white">
              {toastType === 'success' ? 'Sincronizado!' : 'Atenção'}
            </p>
            <p className="text-[10px] text-white/80 font-bold">
              {toastType === 'success' ? 'Dados enviados para a nuvem.' : 'Offline: Salvo apenas neste navegador.'}
            </p>
          </div>
        </div>
      </div>

      {/* Floating Action Button */}
      <button
        onClick={handleClick}
        disabled={isSyncing}
        className={`fixed bottom-8 right-8 z-[900] group flex items-center gap-3 active:scale-90 transition-all duration-300`}
        title={isOnline ? "Conectado" : "Offline"}
      >
        <div className="flex flex-col items-end opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-4 group-hover:translate-x-0">
          <span className={`${isOnline ? 'bg-slate-900' : 'bg-amber-700'} text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl shadow-xl border border-white/10`}>
            {isSyncing ? 'Sincronizando...' : isOnline ? 'Online' : 'Offline'}
          </span>
          {lastSyncTime && !isSyncing && isOnline && (
            <span className="text-[8px] font-bold text-slate-500 mt-1 uppercase">Último sync: {lastSyncTime}</span>
          )}
        </div>
        
        <div className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-[0_15px_35px_rgba(37,99,235,0.2)] border border-white/20 relative overflow-hidden transition-all ${
          isSyncing ? 'bg-amber-500' : isOnline ? 'bg-gradient-to-br from-blue-600/80 to-indigo-800/80 hover:from-blue-600 hover:to-indigo-800' : 'bg-slate-500 hover:bg-slate-600'
        }`}>
          {isSyncing ? (
            <i className="fas fa-spinner fa-spin text-lg"></i>
          ) : (
            <i className="fas fa-floppy-disk text-lg drop-shadow-lg opacity-80 group-hover:opacity-100"></i>
          )}
          
          {/* Indicador de Status Real-time */}
          {!isSyncing && isOnline && (
            <div className="absolute top-2 right-2 w-2 h-2 bg-emerald-400 rounded-full border border-white/30 animate-pulse"></div>
          )}
        </div>
      </button>
    </>
  );
};

export default FloatingSaveButton;
