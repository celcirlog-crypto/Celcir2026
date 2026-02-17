
import React, { useState, useMemo, useEffect } from 'react';
import { Truck, Trailer, DocumentValidityRecord } from '../types';
import DocumentValidityForm from './DocumentValidityForm';

interface DocumentValidityManagerProps {
  records: DocumentValidityRecord[];
  trucks: Truck[];
  trailers: Trailer[];
  onSave: (record: DocumentValidityRecord) => void;
  onDelete: (id: string) => void;
  onRefresh?: () => void;
  initialEditId?: string | null;
  onClearTarget?: () => void;
}

type SortConfig = {
  key: string | null;
  direction: 'asc' | 'desc';
};

const DocumentValidityManager: React.FC<DocumentValidityManagerProps> = ({ records, trucks, trailers, onSave, onDelete, onRefresh, initialEditId, onClearTarget }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<DocumentValidityRecord | null>(null);
  const [activeCategory, setActiveCategory] = useState<'cronotacografo' | 'fumaca' | 'frio' | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'dataValidade', direction: 'asc' });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (initialEditId && records.length > 0) {
      const record = records.find(r => r.id === initialEditId || `fleet-${r.id}` === initialEditId);
      if (record) {
        setSearchTerm(record.placa);
        if (!expandedCategories.includes(record.category)) {
          setExpandedCategories(prev => [...prev, record.category]);
        }
      }
      onClearTarget?.();
    }
  }, [initialEditId, records, onClearTarget]);

  const categories = [
    { id: 'cronotacografo', label: 'Cronotacógrafo' },
    { id: 'fumaca', label: 'Teste de Fumaça' },
    { id: 'frio', label: 'Teste de Frio' }
  ];

  const parseDate = (dateStr: string | undefined) => {
    if (!dateStr || !dateStr.includes('/')) return new Date(0);
    const [d, m, y] = dateStr.split('/').map(Number);
    return new Date(y, m - 1, d);
  };

  const getStatus = (dateStr: string) => {
    if (!dateStr || !dateStr.includes('/')) return { label: 'Pendente', color: 'bg-slate-100 text-slate-500 border-slate-200', weight: 0 };
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [d, m, y] = dateStr.split('/').map(Number);
    const expDate = new Date(y, m - 1, d);
    const diffTime = expDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return { label: 'Vencido', color: 'bg-rose-100 text-rose-700 border-rose-200', weight: 3 };
    if (diffDays <= 30) return { label: 'Vencendo', color: 'bg-amber-100 text-amber-700 border-amber-200 animate-pulse', weight: 2 };
    return { label: 'Válido', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', weight: 1 };
  };

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  const toggleCategory = (id: string) => {
    setExpandedCategories(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
  };

  const handleAddNew = (category: any) => {
    setEditingRecord(null);
    setActiveCategory(category);
    setIsModalOpen(true);
  };

  const handleEdit = (e: React.MouseEvent, record: DocumentValidityRecord) => {
    e.stopPropagation();
    setEditingRecord(record);
    setActiveCategory(record.category);
    setIsModalOpen(true);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if(confirm('Excluir registro permanentemente?')) onDelete(id);
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500 pb-10 w-full text-left">
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border-2 border-sky-200">
            <div className="px-6 py-4 border-b border-sky-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-black text-slate-800 uppercase italic">{editingRecord ? 'Editar Validade' : 'Novo Registro'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 p-2"><i className="fas fa-times"></i></button>
            </div>
            <div className="p-6">
              {activeCategory && (
                <DocumentValidityForm 
                  category={activeCategory}
                  trucks={trucks}
                  trailers={trailers}
                  initialData={editingRecord || undefined} 
                  onSuccess={(r) => { onSave(r); setIsModalOpen(false); }} 
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Header Compacto - Padronizado */}
      <div className="bg-[#162a64] text-white p-4 rounded-2xl shadow-xl border border-sky-400/20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/10 shrink-0">
             <i className="fas fa-file-circle-check text-cyan-400 text-lg"></i>
          </div>
          <div className="text-left">
            <h1 className="text-lg font-black tracking-tight font-montserrat italic uppercase leading-none">Validade Documentos</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => onRefresh?.()} className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-lg border border-white/10 transition-all flex items-center justify-center"><i className="fas fa-rotate text-cyan-400 text-xs"></i></button>
          <button onClick={() => handleAddNew('cronotacografo')} className="bg-cyan-500 text-white font-black px-4 py-2 rounded-lg hover:bg-cyan-400 active:scale-95 transition-all text-[9px] uppercase tracking-widest">Novo</button>
        </div>
      </div>

      <div className="relative group max-w-sm">
        <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
        <input 
          type="text" 
          placeholder="Buscar por placa..." 
          className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none shadow-sm focus:border-blue-400 font-medium"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        {categories.map(cat => {
          const filteredItems = records.filter(r => r.category === cat.id && r.placa.toLowerCase().includes(searchTerm.toLowerCase()));
          const isExpanded = expandedCategories.includes(cat.id);
          if (searchTerm && filteredItems.length === 0) return null;
          return (
            <div key={cat.id} className="bg-white rounded-xl shadow-sm border-2 border-blue-500/40 overflow-hidden transition-all">
              <div onClick={() => toggleCategory(cat.id)} className="p-3 px-5 flex items-center justify-between cursor-pointer hover:bg-slate-50">
                <div className="flex items-center gap-4">
                  <i className={`fas fa-chevron-right text-slate-300 text-[10px] transition-transform duration-300 ${isExpanded ? 'rotate-90' : ''}`}></i>
                  <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center border border-blue-100"><i className="fas fa-clipboard-check text-xs"></i></div>
                  <h3 className="text-sm font-black text-slate-800 uppercase italic leading-none">{cat.label}</h3>
                </div>
                <span className="text-[9px] font-black text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full uppercase">{filteredItems.length} Itens</span>
              </div>

              {isExpanded && (
                <div className="p-4 pt-0 border-t border-slate-50 bg-slate-50/20">
                  <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
                    <table className="w-full text-left text-[10px] whitespace-nowrap">
                      <thead className="bg-[#0099ff] text-white font-black uppercase">
                        <tr>
                          <th className="px-4 py-2">Veículo</th>
                          <th className="px-4 py-2">Placa</th>
                          <th className="px-4 py-2">Vencimento</th>
                          <th className="px-4 py-2">Status</th>
                          <th className="px-4 py-2 text-center">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredItems.map(record => {
                          const status = getStatus(record.dataValidade);
                          return (
                            <tr key={record.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-4 py-1.5 font-bold text-slate-500">{record.vehicleType}</td>
                              <td className="px-4 py-1.5 font-black text-slate-900 text-[11px] italic">{record.placa}</td>
                              <td className="px-4 py-1.5 font-black text-blue-700 italic">{record.dataValidade}</td>
                              <td className="px-4 py-1.5">
                                <span className={`px-2 py-0.5 rounded-[4px] text-[8px] font-black uppercase border ${status.color}`}>{status.label}</span>
                              </td>
                              <td className="px-4 py-1.5 text-center">
                                <div className="flex justify-center gap-1.5">
                                  <button onClick={(e) => handleEdit(e, record)} className="w-6 h-6 flex items-center justify-center rounded-lg text-blue-600 bg-white border border-sky-100 hover:bg-blue-600 hover:text-white transition-all"><i className="fas fa-edit text-[9px]"></i></button>
                                  <button onClick={(e) => handleDelete(e, record.id)} className="w-6 h-6 flex items-center justify-center rounded-lg text-rose-500 bg-white border border-sky-100 hover:bg-rose-500 hover:text-white transition-all"><i className="fas fa-trash-alt text-[9px]"></i></button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DocumentValidityManager;
