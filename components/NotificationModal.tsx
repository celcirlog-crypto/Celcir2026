
import React, { useState, useRef } from 'react';
import { AppNotification } from '../types';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDismiss: (id: string) => void;
  onAction: (item: AppNotification) => void;
  notifications: AppNotification[];
}

const NotificationModal: React.FC<NotificationModalProps> = ({ isOpen, onClose, onDismiss, onAction, notifications }) => {
  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-[140]" onClick={onClose} />
      <div className="absolute top-full right-0 mt-2 w-72 bg-white z-[150] shadow-[0_15px_40px_rgba(0,0,0,0.2)] rounded-xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 slide-in-from-top-1 duration-150 origin-top-right">
        
        <div className="bg-[#162a64] px-4 py-3 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse shadow-lg shadow-rose-500/50"></div>
            <span className="text-[10px] font-black uppercase tracking-widest italic">Vencimentos Próximos</span>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
            <i className="fas fa-times text-[10px]"></i>
          </button>
        </div>

        <div className="max-h-[350px] overflow-y-auto bg-slate-50 custom-scrollbar">
          {notifications.length > 0 ? (
            notifications.map((item) => (
              <NotificationRow key={item.id} item={item} onDismiss={onDismiss} onAction={onAction} />
            ))
          ) : (
            <div className="py-10 text-center flex flex-col items-center justify-center">
               <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center mb-2">
                 <i className="fas fa-check text-emerald-500 text-sm"></i>
               </div>
               <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">Tudo em dia!</p>
            </div>
          )}
        </div>

        <div className="p-2 bg-white border-t border-slate-100 text-center">
          <span className="text-[7px] font-bold text-slate-300 uppercase tracking-widest">Atualizado Diariamente</span>
        </div>
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
      `}</style>
    </>
  );
};

const NotificationRow: React.FC<{ item: AppNotification, onDismiss: (id: string) => void, onAction: (item: AppNotification) => void }> = ({ item, onDismiss, onAction }) => {
  const [swipeOffset, setSwipeOffset] = useState(0);
  const touchStartX = useRef(0);
  const isSwiping = useRef(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    isSwiping.current = true;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isSwiping.current) return;
    const deltaX = e.touches[0].clientX - touchStartX.current;
    if (deltaX < 0) setSwipeOffset(deltaX);
  };

  const handleTouchEnd = () => {
    if (!isSwiping.current) return;
    isSwiping.current = false;
    if (swipeOffset < -70) onDismiss(item.id);
    else setSwipeOffset(0);
  };

  const handleCloseClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDismiss(item.id);
  };

  const colors = {
    danger: { border: 'bg-rose-500', icon: 'bg-rose-50 text-rose-600' },
    warning: { border: 'bg-amber-500', icon: 'bg-amber-50 text-amber-600' },
    success: { border: 'bg-emerald-500', icon: 'bg-emerald-50 text-emerald-600' },
    info: { border: 'bg-blue-500', icon: 'bg-blue-50 text-blue-600' }
  };

  const theme = colors[item.type] || colors.info;

  return (
    <div 
      className="relative overflow-hidden group border-b border-slate-100 last:border-0"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="absolute inset-0 bg-rose-600 flex items-center justify-end px-4 z-0">
        <span className="text-white text-[7px] font-black uppercase">Dispensar</span>
      </div>

      <div 
        className="relative z-10 p-3 flex items-start gap-3 bg-white transition-all duration-200 cursor-pointer hover:bg-slate-50"
        style={{ transform: `translateX(${swipeOffset}px)` }}
        onClick={() => onAction(item)}
      >
        <div className={`absolute left-0 top-0 bottom-0 w-1 ${theme.border}`} />
        
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-slate-100 shadow-sm ${theme.icon}`}>
          <i className={`fas ${item.icon} text-[10px]`}></i>
        </div>
        
        <div className="flex-1 min-w-0 pr-4">
          <div className="flex justify-between items-start mb-0.5">
            <h4 className="text-[10px] font-black text-slate-800 uppercase leading-none truncate pr-1">
              {item.title}
            </h4>
            <span className="text-[7px] font-bold text-slate-400 whitespace-nowrap bg-slate-100 px-1.5 rounded">{item.date}</span>
          </div>
          
          <p className="text-[9px] text-slate-500 font-medium leading-tight mb-1.5 truncate">
            {item.subtitle}
          </p>
          
          {item.daysRemaining !== undefined && (
            <div className="flex items-center gap-2">
              <span className={`text-[7px] font-black uppercase px-2 py-0.5 rounded shadow-sm ${item.daysRemaining < 0 ? 'bg-rose-500 text-white' : 'bg-amber-400 text-black'}`}>
                {item.daysRemaining < 0 ? 'VENCIDO' : `${item.daysRemaining} DIAS`}
              </span>
              <span className="text-[7px] text-blue-600 font-bold uppercase hover:underline ml-auto">Ver Detalhes</span>
            </div>
          )}
        </div>

        {/* Botão X para fechar/excluir */}
        <button 
          onClick={handleCloseClick}
          className="absolute top-2 right-2 w-5 h-5 flex items-center justify-center rounded-full hover:bg-slate-200 text-slate-300 hover:text-slate-600 transition-colors"
          title="Excluir notificação"
        >
          <i className="fas fa-times text-[10px]"></i>
        </button>
      </div>
    </div>
  );
};

export default NotificationModal;
