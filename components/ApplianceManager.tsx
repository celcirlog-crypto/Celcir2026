
import React, { useState, useMemo } from 'react';
import { Appliance, Trailer } from '../types';

interface ApplianceManagerProps {
  appliances: Appliance[];
  trailers?: Trailer[];
  onSave: (appliance: Appliance) => void;
  onDelete: (id: string) => void;
  onSaveTrailer?: (trailer: Trailer) => void;
  onDeleteTrailer?: (id: string) => void;
  onRefresh?: () => void;
}

const ApplianceManager: React.FC<ApplianceManagerProps> = ({ 
  appliances, 
  trailers = [], 
  onSave, 
  onDelete, 
  onSaveTrailer, 
  onDeleteTrailer, 
  onRefresh 
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<{data: any, type: 'appliance' | 'trailer'} | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState<Partial<Appliance & { tipo?: string }>>({
    placa: '', marca: '', modelo: '', modeloAparelho: '', ano: '', cor: '', status: 'Ativo'
  });

  const getColorBadgeClasses = (colorName?: string) => {
    if (!colorName) return 'bg-slate-50 text-slate-400 border-slate-100';
    const c = colorName.toUpperCase().trim();
    
    // BRANCO: Fundo cinza escuro, texto branco
    if (c === 'BRANCO') return 'bg-slate-800 text-white border-slate-900 shadow-sm';
    
    // VERMELHO: Fundo vermelho sólido, texto branco
    if (c === 'VERMELHO' || c === 'VERMELHA') return 'bg-red-600 text-white border-red-700 shadow-sm';
    
    // PRETO: Fundo preto sólido, texto branco
    if (c === 'PRETO') return 'bg-black text-white border-black shadow-sm';
    
    // AMARELO: Fundo amarelo, texto escuro
    if (c === 'AMARELO' || c === 'AMARELA') return 'bg-yellow-400 text-yellow-950 border-yellow-500 shadow-sm';
    
    // Outras
    if (c === 'AZUL') return 'bg-blue-600 text-white border-blue-700';
    if (c === 'VERDE') return 'bg-emerald-600 text-white border-emerald-700';
    if (c === 'PRATA' || c === 'CINZA') return 'bg-slate-400 text-white border-slate-500';
    
    return 'bg-slate-50 text-slate-500 border-slate-200';
  };

  // Filtra apenas as carretas do modelo "Câmara Fria"
  const coldTrailers = useMemo(() => {
    return trailers.filter(t => (t.tipo || '').toLowerCase().includes('câmara fria'));
  }, [trailers]);

  // Combina as duas listas para exibição unificada
  const combinedList = useMemo(() => {
    const listA = appliances.map(a => ({ ...a, _origin: 'appliance' as const }));
    const listB = coldTrailers.map(t => ({ 
      id: t.id, 
      placa: t.placa, 
      marca: t.marca, 
      modelo: t.tipo, 
      modeloAparelho: t.modeloAparelho || '',
      ano: t.ano, 
      cor: t.cor || '',
      status: t.status, 
      _origin: 'trailer' as const,
      _fullData: t
    }));
    
    return [...listA, ...listB]
      .filter(i => 
        i.placa.toLowerCase().includes(searchTerm.toLowerCase()) || 
        (i.modelo || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (i.marca || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (i.modeloAparelho || '').toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => a.placa.localeCompare(b.placa));
  }, [appliances, coldTrailers, searchTerm]);

  const handleEdit = (item: any) => {
    if (item._origin === 'trailer') {
      const trailerData = item._fullData;
      setEditingItem({ data: trailerData, type: 'trailer' });
      setFormData({
        placa: trailerData.placa,
        marca: trailerData.marca,
        tipo: trailerData.tipo,
        modeloAparelho: trailerData.modeloAparelho || '',
        ano: trailerData.ano,
        cor: trailerData.cor || '',
        status: trailerData.status
      });
    } else {
      setEditingItem({ data: item, type: 'appliance' });
      setFormData({
        placa: item.placa,
        marca: item.marca,
        modelo: item.modelo,
        modeloAparelho: item.modeloAparelho || '',
        ano: item.ano,
        cor: item.cor || '',
        status: item.status
      });
    }
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingItem(null);
    setFormData({ placa: '', marca: '', modelo: '', modeloAparelho: '', ano: '', cor: '', status: 'Ativo' });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingItem?.type === 'trailer') {
      const trailerData: Trailer = {
        ...editingItem.data,
        placa: formData.placa!,
        marca: formData.marca!,
        tipo: formData.tipo || formData.modelo!,
        modeloAparelho: formData.modeloAparelho,
        ano: formData.ano!,
        cor: formData.cor,
        status: formData.status as any
      };
      onSaveTrailer?.(trailerData);
    } else {
      const applianceData: Appliance = {
        ...editingItem?.data,
        placa: formData.placa!,
        marca: formData.marca!,
        modelo: formData.modelo!,
        modeloAparelho: formData.modeloAparelho,
        ano: formData.ano!,
        cor: formData.cor || '',
        status: formData.status as any,
        id: editingItem?.data?.id || Math.random().toString(36).substr(2, 9)
      };
      onSave(applianceData);
    }
    setIsModalOpen(false);
  };

  const handleDeleteItem = (e: React.MouseEvent, item: any) => {
    e.stopPropagation();
    const label = item._origin === 'trailer' ? 'implemento câmara fria' : 'equipamento frigorífico';
    if (confirm(`Deseja excluir este ${label} permanentemente?`)) {
      if (item._origin === 'trailer') {
        onDeleteTrailer?.(item.id);
      } else {
        onDelete(item.id);
      }
    }
  };

  const inputClass = "w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm outline-none focus:border-blue-500 transition-colors shadow-sm font-medium text-black";
  const labelClass = "block text-xs font-bold text-slate-700 mb-1 uppercase tracking-tight text-left";

  return (
    <div className="space-y-4 animate-in fade-in duration-500 pb-10 text-left">
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border-2 border-sky-200">
            <div className="px-6 py-4 border-b border-sky-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-black text-slate-800 uppercase italic">
                {editingItem ? `Editar ${editingItem.type === 'trailer' ? 'Implemento' : 'Aparelho'}` : 'Novo Registro de Frio'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 p-2"><i className="fas fa-times text-xl"></i></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[85vh] overflow-y-auto text-left">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Placa / ID *</label>
                  <input type="text" className={inputClass} value={formData.placa} onChange={e => setFormData({...formData, placa: e.target.value.toUpperCase()})} required />
                </div>
                <div>
                  <label className={labelClass}>Marca *</label>
                  <input type="text" className={inputClass} value={formData.marca} onChange={e => setFormData({...formData, marca: e.target.value})} required />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>{editingItem?.type === 'trailer' ? 'Modelo Veículo *' : 'Modelo do Cavalo *'}</label>
                  <input 
                    type="text" 
                    className={inputClass} 
                    value={editingItem?.type === 'trailer' ? (formData.tipo || formData.modelo) : formData.modelo} 
                    onChange={e => setFormData({...formData, [editingItem?.type === 'trailer' ? 'tipo' : 'modelo']: e.target.value})} 
                    required 
                  />
                </div>
                <div>
                  <label className={labelClass}>Ano *</label>
                  <input type="text" className={inputClass} value={formData.ano} onChange={e => setFormData({...formData, ano: e.target.value})} required />
                </div>
              </div>

              <div>
                <label className={labelClass}>Modelo Aparelho (Máquina)</label>
                <input 
                  type="text" 
                  className={`${inputClass} border-blue-200 bg-blue-50/30 font-bold`} 
                  value={formData.modeloAparelho || ''} 
                  onChange={e => setFormData({...formData, modeloAparelho: e.target.value})} 
                  placeholder="Ex: Thermo King SLX 400"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Cor</label>
                  <input type="text" className={inputClass} value={formData.cor} onChange={e => setFormData({...formData, cor: e.target.value.toUpperCase()})} placeholder="EX: BRANCO" />
                </div>
                <div>
                  <label className={labelClass}>Status</label>
                  <select className={inputClass} value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as any})}>
                    <option value="Ativo">Ativo</option>
                    <option value="Inativo">Inativo</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white font-black py-3 rounded-lg hover:bg-blue-700 transition-all mt-4 shadow-lg active:scale-95 text-xs uppercase tracking-widest">
                {editingItem ? 'Salvar Alterações' : 'Cadastrar Registro'}
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="bg-[#162a64] text-white p-4 rounded-2xl shadow-xl border border-sky-400/20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/10 shrink-0">
             <i className="fas fa-snowflake text-cyan-400 text-lg"></i>
          </div>
          <div className="text-left">
            <h1 className="text-lg font-black tracking-tight font-montserrat italic uppercase leading-none">Aparelhos de Frio</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onRefresh} className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-lg border border-white/10 transition-all flex items-center justify-center"><i className="fas fa-rotate text-cyan-400 text-xs"></i></button>
          <button onClick={handleAddNew} className="bg-cyan-500 text-white font-black px-4 py-2 rounded-lg hover:bg-cyan-400 active:scale-95 transition-all text-[9px] uppercase tracking-widest">Novo</button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-sky-200 overflow-hidden">
        <div className="p-3 border-b border-sky-50 bg-slate-50/50">
          <div className="relative max-w-sm">
            <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
            <input 
              type="text" 
              placeholder="Pesquisar placa, marca ou modelo..." 
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-blue-400 transition-all font-medium text-black shadow-sm"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-center text-[11px] whitespace-nowrap">
            <thead className="bg-[#0099ff] text-white font-black uppercase tracking-tighter">
              <tr>
                <th className="px-4 py-3 border-r border-white/10 text-center">Placa</th>
                <th className="px-4 py-3 border-r border-white/10 text-center">Marca</th>
                <th className="px-4 py-3 border-r border-white/10 text-center">Modelo Veículo</th>
                <th className="px-4 py-3 border-r border-white/10 text-center">Modelo Aparelho</th>
                <th className="px-4 py-3 border-r border-white/10 text-center">Cor</th>
                <th className="px-4 py-3 border-r border-white/10 text-center">Ano</th>
                <th className="px-4 py-3 border-r border-white/10 text-center">Status</th>
                <th className="px-4 py-3 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-500/40">
              {combinedList.length > 0 ? combinedList.map((item) => (
                <tr key={item.id} className="hover:bg-sky-50/50 transition-all group">
                  <td className="px-4 py-2.5 font-black italic uppercase tracking-tighter text-sm text-center text-black">
                    {item.placa}
                  </td>
                  <td className="px-4 py-2.5 font-bold text-slate-700 uppercase text-center">{item.marca}</td>
                  <td className="px-4 py-2.5 font-medium text-slate-500 uppercase text-center">{item.modelo}</td>
                  <td className="px-4 py-2.5 font-black text-blue-600 italic text-center">
                    {item.modeloAparelho || '---'}
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${getColorBadgeClasses(item.cor)}`}>
                      {item.cor || '---'}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-center font-bold text-slate-600">{item.ano}</td>
                  <td className="px-4 py-2.5 text-center">
                    <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${
                      item.status === 'Ativo' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-slate-100 text-slate-500 border-slate-200'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <div className="flex justify-center gap-1.5 transition-all">
                      <button onClick={() => handleEdit(item)} className="w-7 h-7 flex items-center justify-center rounded-lg text-blue-600 bg-white border border-sky-100 hover:bg-blue-600 hover:text-white transition-all shadow-sm"><i className="fas fa-edit text-[10px]"></i></button>
                      <button onClick={(e) => handleDeleteItem(e, item)} className="w-7 h-7 flex items-center justify-center rounded-lg text-rose-500 bg-white border border-sky-100 hover:bg-rose-500 hover:text-white transition-all shadow-sm"><i className="fas fa-trash-alt text-[10px]"></i></button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-300 font-bold uppercase italic tracking-widest text-[10px]">
                    Nenhum registro de frio encontrado
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ApplianceManager;
