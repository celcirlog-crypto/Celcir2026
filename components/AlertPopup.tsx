
import React from 'react';

interface AlertItem {
  id: string;
  nome: string;
  tipo: string;
  vencimento: string;
  diasRestantes: number;
}

interface AlertPopupProps {
  items: AlertItem[];
  onClose: () => void;
}

const AlertPopup: React.FC<AlertPopupProps> = ({ items, onClose }) => {
  if (items.length === 0) return null;

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-red-100 animate-in zoom-in-95 duration-300">
        <div className="bg-red-600 p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
            <i className="fas fa-triangle-exclamation text-white text-xl"></i>
          </div>
          <div>
            <h3 className="text-white font-bold text-lg leading-tight">Alerta de Vencimento</h3>
            <p className="text-red-100 text-[10px] uppercase font-bold tracking-widest">Atenção Prioritária</p>
          </div>
          <button onClick={onClose} className="ml-auto text-white/80 hover:text-white transition-colors">
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        <div className="p-6">
          <p className="text-sm text-slate-600 mb-4 font-medium">
            Os seguintes documentos ou cursos requerem atenção imediata:
          </p>
          
          <div className="space-y-3 max-h-64 overflow-y-auto pr-2 scrollbar-hide">
            {items.map((item) => {
              const isExpired = item.diasRestantes < 0;
              return (
                <div key={item.id} className={`flex items-center justify-between p-3 rounded-xl border transition-colors ${isExpired ? 'bg-rose-50 border-rose-200' : 'bg-amber-50 border-amber-200'}`}>
                  <div>
                    <p className={`text-xs font-black uppercase ${isExpired ? 'text-red-900' : 'text-amber-900'}`}>{item.nome}</p>
                    <p className={`text-[10px] font-bold ${isExpired ? 'text-red-600' : 'text-amber-600'}`}>{item.tipo}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-xs font-black ${isExpired ? 'text-red-700' : 'text-amber-700'}`}>{item.vencimento}</p>
                    <p className={`text-[9px] font-black uppercase px-2 py-0.5 rounded shadow-sm inline-block ${isExpired ? 'bg-red-600 text-white animate-pulse' : 'bg-yellow-500 text-white'}`}>
                      {item.diasRestantes < 0 ? 'Vencido' : item.diasRestantes === 0 ? 'Vence Hoje!' : `Vence em ${item.diasRestantes}d`}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          
          <button 
            onClick={onClose}
            className="w-full mt-6 bg-slate-900 text-white font-black py-4 rounded-xl hover:bg-slate-800 transition-all active:scale-95 shadow-lg uppercase tracking-widest text-xs"
          >
            Entendido, vou verificar
          </button>
        </div>
      </div>
    </div>
  );
};

export default AlertPopup;
