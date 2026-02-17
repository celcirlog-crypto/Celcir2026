
import React, { useState, useEffect, useMemo } from 'react';
import { Driver, Truck, FinancialRecord } from '../types';

interface FineFormProps {
  initialData?: any;
  drivers: Driver[];
  trucks: Truck[];
  onSuccess: (record: any) => void;
}

const FineForm: React.FC<FineFormProps> = ({ initialData, drivers, trucks, onSuccess }) => {
  const [formData, setFormData] = useState({
    id: initialData?.id || Math.random().toString(36).substr(2, 9),
    autoInfracao: initialData?.autoInfracao || '',
    placa: initialData?.placa || '',
    finalPlaca: initialData?.finalPlaca || '',
    data: initialData?.data || '',
    horario: initialData?.horario || '',
    codInfracao: initialData?.codInfracao || '',
    codRenaif: initialData?.codRenaif || '',
    descricao: initialData?.descricao || '',
    local: initialData?.local || '',
    valor: initialData?.valor || '',
    responsabilidade: initialData?.responsabilidade || 'Empresa',
    motorista: initialData?.motorista || '',
    status: initialData?.status || 'Não Indicada'
  });

  const sortedTrucks = useMemo(() => [...trucks].sort((a,b) => a.placa.localeCompare(b.placa)), [trucks]);
  const sortedDrivers = useMemo(() => [...drivers].sort((a,b) => a.nome.localeCompare(b.nome)), [drivers]);

  // Auto-preencher final da placa ao selecionar veículo
  useEffect(() => {
    if (formData.placa) {
      const lastChar = formData.placa.slice(-1);
      if (!isNaN(parseInt(lastChar))) {
        setFormData(prev => ({ ...prev, finalPlaca: lastChar }));
      }
    }
  }, [formData.placa]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSuccess({
      ...formData,
      data: formData.data.includes('-') ? formData.data.split('-').reverse().join('/') : formData.data,
      categoria: 'multas',
      valor: parseFloat(formData.valor) || 0,
      descricao: formData.descricao || `Multa ${formData.autoInfracao}`,
      veiculo: formData.placa
    });
  };

  const labelClass = "block text-[11px] font-bold text-slate-700 mb-1.5";
  const inputClass = "w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-500 transition-colors text-slate-600 font-normal";
  const selectClass = "w-full px-3 py-2 bg-[#f8fafc] border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-500 transition-colors text-slate-600 font-normal appearance-none";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Auto Infração *</label>
          <input type="text" className={inputClass} value={formData.autoInfracao} onChange={e => setFormData({...formData, autoInfracao: e.target.value})} required />
        </div>
        <div className="relative">
          <label className={labelClass}>Placa *</label>
          <select className={selectClass} value={formData.placa} onChange={e => setFormData({...formData, placa: e.target.value})} required>
            <option value="">Selecione</option>
            {sortedTrucks.map(t => <option key={t.id} value={t.placa}>{t.placa}</option>)}
          </select>
          <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-400 text-[10px] pointer-events-none"></i>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className={labelClass}>Final Placa</label>
          <input type="text" className={inputClass} value={formData.finalPlaca} readOnly />
        </div>
        <div>
          <label className={labelClass}>Data *</label>
          <input type="date" className={inputClass} value={formData.data} onChange={e => setFormData({...formData, data: e.target.value})} required />
        </div>
        <div>
          <label className={labelClass}>Horário</label>
          <input type="time" className={inputClass} value={formData.horario} onChange={e => setFormData({...formData, horario: e.target.value})} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Cód. Infração</label>
          <input type="text" className={inputClass} value={formData.codInfracao} onChange={e => setFormData({...formData, codInfracao: e.target.value})} />
        </div>
        <div>
          <label className={labelClass}>Cód. RENAIF</label>
          <input type="text" className={inputClass} value={formData.codRenaif} onChange={e => setFormData({...formData, codRenaif: e.target.value})} />
        </div>
      </div>

      <div>
        <label className={labelClass}>Descrição</label>
        <textarea className={`${inputClass} resize-none`} rows={3} value={formData.descricao} onChange={e => setFormData({...formData, descricao: e.target.value})} />
      </div>

      <div>
        <label className={labelClass}>Local</label>
        <input type="text" className={inputClass} value={formData.local} onChange={e => setFormData({...formData, local: e.target.value})} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Valor (R$)</label>
          <input type="number" step="0.01" className={inputClass} value={formData.valor} onChange={e => setFormData({...formData, valor: e.target.value})} />
        </div>
        <div className="relative">
          <label className={labelClass}>Responsabilidade</label>
          <select className={selectClass} value={formData.responsabilidade} onChange={e => setFormData({...formData, responsabilidade: e.target.value})}>
            <option value="Empresa">Empresa</option>
            <option value="Motorista">Motorista</option>
          </select>
          <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-400 text-[10px] pointer-events-none"></i>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="relative">
          <label className={labelClass}>Motorista</label>
          <select className={selectClass} value={formData.motorista} onChange={e => setFormData({...formData, motorista: e.target.value})}>
            <option value="">Selecione</option>
            {sortedDrivers.map(d => <option key={d.id} value={d.nome}>{d.nome}</option>)}
          </select>
          <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-400 text-[10px] pointer-events-none"></i>
        </div>
        <div className="relative">
          <label className={labelClass}>Status</label>
          <select className={selectClass} value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
            <option value="Não Indicada">Não Indicada</option>
            <option value="Indicada">Indicada</option>
            <option value="Paga">Paga</option>
            <option value="Recurso">Em Recurso</option>
          </select>
          <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-400 text-[10px] pointer-events-none"></i>
        </div>
      </div>

      <div className="pt-2">
        <button type="submit" className="w-full bg-[#3b82f6] text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-all shadow-md active:scale-[0.98]">Registrar</button>
      </div>
    </form>
  );
};

export default FineForm;
