
import React, { useState } from 'react';
import { Driver, DriverScore } from '../types';

interface ScoreFormProps {
  initialData?: DriverScore;
  drivers: Driver[];
  onSuccess: (score: DriverScore) => void;
}

const ScoreForm: React.FC<ScoreFormProps> = ({ initialData, drivers, onSuccess }) => {
  const [formData, setFormData] = useState({
    id: initialData?.id || Math.random().toString(36).substr(2, 9),
    driverId: initialData?.driverId || '',
    date: initialData?.date ? (initialData.date.includes('/') ? initialData.date.split('/').reverse().join('-') : initialData.date) : new Date().toISOString().split('T')[0],
    points: initialData?.points?.toString() || '',
    grade: initialData?.grade || 'Verde',
    observacoes: initialData?.observacoes || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const driver = drivers.find(d => d.id === formData.driverId);
    if (!driver) return;

    const score: DriverScore = {
      ...formData,
      driverName: driver.nome,
      date: formData.date.split('-').reverse().join('/'),
      points: parseFloat(formData.points) || 0,
      grade: formData.grade as any,
      observacoes: formData.observacoes
    };
    onSuccess(score);
  };

  const labelClass = "block text-[13px] font-bold text-slate-800 mb-1.5 text-left";
  const inputClass = "w-full px-3 py-2 bg-[#f8fafc] border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-400 focus:bg-white transition-all text-slate-700 font-normal placeholder:text-slate-400";
  const selectClass = "w-full px-3 py-2 bg-[#f8fafc] border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-400 focus:bg-white transition-all text-slate-700 font-normal appearance-none cursor-pointer";

  const getDotColor = (grade: string) => {
    switch (grade) {
      case 'Azul': return 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]';
      case 'Verde': return 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]';
      case 'Amarela': return 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]';
      case 'Vermelha': return 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]';
      case 'Preta': return 'bg-slate-800 shadow-[0_0_8px_rgba(30,41,59,0.5)]';
      default: return 'bg-slate-400';
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Motorista */}
      <div className="relative">
        <label className={labelClass}>Motorista *</label>
        <select 
          className={selectClass} 
          value={formData.driverId} 
          onChange={e => setFormData({...formData, driverId: e.target.value})}
          required
        >
          <option value="">Selecione</option>
          {drivers.map(d => <option key={d.id} value={d.id}>{d.nome}</option>)}
        </select>
        <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-400 text-[10px] pointer-events-none"></i>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Data */}
        <div>
          <label className={labelClass}>Data *</label>
          <input 
            type="date" 
            className={inputClass} 
            value={formData.date} 
            onChange={e => setFormData({...formData, date: e.target.value})} 
            required 
          />
        </div>
        {/* Pontos */}
        <div>
          <label className={labelClass}>Pontos *</label>
          <input 
            type="number" 
            step="0.1"
            className={inputClass} 
            value={formData.points} 
            onChange={e => setFormData({...formData, points: e.target.value})} 
            required 
          />
        </div>
      </div>

      {/* Faixa */}
      <div className="relative">
        <label className={labelClass}>Faixa *</label>
        <div className="relative">
          <select 
            className={`${selectClass} pl-8`} 
            value={formData.grade} 
            onChange={e => setFormData({...formData, grade: e.target.value as any})}
            required
          >
            <option value="Azul">Azul</option>
            <option value="Verde">Verde</option>
            <option value="Amarela">Amarela</option>
            <option value="Vermelha">Vermelha</option>
            <option value="Preta">Preta</option>
          </select>
          <div className={`absolute left-3 bottom-3 w-3 h-3 rounded-full transition-all duration-300 ${getDotColor(formData.grade)}`}></div>
          <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-400 text-[10px] pointer-events-none"></i>
        </div>
      </div>

      {/* Observações */}
      <div>
        <label className={labelClass}>Observação</label>
        <textarea 
          className={`${inputClass} min-h-[80px] resize-none`} 
          value={formData.observacoes} 
          onChange={e => setFormData({...formData, observacoes: e.target.value})}
          placeholder="Motivo da pontuação, ocorrência, elogio..."
        />
      </div>

      {/* Botão Registrar */}
      <div className="pt-2">
        <button 
          type="submit" 
          className="w-full bg-[#2563eb] text-white font-bold py-3.5 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 active:scale-[0.98]"
        >
          {initialData ? 'Salvar Alterações' : 'Registrar'}
        </button>
      </div>
    </form>
  );
};

export default ScoreForm;
