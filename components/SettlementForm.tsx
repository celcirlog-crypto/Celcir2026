
import React, { useState, useEffect, useMemo } from 'react';
import { SettlementRecord, Driver, FreightRecord, FinancialRecord } from '../types';

interface SettlementFormProps {
  initialData?: SettlementRecord;
  drivers: Driver[];
  freights: FreightRecord[];
  financials: FinancialRecord[];
  placa: string;
  onSuccess: (settlement: SettlementRecord) => void;
}

const SettlementForm: React.FC<SettlementFormProps> = ({ initialData, drivers, freights, financials, placa, onSuccess }) => {
  const [formData, setFormData] = useState({
    id: initialData?.id || Math.random().toString(36).substr(2, 9),
    data: initialData?.data || new Date().toISOString().split('T')[0],
    periodoInicio: initialData?.periodoInicio || '',
    periodoFim: initialData?.periodoFim || '',
    veiculo: placa,
    motorista: initialData?.motorista || '',
    valorComissao: initialData?.valorComissao?.toString() || '0',
    vale: initialData?.vale?.toString() || '0',
    despesas: initialData?.despesas?.toString() || '0',
    pedagio: '0',
    valorTotal: initialData?.valorTotal || 0,
    kmInicial: initialData?.kmInicial?.toString() || '',
    kmFinal: initialData?.kmFinal?.toString() || '',
    observacoes: initialData?.observacoes || ''
  });

  const sortedDrivers = useMemo(() => [...drivers].sort((a,b) => a.nome.localeCompare(b.nome)), [drivers]);

  const parseDateToTime = (dateStr: string) => {
    if (!dateStr) return 0;
    if (dateStr.includes('-')) return new Date(dateStr).getTime();
    const [d, m, y] = dateStr.split('/').map(Number);
    return new Date(y, m - 1, d).getTime();
  };

  const freightsInPeriod = useMemo(() => {
    if (!formData.periodoInicio || !formData.periodoFim || !formData.motorista) return [];
    const start = parseDateToTime(formData.periodoInicio);
    const end = parseDateToTime(formData.periodoFim);
    return freights.filter(f => {
      const matchVehicle = f.veiculo?.trim().toUpperCase() === placa.trim().toUpperCase();
      const matchDriver = f.motorista?.trim().toUpperCase() === formData.motorista.trim().toUpperCase();
      if (!matchVehicle || !matchDriver) return false;
      
      const fTime = parseDateToTime(f.data);
      return fTime >= start && fTime <= end;
    });
  }, [formData.periodoInicio, formData.periodoFim, formData.motorista, freights, placa]);

  const tollsInPeriod = useMemo(() => {
    if (!formData.periodoInicio || !formData.periodoFim) return [];
    const start = parseDateToTime(formData.periodoInicio);
    const end = parseDateToTime(formData.periodoFim);
    return financials.filter(f => {
      if (f.categoria !== 'pedagio' || f.veiculo?.trim().toUpperCase() !== placa.trim().toUpperCase()) return false;
      const fTime = parseDateToTime(f.data);
      return fTime >= start && fTime <= end;
    });
  }, [formData.periodoInicio, formData.periodoFim, financials, placa]);

  useEffect(() => {
    if (!initialData) {
      const totalFretes = freightsInPeriod.reduce((acc, f) => acc + (f.valor || 0), 0);
      const comissao = totalFretes * 0.12;
      setFormData(prev => ({ ...prev, valorComissao: comissao.toFixed(2) }));
      
      const totalTolls = tollsInPeriod.reduce((acc, t) => acc + (t.valor || 0), 0);
      setFormData(prev => ({ ...prev, pedagio: totalTolls.toFixed(2) }));
    }
  }, [freightsInPeriod, tollsInPeriod, initialData]);

  useEffect(() => {
    const val = parseFloat(formData.valorComissao) || 0;
    const vale = parseFloat(formData.vale) || 0;
    const desp = parseFloat(formData.despesas) || 0;
    setFormData(prev => ({ ...prev, valorTotal: (val + vale) - desp }));
  }, [formData.valorComissao, formData.vale, formData.despesas]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const record: SettlementRecord = {
      ...formData,
      data: formData.data.includes('-') ? formData.data.split('-').reverse().join('/') : formData.data,
      periodoInicio: formData.periodoInicio.includes('-') ? formData.periodoInicio.split('-').reverse().join('/') : formData.periodoInicio,
      periodoFim: formData.periodoFim.includes('-') ? formData.periodoFim.split('-').reverse().join('/') : formData.periodoFim,
      valorComissao: parseFloat(formData.valorComissao) || 0,
      vale: parseFloat(formData.vale) || 0,
      despesas: parseFloat(formData.despesas) || 0,
      kmInicial: formData.kmInicial ? parseFloat(formData.kmInicial) : undefined,
      kmFinal: formData.kmFinal ? parseFloat(formData.kmFinal) : undefined,
    };
    onSuccess(record);
  };

  const labelClass = "block text-[12px] font-bold text-slate-700 mb-1 uppercase";
  const moneyLabelClass = "block text-[13px] font-black text-slate-800 mb-1 uppercase italic tracking-tighter"; 
  const inputClass = "w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-500 transition-all font-medium text-slate-700 shadow-sm";
  const moneyInputClass = "w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-lg outline-none focus:border-blue-600 transition-all font-black text-slate-800 shadow-md"; 

  const totalKm = (parseFloat(formData.kmFinal) || 0) - (parseFloat(formData.kmInicial) || 0);

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Data do Acerto *</label>
          <input type="date" className={inputClass} value={formData.data.includes('/') ? formData.data.split('/').reverse().join('-') : formData.data} onChange={e => setFormData({...formData, data: e.target.value})} required />
        </div>
        <div>
          <label className={labelClass}>Motorista *</label>
          <select className={inputClass} value={formData.motorista} onChange={e => setFormData({...formData, motorista: e.target.value})} required>
            <option value="">Selecione</option>
            {sortedDrivers.map(d => <option key={d.id} value={d.nome}>{d.nome}</option>)}
          </select>
        </div>
      </div>

      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
        <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 text-center">Período de Referência</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Início *</label>
            <input type="date" className={inputClass} value={formData.periodoInicio.includes('/') ? formData.periodoInicio.split('/').reverse().join('-') : formData.periodoInicio} onChange={e => setFormData({...formData, periodoInicio: e.target.value})} required />
          </div>
          <div>
            <label className={labelClass}>Fim *</label>
            <input type="date" className={inputClass} value={formData.periodoFim.includes('/') ? formData.periodoFim.split('/').reverse().join('-') : formData.periodoFim} onChange={e => setFormData({...formData, periodoFim: e.target.value})} required />
          </div>
        </div>
      </div>

      <div className="p-2.5 bg-blue-50/30 rounded-xl border border-blue-100">
        <p className="text-[11px] font-black text-blue-400 uppercase tracking-widest mb-2 text-center">Controle de KM</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>KM Inicial</label>
            <input type="number" className={inputClass} value={formData.kmInicial} onChange={e => setFormData({...formData, kmInicial: e.target.value})} placeholder="000.000" />
          </div>
          <div>
            <label className={labelClass}>KM Final</label>
            <input type="number" className={inputClass} value={formData.kmFinal} onChange={e => setFormData({...formData, kmFinal: e.target.value})} placeholder="000.000" />
          </div>
        </div>
        {totalKm > 0 && (
          <p className="mt-1 text-center text-[10px] font-black text-blue-600 uppercase tracking-tight">Total: {totalKm.toLocaleString()} KM</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className={moneyLabelClass}>Comissão (12%)</label>
          <input type="number" step="0.01" className={`${moneyInputClass} bg-amber-50 border-amber-300`} value={formData.valorComissao} onChange={e => setFormData({...formData, valorComissao: e.target.value})} placeholder="0,00" />
        </div>
        <div>
          <label className={`${moneyLabelClass} text-orange-600`}>Pedágio</label>
          <input type="number" step="0.01" className={`${moneyInputClass} border-orange-300 bg-orange-50 text-orange-700`} value={formData.pedagio} onChange={e => setFormData({...formData, pedagio: e.target.value})} placeholder="0,00" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className={`${moneyLabelClass} text-blue-600`}>Vale (+)</label>
          <input type="number" step="0.01" className={`${moneyInputClass} border-blue-300 bg-blue-50 text-blue-700`} value={formData.vale} onChange={e => setFormData({...formData, vale: e.target.value})} placeholder="0,00" />
        </div>
        <div>
          <label className={`${moneyLabelClass} text-rose-600`}>Despesas (-)</label>
          <input type="number" step="0.01" className={`${moneyInputClass} border-rose-300 bg-rose-50 text-rose-700`} value={formData.despesas} onChange={e => setFormData({...formData, despesas: e.target.value})} placeholder="0,00" />
        </div>
      </div>

      <div className="bg-[#162a64] p-3.5 rounded-2xl shadow-xl text-white flex justify-between items-center border-b-4 border-blue-400">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.15em] opacity-80">Total Líquido</p>
          <h3 className="text-2xl font-black tracking-tighter italic font-montserrat">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(formData.valorTotal)}
          </h3>
        </div>
        <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center border border-white/20">
           <i className="fas fa-money-check-dollar text-xl text-cyan-400"></i>
        </div>
      </div>

      <button type="submit" className="w-full bg-emerald-600 text-white font-black py-3 rounded-xl hover:bg-emerald-700 transition-all shadow-lg active:scale-95 text-xs uppercase tracking-widest border-b-4 border-emerald-800">
        Salvar Acerto
      </button>
    </form>
  );
};

export default SettlementForm;
