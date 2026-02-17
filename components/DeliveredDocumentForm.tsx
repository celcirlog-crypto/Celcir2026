
import React, { useState } from 'react';
import { Driver, Truck, DeliveredDocument } from '../types';

interface DeliveredDocumentFormProps {
  initialData?: DeliveredDocument;
  drivers: Driver[];
  trucks: Truck[];
  onSuccess: (doc: DeliveredDocument) => void;
}

const DeliveredDocumentForm: React.FC<DeliveredDocumentFormProps> = ({ initialData, drivers, trucks, onSuccess }) => {
  const toInputDate = (date: string) => {
    if (!date) return '';
    if (date.includes('/')) return date.split('/').reverse().join('-');
    return date;
  };

  const toDisplayDate = (date: string) => {
    if (!date) return '';
    if (date.includes('-')) return date.split('-').reverse().join('/');
    return date;
  };

  const [formData, setFormData] = useState({
    id: initialData?.id || Math.random().toString(36).substr(2, 9),
    placa: initialData?.placa || '',
    motorista: initialData?.motorista || '',
    dataInicioDiario: toInputDate(initialData?.dataInicioDiario || ''),
    dataFinalDiario: toInputDate(initialData?.dataFinalDiario || ''),
    dataEntregaCheckList: toInputDate(initialData?.dataEntregaCheckList || ''),
    checkListStatus: initialData?.checkListStatus || 'Não Entregou',
    diarioBordoStatus: initialData?.diarioBordoStatus || 'Não Entregou',
    acertoStatus: initialData?.acertoStatus || 'Não Entregou',
    observacoes: initialData?.observacoes || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const doc: DeliveredDocument = {
      ...formData as any,
      dataInicioDiario: toDisplayDate(formData.dataInicioDiario),
      dataFinalDiario: toDisplayDate(formData.dataFinalDiario),
      dataEntregaCheckList: toDisplayDate(formData.dataEntregaCheckList)
    };
    onSuccess(doc);
  };

  const labelClass = "block text-[13px] font-bold text-slate-800 mb-1.5";
  const inputClass = "w-full px-3 py-2 bg-[#f8fafc] border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-400 focus:bg-white transition-all text-slate-700 font-normal placeholder:text-slate-400";
  const selectClass = "w-full px-3 py-2 bg-[#f8fafc] border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-400 focus:bg-white transition-all text-slate-700 font-normal appearance-none cursor-pointer";

  const statusOptions = [
    { label: 'Entregou', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    { label: 'Não Entregou', color: 'bg-rose-100 text-rose-700 border-rose-200' }
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Placa */}
      <div className="relative">
        <label className={labelClass}>Placa *</label>
        <select 
          className={selectClass} 
          value={formData.placa} 
          onChange={e => setFormData({...formData, placa: e.target.value})}
          required
        >
          <option value="">Selecione</option>
          {trucks.map(t => <option key={t.id} value={t.placa}>{t.placa}</option>)}
        </select>
        <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-400 text-[10px] pointer-events-none"></i>
      </div>

      {/* Motorista */}
      <div className="relative">
        <label className={labelClass}>Motorista *</label>
        <select 
          className={selectClass} 
          value={formData.motorista} 
          onChange={e => setFormData({...formData, motorista: e.target.value})}
          required
        >
          <option value="">Selecione</option>
          {/* Ordenação alfabética no seletor */}
          {drivers.sort((a,b) => a.nome.localeCompare(b.nome)).map(d => <option key={d.id} value={d.nome}>{d.nome}</option>)}
        </select>
        <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-400 text-[10px] pointer-events-none"></i>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Data Início Diário */}
        <div>
          <label className={labelClass}>Data Início Diário</label>
          <input 
            type="date" 
            className={inputClass} 
            value={formData.dataInicioDiario} 
            onChange={e => setFormData({...formData, dataInicioDiario: e.target.value})} 
          />
        </div>
        {/* Data Final Diário */}
        <div>
          <label className={labelClass}>Data Final Diário</label>
          <input 
            type="date" 
            className={inputClass} 
            value={formData.dataFinalDiario} 
            onChange={e => setFormData({...formData, dataFinalDiario: e.target.value})} 
          />
        </div>
      </div>

      {/* Data Entrega Check List */}
      <div>
        <label className={labelClass}>Data Entrega Check List</label>
        <input 
          type="date" 
          className={inputClass} 
          value={formData.dataEntregaCheckList} 
          onChange={e => setFormData({...formData, dataEntregaCheckList: e.target.value})} 
        />
      </div>

      {/* Status de Entrega */}
      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Controle de Recebimento</h4>
        
        <div className="grid grid-cols-1 gap-3">
          {/* Check List Status */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600">Check List:</span>
            <div className="flex gap-1">
              {['Não Entregou', 'Entregou'].map(status => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFormData({...formData, checkListStatus: status as any})}
                  className={`px-3 py-1 rounded text-[10px] font-bold transition-all border ${
                    formData.checkListStatus === status
                      ? status === 'Entregou' ? 'bg-emerald-500 text-white border-emerald-600' : 'bg-rose-500 text-white border-rose-600'
                      : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Diário Status */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600">Diário Bordo:</span>
            <div className="flex gap-1">
              {['Não Entregou', 'Entregou'].map(status => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFormData({...formData, diarioBordoStatus: status as any})}
                  className={`px-3 py-1 rounded text-[10px] font-bold transition-all border ${
                    formData.diarioBordoStatus === status
                      ? status === 'Entregou' ? 'bg-emerald-500 text-white border-emerald-600' : 'bg-rose-500 text-white border-rose-600'
                      : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Acerto Status */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600">Acerto:</span>
            <div className="flex gap-1">
              {['Não Entregou', 'Entregou'].map(status => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFormData({...formData, acertoStatus: status as any})}
                  className={`px-3 py-1 rounded text-[10px] font-bold transition-all border ${
                    formData.acertoStatus === status
                      ? status === 'Entregou' ? 'bg-emerald-500 text-white border-emerald-600' : 'bg-rose-500 text-white border-rose-600'
                      : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Observações */}
      <div>
        <label className={labelClass}>Observações</label>
        <textarea 
          className={`${inputClass} min-h-[60px] resize-none`} 
          value={formData.observacoes} 
          onChange={e => setFormData({...formData, observacoes: e.target.value})}
          placeholder="Digite observações..."
        />
      </div>

      {/* Botão Registrar */}
      <div className="pt-2">
        <button 
          type="submit" 
          className="w-full bg-[#2563eb] text-white font-bold py-3.5 rounded-xl hover:bg-blue-700 transition-all shadow-lg active:scale-[0.98]"
        >
          Registrar
        </button>
      </div>
    </form>
  );
};

export default DeliveredDocumentForm;
