
import React, { useState, useMemo } from 'react';
import { FreightRecord, Driver, Truck, Client } from '../types';
import FreightForm from './FreightForm';
import * as XLSX from 'xlsx';

interface FreightManagerProps {
  title: string;
  subtitle: string;
  type: 'sider' | 'camara';
  data: FreightRecord[];
  drivers?: Driver[];
  trucks?: Truck[];
  clients?: Client[];
  onSave?: (freight: FreightRecord) => void;
  onDelete?: (id: string) => void;
  onRefresh?: () => void;
}

type SortConfig = { key: string | null; direction: 'asc' | 'desc'; };

const FreightManager: React.FC<FreightManagerProps> = ({ title, subtitle, type, data, drivers = [], trucks = [], clients = [], onSave, onDelete, onRefresh }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFreight, setEditingFreight] = useState<FreightRecord | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'data', direction: 'desc' });
  const [expandedMonths, setExpandedMonths] = useState<string[]>([]);

  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  
  const getMonthName = (monthNum: string) => {
    const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    return months[parseInt(monthNum) - 1] || 'Outros';
  };

  const parseDate = (dateStr: string | undefined) => { 
    if (!dateStr) return new Date(0); 
    if (dateStr.includes('/')) {
      const [d, m, y] = dateStr.split('/').map(Number); 
      return new Date(y, m - 1, d); 
    }
    if (dateStr.includes('-')) {
      return new Date(dateStr);
    }
    return new Date(0);
  };

  const toggleMonth = (monthKey: string) => {
    setExpandedMonths(prev => prev.includes(monthKey) ? prev.filter(m => m !== monthKey) : [...prev, monthKey]);
  };

  const sortedData = useMemo(() => {
    let items = data.filter(f => 
      (f.cte?.toLowerCase() || '').includes(searchTerm.toLowerCase()) || 
      (f.motorista?.toLowerCase() || '').includes(searchTerm.toLowerCase()) || 
      (f.veiculo?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (f.origem?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (f.destino?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (f.load?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (f.clienteOrigem?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (f.clienteDestino?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );
    if (sortConfig.key) {
      items.sort((a: any, b: any) => {
        let valA = (sortConfig.key === 'data') ? parseDate(a.data).getTime() : a[sortConfig.key!];
        let valB = (sortConfig.key === 'data') ? parseDate(b.data).getTime() : b[sortConfig.key!];
        if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
        if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return items;
  }, [data, searchTerm, sortConfig]);

  const groupedByMonth = useMemo(() => {
    const groups: Record<string, { label: string, items: FreightRecord[], total: number }> = {};
    sortedData.forEach(item => {
      const datePart = item.data || item.apresentacao?.date || '';
      let month = '', year = '';
      
      if (datePart.includes('/')) {
        const parts = datePart.split('/');
        month = parts[1];
        year = parts[2];
      } else if (datePart.includes('-')) {
        const parts = datePart.split('-');
        month = parts[1];
        year = parts[0];
      }

      if (month && year) {
        const key = `${year}-${month.padStart(2, '0')}`;
        if (!groups[key]) groups[key] = { label: `${getMonthName(month)} / ${year}`, items: [], total: 0 };
        groups[key].items.push(item);
        groups[key].total += (item.valor || 0);
      }
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [sortedData]);

  const handleExport = () => {
    const exportData = sortedData.map(item => ({ 
      'Placa': item.veiculo, 
      'CT-e': item.cte, 
      'Load': item.load, 
      'Data': item.data, 
      'Motorista': item.motorista, 
      'Origem': item.origem, 
      'Destino': item.destino, 
      'Cliente Origem': item.clienteOrigem,
      'Cliente Destino': item.clienteDestino,
      'Valor': item.valor, 
      'Status': item.status 
    }));
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Fretes");
    XLSX.writeFile(workbook, `fretes_${type}.xlsx`);
  };

  const handleEdit = (freight: FreightRecord) => { setEditingFreight(freight); setIsModalOpen(true); };
  const handleAddNew = () => { setEditingFreight(null); setIsModalOpen(true); };

  const getStatusBadge = (status: string) => {
    const s = status?.toLowerCase();
    if (s === 'concluído') return 'bg-emerald-50 text-emerald-700 border-emerald-100';
    if (s === 'cancelado') return 'bg-rose-50 text-rose-700 border-rose-100';
    if (s === 'em andamento') return 'bg-blue-50 text-blue-700 border-blue-100';
    return 'bg-slate-50 text-slate-500 border-slate-200';
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500 pb-10 text-left">
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden border-2 border-sky-200">
            <div className="px-6 py-4 border-b border-sky-100 flex justify-between items-center bg-slate-50">
              <h2 className="text-lg font-black text-slate-800 uppercase italic">Registro de Frete</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 p-2"><i className="fas fa-times text-xl"></i></button>
            </div>
            <div className="p-6 max-h-[80vh] overflow-y-auto">
              <FreightForm initialData={editingFreight || undefined} type={type} drivers={drivers} trucks={trucks} clients={clients} existingFreights={data} onSuccess={(f) => { onSave?.(f); setIsModalOpen(false); }} />
            </div>
          </div>
        </div>
      )}

      <div className="bg-[#162a64] text-white p-4 rounded-2xl shadow-xl border border-sky-400/20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/10 shrink-0">
             <i className={`fas ${type === 'camara' ? 'fa-snowflake' : 'fa-box-open'} text-cyan-400 text-lg`}></i>
          </div>
          <div className="text-left">
            <h1 className="text-lg font-black tracking-tight font-montserrat italic uppercase leading-none">{title}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onRefresh} className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-lg border border-white/10 transition-all flex items-center justify-center"><i className="fas fa-rotate text-cyan-400 text-xs"></i></button>
          <button onClick={handleAddNew} className="bg-cyan-500 text-white font-black px-4 py-2 rounded-lg hover:bg-cyan-400 active:scale-95 transition-all text-[9px] uppercase tracking-widest">Novo Frete</button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
          <input type="text" placeholder="Filtrar fretes..." className="w-full pl-10 pr-4 py-2 bg-white border border-sky-200 rounded-xl text-xs outline-none focus:border-blue-400 shadow-sm transition-all font-medium" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
        <button onClick={handleExport} className="bg-white border border-sky-200 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2 shadow-sm"><i className="fas fa-file-excel text-emerald-600"></i> Exportar Tudo</button>
      </div>

      <div className="space-y-2">
        {groupedByMonth.length === 0 && (
          <div className="py-20 text-center bg-white rounded-2xl border-2 border-dashed border-sky-100">
            <i className="fas fa-folder-open text-slate-200 text-4xl mb-4"></i>
            <h3 className="text-slate-400 font-black uppercase text-xs">Nenhum frete encontrado para este filtro</h3>
          </div>
        )}

        {groupedByMonth.map(([key, group]) => {
          const isExpanded = expandedMonths.includes(key);
          
          return (
            <div key={key} className="bg-white rounded-xl shadow-sm border-2 border-blue-500/40 overflow-hidden">
              <div onClick={() => toggleMonth(key)} className="p-3 px-5 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4">
                  <i className={`fas fa-chevron-right text-slate-300 text-[10px] transition-transform ${isExpanded ? 'rotate-90' : ''}`}></i>
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-inner ${isExpanded ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600'}`}>
                    <i className={`fas ${isExpanded ? 'fa-folder-open' : 'fa-folder'} text-sm`}></i>
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-800 uppercase italic leading-none">{group.label}</h3>
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">{group.items.length} Registros</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[7px] font-black text-slate-400 uppercase">Faturamento Mensal</p>
                  <span className="text-blue-950 font-black text-xs">{formatCurrency(group.total)}</span>
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-sky-50 bg-white/50 animate-in slide-in-from-top-2 duration-300">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[10px] whitespace-nowrap">
                      <thead className="bg-[#0099ff] text-white font-black uppercase tracking-tighter">
                        <tr>
                          <th className="px-3 py-2 border-r border-white/10">Placa</th>
                          <th className="px-3 py-2 border-r border-white/10">CT-e</th>
                          <th className="px-3 py-2 border-r border-white/10">Load</th>
                          <th className="px-3 py-2 border-r border-white/10">Data</th>
                          <th className="px-3 py-2 border-r border-white/10">Motorista</th>
                          <th className="px-3 py-2 border-r border-white/10">Origem</th>
                          <th className="px-3 py-2 border-r border-white/10">Destino</th>
                          <th className="px-3 py-2 border-r border-white/10">Cli. Origem</th>
                          <th className="px-3 py-2 border-r border-white/10">Cli. Destino</th>
                          <th className="px-3 py-2 border-r border-white/10 text-right">Frete</th>
                          <th className="px-3 py-2 border-r border-white/10 text-center">Status</th>
                          <th className="px-3 py-2 text-center">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-sky-100 bg-white">
                        {group.items.map((row) => (
                          <tr key={row.id} className="hover:bg-sky-50/30 transition-all group">
                            <td className="px-3 py-2 font-black text-slate-900 uppercase italic">{row.veiculo}</td>
                            <td className="px-3 py-2 font-bold text-blue-600">{row.cte}</td>
                            <td className="px-3 py-2 font-medium text-slate-600">{row.load || '---'}</td>
                            <td className="px-3 py-2 font-bold text-slate-500">{row.data}</td>
                            <td className="px-3 py-2 font-medium text-slate-700 uppercase">{row.motorista || '---'}</td>
                            <td className="px-3 py-2 text-[9px] text-slate-500 font-bold uppercase">{row.origem}</td>
                            <td className="px-3 py-2 text-[9px] text-slate-500 font-bold uppercase">{row.destino}</td>
                            <td className="px-3 py-2 text-[9px] text-slate-400 italic truncate max-w-[80px]">{row.clienteOrigem || '---'}</td>
                            <td className="px-3 py-2 text-[9px] text-slate-400 italic truncate max-w-[80px]">{row.clienteDestino || '---'}</td>
                            <td className="px-3 py-2 font-black text-slate-900 text-right">{formatCurrency(row.valor)}</td>
                            <td className="px-3 py-2 text-center">
                               <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${getStatusBadge(row.status)}`}>{row.status}</span>
                            </td>
                            <td className="px-3 py-2 text-center">
                              <div className="flex items-center justify-center gap-1.5 transition-all">
                                <button onClick={() => handleEdit(row)} className="w-6 h-6 flex items-center justify-center rounded-lg text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm active:scale-90 border border-sky-100"><i className="fas fa-edit text-[9px]"></i></button>
                                <button onClick={() => onDelete?.(row.id)} className="w-6 h-6 flex items-center justify-center rounded-lg text-rose-500 hover:bg-rose-500 hover:text-white transition-all shadow-sm active:scale-90 border border-sky-100"><i className="fas fa-trash-alt text-[9px]"></i></button>
                              </div>
                            </td>
                          </tr>
                        ))}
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

export default FreightManager;
