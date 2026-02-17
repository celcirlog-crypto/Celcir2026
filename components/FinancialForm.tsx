
import React, { useState, useEffect } from 'react';
import { FinancialRecord, Truck } from '../types';

interface FinancialFormProps {
  initialData?: Partial<FinancialRecord>;
  category: 'combustivel' | 'manutencao' | 'multas' | 'vales' | 'despesas';
  trucks: Truck[];
  motoristaPadrao?: string;
  onSuccess: (record: FinancialRecord) => void;
}

const FinancialForm: React.FC<FinancialFormProps> = ({ initialData, category, trucks, motoristaPadrao, onSuccess }) => {
  const [formData, setFormData] = useState({
    id: initialData?.id || Math.random().toString(36).substr(2, 9),
    data: initialData?.data || new Date().toISOString().split('T')[0],
    veiculo: initialData?.veiculo || '',
    motorista: initialData?.motorista || motoristaPadrao || '',
    vale: initialData?.vale || 0,
    despesasGerais: initialData?.despesasGerais || 0,
    descricao: initialData?.descricao || ''
  });

  const total = Number(formData.vale) + Number(formData.despesasGerais);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const record: FinancialRecord = {
      ...formData,
      id: formData.id,
      data: formData.data.includes('-') ? formData.data.split('-').reverse().join('/') : formData.data,
      valor: total,
      categoria: category,
      descricao: formData.descricao || (category === 'despesas' ? 'Despesas Diversas' : '')
    };
    onSuccess(record);
  };

  const inputClass = "w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm outline-none focus:border-blue-500 transition-colors shadow-sm font-medium";
  const labelClass = "block text-xs font-bold text-slate-700 mb-1 uppercase tracking-tight";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Data *</label>
          <input 
            type="date" 
            className={inputClass} 
            value={formData.data.includes('/') ? formData.data.split('/').reverse().join('-') : formData.data} 
            onChange={e => setFormData({...formData, data: e.target.value})} 
            required 
          />
        </div>
        <div>
          <label className={labelClass}>Placa Veículo *</label>
          <select 
            className={inputClass} 
            value={formData.veiculo} 
            onChange={e => setFormData({...formData, veiculo: e.target.value})}
            required
          >
            <option value="">Selecione...</option>
            {trucks.map(t => (
              <option key={t.id} value={t.placa}>{t.placa}</option>
            ))}
          </select>
        </div>
      </div>

      {category === 'despesas' ? (
        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Vale (R$)</label>
              <input 
                type="number" 
                step="0.01" 
                className={`${inputClass} text-blue-600 font-bold`} 
                value={formData.vale} 
                onChange={e => setFormData({...formData, vale: Number(e.target.value)})} 
              />
            </div>
            <div>
              <label className={labelClass}>Despesas Gerais (R$)</label>
              <input 
                type="number" 
                step="0.01" 
                className={`${inputClass} text-blue-600 font-bold`} 
                value={formData.despesasGerais} 
                onChange={e => setFormData({...formData, despesasGerais: Number(e.target.value)})} 
              />
            </div>
          </div>
          
          <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
            <span className="text-sm font-black text-slate-500 uppercase">Valor Total</span>
            <span className="text-xl font-black text-slate-900">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(total)}
            </span>
          </div>
        </div>
      ) : (
        <div>
          <label className={labelClass}>Valor (R$) *</label>
          <input 
            type="number" 
            step="0.01" 
            className={inputClass} 
            value={formData.vale} 
            onChange={e => setFormData({...formData, vale: Number(e.target.value)})} 
            required 
          />
        </div>
      )}

      <div>
        <label className={labelClass}>Observações / Descrição</label>
        <textarea 
          className={inputClass} 
          rows={2} 
          value={formData.descricao} 
          onChange={e => setFormData({...formData, descricao: e.target.value})}
          placeholder="Opcional..."
        />
      </div>

      <button type="submit" className="w-full bg-blue-600 text-white font-black py-3 rounded-lg hover:bg-blue-700 transition-all shadow-lg active:scale-95">
        Salvar Lançamento
      </button>
    </form>
  );
};

export default FinancialForm;
