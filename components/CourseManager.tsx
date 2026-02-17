
import React, { useState, useMemo, useEffect } from 'react';
import { Driver } from '../types';

interface CourseManagerProps {
  title: string;
  category: 'aso' | 'toxicologico' | 'direcao';
  drivers: Driver[];
  records: Record<string, string>;
  onSave: (driverId: string, date: string) => void;
  onDelete: (driverId: string) => void;
  onRefresh?: () => void;
  initialEditId?: string | null;
  onClearTarget?: () => void;
}

const CourseManager: React.FC<CourseManagerProps> = ({ title, category, drivers, records, onSave, onDelete, onRefresh, initialEditId, onClearTarget }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [expirationDate, setExpirationDate] = useState('');

  const handleOpenModal = (driverId?: string) => {
    setSelectedDriverId(driverId || '');
    const currentDate = driverId ? records[driverId] : '';
    if (currentDate && currentDate.includes('/')) {
      const [d, m, y] = currentDate.split('/');
      setExpirationDate(`${y}-${m}-${d}`);
    } else { setExpirationDate(''); }
    setIsModalOpen(true);
  };

  const handleCadastrar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDriverId || !expirationDate) return;
    const [y, m, d] = expirationDate.split('-');
    onSave(selectedDriverId, `${d}/${m}/${y}`);
    setIsModalOpen(false);
  };

  const getStatus = (dateStr: string | undefined) => {
    if (!dateStr) return { label: 'Pendente', color: 'bg-slate-100 text-slate-500 border-slate-200' };
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const [d, m, y] = dateStr.split('/').map(Number);
    const expDate = new Date(y, m - 1, d);
    const diffDays = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return { label: 'Vencido', color: 'bg-rose-100 text-rose-700 border-rose-200' };
    if (diffDays <= 20) return { label: 'Vencendo', color: 'bg-amber-100 text-amber-700 border-amber-200' };
    return { label: 'Válido', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
  };

  const sortedData = useMemo(() => {
    return drivers.filter(d => d.nome.toLowerCase().includes(searchTerm.toLowerCase())).sort((a, b) => a.nome.localeCompare(b.nome));
  }, [drivers, searchTerm]);

  const inputClass = "w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm outline-none focus:border-blue-500 transition-colors shadow-sm font-medium text-black";
  const labelClass = "block text-xs font-bold text-slate-700 mb-1 uppercase tracking-tight text-left";

  return (
    <div className="space-y-4 animate-in fade-in duration-500 pb-10 text-left">
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border-2 border-sky-200">
            <div className="px-6 py-4 flex justify-between items-center border-b border-slate-100 bg-slate-50">
              <h2 className="text-lg font-black text-slate-800 uppercase italic">Lançamento de {title}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 p-2"><i className="fas fa-times text-xl"></i></button>
            </div>
            <form onSubmit={handleCadastrar} className="p-6 space-y-4">
              <div><label className={labelClass}>Motorista *</label><select className={inputClass} value={selectedDriverId} onChange={(e) => setSelectedDriverId(e.target.value)} required><option value="">Selecione</option>{drivers.map(d => <option key={d.id} value={d.id}>{d.nome}</option>)}</select></div>
              <div><label className={labelClass}>Vencimento *</label><input type="date" className={inputClass} value={expirationDate} onChange={(e) => setExpirationDate(e.target.value)} required /></div>
              <button type="submit" className="w-full bg-blue-600 text-white font-black py-3 rounded-lg hover:bg-blue-700 active:scale-95 transition-all text-xs uppercase tracking-widest mt-4">Salvar</button>
            </form>
          </div>
        </div>
      )}

      {/* Header Compacto - Standardized */}
      <div className="bg-[#162a64] text-white p-4 rounded-2xl shadow-xl border border-sky-400/20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/10 shrink-0">
             <i className="fas fa-graduation-cap text-cyan-400 text-lg"></i>
          </div>
          <div className="text-left">
            <h1 className="text-lg font-black tracking-tight font-montserrat italic uppercase leading-none">{title}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onRefresh} className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-lg border border-white/10 transition-all flex items-center justify-center"><i className="fas fa-rotate text-cyan-400 text-xs"></i></button>
          <button onClick={() => handleOpenModal()} className="bg-cyan-500 text-white font-black px-4 py-2 rounded-lg hover:bg-cyan-400 active:scale-95 transition-all text-[9px] uppercase tracking-widest">Novo</button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border-2 border-blue-500/40 overflow-hidden">
        <div className="p-3 border-b border-blue-500/20 bg-slate-50/50">
          <div className="relative max-w-sm">
            <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
            <input type="text" placeholder="Filtrar por nome..." className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-blue-400 transition-all font-medium text-black shadow-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-center text-[11px] whitespace-nowrap">
            <thead className="bg-[#0099ff] text-white font-black uppercase tracking-tighter">
              <tr>
                <th className="px-4 py-3 border-r border-white/10 text-center">Motorista</th>
                <th className="px-4 py-3 border-r border-white/10 text-center">Vencimento</th>
                <th className="px-4 py-3 border-r border-white/10 text-center">Status</th>
                <th className="px-4 py-3 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-500/40">
              {sortedData.map((driver) => {
                const date = records[driver.id]; const status = getStatus(date);
                return (
                  <tr key={driver.id} className="hover:bg-blue-50/50 transition-all group">
                    <td className="px-4 py-2.5 font-black text-slate-800 uppercase italic text-sm tracking-tighter text-center">{driver.nome}</td>
                    <td className="px-4 py-2.5 font-black text-blue-700 italic text-center">{date || '---'}</td>
                    <td className="px-4 py-2.5 text-center">
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${status.color}`}>{status.label}</span>
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <button onClick={() => handleOpenModal(driver.id)} className="w-7 h-7 flex items-center justify-center rounded-lg text-blue-600 bg-white border border-sky-100 hover:bg-blue-600 hover:text-white transition-all shadow-sm opacity-0 group-hover:opacity-100 mx-auto"><i className="fas fa-edit text-[10px]"></i></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CourseManager;
