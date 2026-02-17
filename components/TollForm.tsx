
import React, { useState, useMemo, useEffect } from 'react';
import { FinancialRecord, Driver, Truck, FreightRecord } from '../types';

interface TollFormProps {
  initialData?: FinancialRecord;
  drivers: Driver[];
  trucks: Truck[];
  freights: FreightRecord[];
  onSuccess: (record: FinancialRecord) => void;
}

const TollForm: React.FC<TollFormProps> = ({ initialData, drivers, trucks, freights, onSuccess }) => {
  const [cteSearch, setCteSearch] = useState('');
  const [selectedFreight, setSelectedFreight] = useState<FreightRecord | null>(null);

  const [formData, setFormData] = useState({
    id: initialData?.id || Math.random().toString(36).substr(2, 9),
    data: initialData?.data || new Date().toISOString().split('T')[0],
    veiculo: initialData?.veiculo || '',
    motorista: initialData?.motorista || '',
    valor: initialData?.valor?.toString() || '',
    formaPagamento: initialData?.formaPagamento || 'TAG / Sem Parar',
    descricao: initialData?.descricao || ''
  });

  // Tenta recuperar frete se for edição
  useEffect(() => {
    if (initialData?.descricao) {
      const match = initialData.descricao.match(/CT-e:\s*([\w\d-/]+)/);
      if (match && match[1]) {
        const found = freights.find(f => f.cte === match[1]);
        if (found) {
          setSelectedFreight(found);
          setCteSearch(found.cte);
        }
      }
    }
  }, [initialData, freights]);

  const handleCteChange = (val: string) => {
    setCteSearch(val);
    const found = freights.find(f => 
      f.cte?.toLowerCase() === val.toLowerCase() || 
      f.load?.toLowerCase() === val.toLowerCase()
    );
    
    if (found) {
      setSelectedFreight(found);
      setFormData(prev => ({
        ...prev,
        veiculo: found.veiculo,
        motorista: found.motorista,
        data: found.data.includes('/') ? found.data.split('/').reverse().join('-') : found.data
      }));
    } else {
      setSelectedFreight(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tripInfo = selectedFreight ? `Viagem ${selectedFreight.origem} -> ${selectedFreight.destino}` : 'Viagem não vinculada';
    const record: FinancialRecord = {
      ...formData as any,
      id: formData.id,
      data: formData.data.includes('-') ? formData.data.split('-').reverse().join('/') : formData.data,
      valor: parseFloat(formData.valor) || 0,
      categoria: 'pedagio' as const,
      descricao: `Pedágio CT-e: ${cteSearch || 'N/A'}. ${tripInfo}`
    };
    onSuccess(record);
  };

  const labelClass = "block text-[11px] font-black text-slate-500 mb-1 uppercase tracking-tighter";
  const inputClass = "w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-400 transition-all text-slate-700 font-bold shadow-sm disabled:bg-slate-50 disabled:text-slate-400";
  const selectClass = "w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-400 transition-all text-slate-700 font-bold appearance-none cursor-pointer shadow-sm";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Busca por CT-e */}
      <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 shadow-inner">
        <label className={`${labelClass} text-blue-600`}>Vincular CT-e ou LOAD *</label>
        <div className="relative">
          <input 
            type="text" 
            placeholder="Digite o número para buscar..." 
            className={`${inputClass} border-blue-200 focus:border-blue-500 pr-10`}
            value={cteSearch}
            onChange={e => handleCteChange(e.target.value)}
            required
          />
          <i className={`fas ${selectedFreight ? 'fa-check-circle text-emerald-500' : 'fa-search text-blue-300'} absolute right-3 top-1/2 -translate-y-1/2`}></i>
        </div>
        
        {selectedFreight ? (
          <div className="mt-3 bg-white p-3 rounded-xl border border-blue-100 flex items-center justify-between animate-in fade-in slide-in-from-top-1">
            <div className="text-left">
              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Itinerário Localizado</p>
              <p className="text-xs font-black text-slate-800 uppercase italic">
                {selectedFreight.origem} <i className="fas fa-arrow-right mx-1 text-blue-400 text-[10px]"></i> {selectedFreight.destino}
              </p>
              <p className="text-[9px] font-bold text-blue-600 mt-1 uppercase">Motorista: {selectedFreight.motorista} | Placa: {selectedFreight.veiculo}</p>
            </div>
            <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 shadow-sm border border-blue-100">
               <i className="fas fa-route"></i>
            </div>
          </div>
        ) : (
          <div className="mt-2 text-[9px] text-slate-400 italic">
            <i className="fas fa-info-circle mr-1"></i> Digite um CT-e válido para preencher os dados da viagem automaticamente.
          </div>
        )}
      </div>

      {/* Valor do Pedágio */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={`${labelClass} text-orange-600`}>Valor do Pedágio (R$) *</label>
          <input 
            type="number" 
            step="0.01" 
            className={`${inputClass} border-orange-200 focus:border-orange-500 text-lg py-3`} 
            value={formData.valor} 
            onChange={e => setFormData({...formData, valor: e.target.value})} 
            required 
            autoFocus
          />
        </div>
        <div className="relative">
          <label className={labelClass}>Forma de Pagamento</label>
          <select className={selectClass} value={formData.formaPagamento} onChange={e => setFormData({...formData, formaPagamento: e.target.value})}>
            <option value="TAG / Sem Parar">TAG / Sem Parar</option>
            <option value="Dinheiro">Dinheiro</option>
            <option value="Vale-Pedágio">Vale-Pedágio</option>
            <option value="Cartão">Cartão</option>
          </select>
          <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-300 text-[10px] pointer-events-none"></i>
        </div>
      </div>

      {/* Metadados para o Acerto (Invisíveis ou cinzas se vinculados) */}
      <div className="pt-2 grid grid-cols-2 gap-4 border-t border-slate-50">
        <div>
          <label className={labelClass}>Data</label>
          <input type="date" className={inputClass} value={formData.data} onChange={e => setFormData({...formData, data: e.target.value})} disabled={!!selectedFreight} />
        </div>
        <div>
          <label className={labelClass}>Placa Veículo</label>
          <input type="text" className={inputClass} value={formData.veiculo} disabled={!!selectedFreight} readOnly />
        </div>
      </div>

      <button type="submit" className="w-full bg-orange-500 text-white font-black py-4 rounded-xl hover:bg-orange-600 transition-all shadow-xl active:scale-[0.98] uppercase tracking-widest text-xs mt-4">
        Registrar Pedágio na Viagem
      </button>
    </form>
  );
};

export default TollForm;
