import React, { useState, useMemo } from 'react';
import { Truck } from '../types';

interface TruckManagerProps {
  trucks: Truck[];
  onSave: (truck: Truck) => void;
  onDelete: (id: string) => void;
  onRefresh?: () => void;
}

const TruckManager: React.FC<TruckManagerProps> = ({ trucks, onSave, onDelete, onRefresh }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTruck, setEditingTruck] = useState<Truck | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState<Partial<Truck>>({
    placa: '', marca: '', modelo: '', ano: '', cor: '', chassi: '', renavam: '', status: 'Ativo'
  });

  const getColorBadgeClasses = (colorName?: string) => {
    if (!colorName) return 'bg-slate-50 text-slate-400 border-slate-100';
    const c = colorName.toUpperCase().trim();
    if (c === 'BRANCO' || c === 'BRANCA') return 'bg-slate-800 text-white border-slate-900 shadow-sm';
    if (c === 'VERMELHO' || c === 'VERMELHA') return 'bg-red-600 text-white border-red-700 shadow-sm';
    if (c === 'PRETO') return 'bg-black text-white border-black shadow-sm';
    if (c === 'AMARELO' || c === 'AMARELA') return 'bg-yellow-400 text-yellow-950 border-yellow-500 shadow-sm';
    if (c === 'AZUL') return 'bg-blue-600 text-white border-blue-700';
    if (c === 'VERDE') return 'bg-emerald-600 text-white border-emerald-700';
    if (c === 'PRATA' || c === 'CINZA') return 'bg-slate-400 text-white border-slate-500';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...formData as Truck, id: editingTruck?.id || Math.random().toString(36).substr(2, 9) });
    setIsModalOpen(false);
  };

  // Filtragem e Ordenação Alfabética em tempo real
  const filteredTrucks = useMemo(() => {
    return trucks
      .filter(t => 
        t.placa.toLowerCase().includes(searchTerm.toLowerCase()) || 
        (t.marca || '').toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => a.placa.localeCompare(b.placa));
  }, [trucks, searchTerm]);

  return (
    <div className="space-y-4 animate-in fade-in duration-500 pb-10 text-left">
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border-2 border-blue-100 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-xl font-black text-slate-800 uppercase italic">Dados do Cavalo</h2>
              <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 rounded-full hover:bg-slate-200 transition-colors flex items-center justify-center"><i className="fas fa-times text-slate-400"></i></button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-[10px] font-black text-slate-400 mb-1 uppercase">Placa *</label><input type="text" className="w-full px-3 py-2 bg-slate-50 border rounded-lg" value={formData.placa} onChange={e => setFormData({...formData, placa: e.target.value.toUpperCase()})} required /></div>
                <div><label className="block text-[10px] font-black text-slate-400 mb-1 uppercase">Ano *</label><input type="text" className="w-full px-3 py-2 bg-slate-50 border rounded-lg" value={formData.ano} onChange={e => setFormData({...formData, ano: e.target.value})} required /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-[10px] font-black text-slate-400 mb-1 uppercase">Marca *</label><input type="text" className="w-full px-3 py-2 bg-slate-50 border rounded-lg" value={formData.marca} onChange={e => setFormData({...formData, marca: e.target.value.toUpperCase()})} required /></div>
                <div><label className="block text-[10px] font-black text-slate-400 mb-1 uppercase">Modelo *</label><input type="text" className="w-full px-3 py-2 bg-slate-50 border rounded-lg" value={formData.modelo} onChange={e => setFormData({...formData, modelo: e.target.value})} required /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-[10px] font-black text-slate-400 mb-1 uppercase">Cor</label><input type="text" className="w-full px-3 py-2 bg-slate-50 border rounded-lg" value={formData.cor} onChange={e => setFormData({...formData, cor: e.target.value.toUpperCase()})} /></div>
                <div><label className="block text-[10px] font-black text-slate-400 mb-1 uppercase">Status</label><select className="w-full px-3 py-2 bg-slate-50 border rounded-lg" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as any})}><option value="Ativo">Ativo</option><option value="Inativo">Inativo</option></select></div>
              </div>
              <button type="submit" className="w-full bg-[#162a64] text-white font-black py-4 rounded-xl hover:bg-blue-900 transition-all shadow-xl active:scale-[0.98] text-xs uppercase tracking-widest italic">{editingTruck ? 'Atualizar' : 'Cadastrar'}</button>
            </form>
          </div>
        </div>
      )}

      <div className="bg-[#162a64] text-white p-4 rounded-2xl shadow-xl flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/10 shrink-0"><i className="fas fa-truck-front text-cyan-400 text-lg"></i></div>
          <h1 className="text-lg font-black tracking-tight font-montserrat italic uppercase leading-none">Cavalos</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onRefresh} className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-lg border border-white/10 transition-all flex items-center justify-center"><i className="fas fa-rotate text-cyan-400 text-xs"></i></button>
          <button onClick={() => { setEditingTruck(null); setFormData({ placa: '', marca: '', modelo: '', ano: '', cor: '', status: 'Ativo' }); setIsModalOpen(true); }} className="bg-cyan-500 text-white font-black px-4 py-2 rounded-lg hover:bg-cyan-400 active:scale-95 transition-all text-[9px] uppercase tracking-widest">Novo</button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-sky-200 overflow-hidden">
        <div className="p-3 border-b border-sky-50 bg-slate-50/50">
          <input type="text" placeholder="Pesquisar..." className="w-full pl-4 pr-4 py-2 bg-white border rounded-xl text-xs outline-none" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-center text-[11px] whitespace-nowrap">
            <thead className="bg-[#0099ff] text-white font-black uppercase tracking-tighter">
              <tr>
                <th className="px-4 py-3">Placa</th>
                <th className="px-4 py-3">Marca</th>
                <th className="px-4 py-3">Modelo</th>
                <th className="px-4 py-3">Ano</th>
                <th className="px-4 py-3">Cor</th>
                <th className="px-4 py-3">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-100">
              {filteredTrucks.map((truck) => (
                <tr key={truck.id} className="hover:bg-sky-50/50 transition-all group">
                  <td className="px-4 py-2.5 font-black italic text-sm text-black">{truck.placa}</td>
                  <td className="px-4 py-2.5 font-bold text-slate-700 uppercase">{truck.marca}</td>
                  <td className="px-4 py-2.5 font-medium text-slate-500">{truck.modelo}</td>
                  <td className="px-4 py-2.5 font-bold text-slate-600">{truck.ano}</td>
                  <td className="px-4 py-2.5">
                    <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${getColorBadgeClasses(truck.cor)}`}>{truck.cor || '---'}</span>
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <div className="flex justify-center gap-1.5">
                      <button type="button" onClick={() => { setEditingTruck(truck); setFormData(truck); setIsModalOpen(true); }} className="w-7 h-7 flex items-center justify-center rounded-lg text-blue-600 bg-white border border-sky-100 hover:bg-blue-600 hover:text-white transition-all"><i className="fas fa-edit text-[10px]"></i></button>
                      <button type="button" onClick={() => { if(confirm('Excluir?')) onDelete(truck.id); }} className="w-7 h-7 flex items-center justify-center rounded-lg text-rose-500 bg-white border border-sky-100 hover:bg-rose-500 hover:text-white transition-all"><i className="fas fa-trash-alt text-[10px]"></i></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TruckManager;