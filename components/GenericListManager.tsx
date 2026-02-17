
import React, { useState, useMemo } from 'react';
import { FinancialRecord, Driver, Truck, Trailer, Appliance, VehicleRevision, FreightRecord } from '../types';
import MaintenanceForm from './MaintenanceForm';
import FuelingForm from './FuelingForm';
import FineForm from './FineForm';
import TollForm from './TollForm';
import * as XLSX from 'xlsx';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell 
} from 'recharts';

interface GenericListManagerProps {
  title: string;
  subtitle: string;
  category: 'combustivel' | 'manutencao' | 'multas' | 'vales' | 'despesas' | 'pedagio';
  data: FinancialRecord[];
  drivers?: Driver[];
  trucks?: Truck[];
  trailers?: Trailer[];
  aparelhos?: Appliance[];
  revisions?: VehicleRevision[];
  freights?: FreightRecord[];
  onSaveRevision?: (rev: VehicleRevision) => void;
  onSave?: (record: any) => void;
  onDelete?: (id: string) => void;
  onRefresh?: () => void;
}

const REVISION_ITEMS = [
  "Filtro Racor", "Filtros Diesel Motor", "Limpado Peneira Diesel", "Óleo Motor", 
  "Filtro Lubrificante", "Filtro Ar", "Filtro Arla", "Filtro APS", "Casco Arla",
  "Óleo Retarder", "Filtro Retarder", "Óleo Caixa", "Filtro Caixa", 
  "Óleo Diferencial", "Filtro Diferencial", "Filtro Direção Hidraulica", 
  "Filtro Ar Condicionado", "Correia Motor", "Polia e Esticador", 
  "Testado Intercooler", "Lavado Catalisador", "Lavado Radiador", 
  "Trocado Aditivo", "Pneu Dianteiro", "Pneu Tração"
];

const GenericListManager: React.FC<GenericListManagerProps> = ({ title, subtitle, category, data, drivers = [], trucks = [], trailers = [], aparelhos = [], revisions = [], freights = [], onSaveRevision, onSave, onDelete, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const now = new Date();
  const monthMap: Record<string, string> = { 'Janeiro': '01', 'Fevereiro': '02', 'Março': '03', 'Abril': '04', 'Maio': '05', 'Junho': '06', 'Julho': '07', 'Agosto': '08', 'Setembro': '09', 'Outubro': '10', 'Novembro': '11', 'Dezembro': '12' };
  const months = Object.keys(monthMap);
  const [selectedMonth, setSelectedMonth] = useState(months[now.getMonth()]);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear().toString());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [activeSubTab, setActiveSubTab] = useState<string>('Cavalo');
  const [viewMode, setViewMode] = useState<'list' | 'ranking'>('list');
  const [rankingSubMode, setRankingSubMode] = useState<'veiculo' | 'marca'>('veiculo');
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
  const [editingRevisionItem, setEditingRevisionItem] = useState<{plate: string, item: string} | null>(null);

  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  const isMaintenance = category === 'manutencao';
  const isFueling = category === 'combustivel';
  const isToll = category === 'pedagio';
  const isFine = category === 'multas';
  const hasFolders = isFueling || isMaintenance || isToll;

  const toggleGroup = (plate: string) => setExpandedGroups(prev => prev.includes(plate) ? prev.filter(p => p !== plate) : [...prev, plate]);

  const plateToBrandMap = useMemo(() => {
    const map: Record<string, string> = {};
    trucks.forEach(t => map[t.placa] = `${t.marca} ${t.modelo}`);
    trailers.forEach(t => map[t.placa] = `${t.marca} ${t.tipo}`);
    aparelhos.forEach(a => map[a.placa] = `${a.marca} ${a.modelo}`);
    return map;
  }, [trucks, trailers, aparelhos]);

  const parseDate = (dateStr: string | undefined) => { 
    if (!dateStr) return new Date(0); 
    if (dateStr.includes('/')) {
      const [d, m, y] = dateStr.split('/').map(Number); 
      return new Date(y, m - 1, d); 
    }
    return new Date(dateStr);
  };

  const filteredData = useMemo(() => {
    return data.filter(d => {
      const matchSearch = (d.descricao?.toLowerCase() || '').includes(searchTerm.toLowerCase()) || 
                          (d.veiculo?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                          (d.autoInfracao?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                          (d.motorista?.toLowerCase() || '').includes(searchTerm.toLowerCase());
      const monthNum = monthMap[selectedMonth];
      const matchMonth = d.data?.includes(`/${monthNum}/`);
      const matchYear = d.data?.includes(selectedYear);
      
      if (hasFolders && activeSubTab !== 'Revisões') {
        const itemSubCat = d.subCategoria || 'Cavalo';
        if (itemSubCat === activeSubTab && matchSearch && matchMonth && matchYear) return true;
        return false;
      }
      return matchSearch && matchMonth && matchYear;
    });
  }, [data, searchTerm, activeSubTab, hasFolders, selectedMonth, selectedYear]);

  const groupedData = useMemo(() => {
    if (!hasFolders || activeSubTab === 'Revisões') return null;
    const groups: Record<string, FinancialRecord[]> = {};
    
    let sourceList: any[] = [];
    const coldTrailers = trailers.filter(t => 
      (t.tipo || '').toLowerCase().includes('câmara') || (t.tipo || '').toLowerCase().includes('fria')
    );

    if (activeSubTab === 'Cavalo') sourceList = trucks;
    else if (activeSubTab === 'Carreta') sourceList = trailers;
    else if (activeSubTab === 'Aparelho') sourceList = [...aparelhos, ...coldTrailers];
    else if (activeSubTab === 'Bateria') sourceList = [...trucks, ...aparelhos, ...coldTrailers];

    sourceList?.forEach(v => { groups[v.placa] = []; });
    filteredData.forEach(item => { 
      const plate = item.veiculo || 'Sem Placa'; 
      if (!groups[plate]) groups[plate] = []; 
      groups[plate].push(item); 
    });
    
    return Object.fromEntries(
      Object.entries(groups)
        .filter(([plate, items]) => {
          if (!searchTerm) return true;
          return plate.toLowerCase().includes(searchTerm.toLowerCase()) || items.length > 0;
        })
        .sort((a, b) => a[0].localeCompare(b[0]))
    );
  }, [filteredData, hasFolders, activeSubTab, trucks, trailers, aparelhos, searchTerm]);

  const rankingData = useMemo(() => {
    if (rankingSubMode === 'veiculo') {
      if (!groupedData) return [];
      return (Object.entries(groupedData) as [string, FinancialRecord[]][])
        .map(([plate, items]) => ({
          name: plate,
          total: items.reduce((acc, c) => acc + (c.valor || 0), 0),
          count: items.length
        }))
        .filter(item => item.total > 0)
        .sort((a, b) => b.total - a.total);
    } else {
      const brandGroups: Record<string, { total: number, count: number }> = {};
      filteredData.forEach(item => {
        const brand = plateToBrandMap[item.veiculo || ''] || 'Não Identificada';
        if (!brandGroups[brand]) brandGroups[brand] = { total: 0, count: 0 };
        brandGroups[brand].total += (item.valor || 0);
        brandGroups[brand].count += 1;
      });
      return Object.entries(brandGroups)
        .map(([brand, stats]) => ({
          name: brand,
          total: stats.total,
          count: stats.count
        }))
        .sort((a, b) => b.total - a.total);
    }
  }, [groupedData, filteredData, rankingSubMode, plateToBrandMap]);

  const handleUpdateRevision = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingRevisionItem || !onSaveRevision) return;
    const formData = new FormData(e.currentTarget);
    const date = formData.get('date') as string;
    const km = formData.get('km') as string;
    const obs = formData.get('obs') as string;
    const existing = revisions.find(r => r.id === editingRevisionItem.plate) || { id: editingRevisionItem.plate, items: {} };
    const updated: VehicleRevision = { ...existing, items: { ...existing.items, [editingRevisionItem.item]: { date: date.split('-').reverse().join('/'), km, obs } } };
    onSaveRevision(updated); setEditingRevisionItem(null);
  };

  const renderTable = (items: FinancialRecord[]) => {
    if (isFine) {
      return (
        <div className="overflow-x-auto">
          <table className="w-full text-center text-[12px] whitespace-nowrap">
            <thead className="bg-[#0099ff] text-white font-black uppercase tracking-tighter">
              <tr>
                <th className="px-4 py-2.5 border-r border-white/10 text-center">Data</th>
                <th className="px-4 py-2.5 border-r border-white/10 text-center">Placa</th>
                <th className="px-4 py-2.5 border-r border-white/10 text-center">Auto Infração</th>
                <th className="px-4 py-2.5 border-r border-white/10 text-center">Cód. Infração</th>
                <th className="px-4 py-2.5 border-r border-white/10 text-center">Motorista</th>
                <th className="px-4 py-2.5 border-r border-white/10 text-center">Resp.</th>
                <th className="px-4 py-2.5 border-r border-white/10 text-center">Local</th>
                <th className="px-4 py-2.5 border-r border-white/10 text-center">Valor</th>
                <th className="px-4 py-2.5 border-r border-white/10 text-center">Status</th>
                <th className="px-4 py-2.5 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100 bg-white">
              {items.map((row: any) => (
                <tr key={row.id} className="hover:bg-blue-50/50 transition-all group">
                  <td className="px-4 py-2 font-bold text-slate-500 text-center">{row.data}</td>
                  <td className="px-4 py-2 font-black text-slate-900 italic text-center">{row.veiculo}</td>
                  <td className="px-4 py-2 text-slate-700 font-bold text-center">{row.autoInfracao}</td>
                  <td className="px-4 py-2 text-slate-500 text-center">{row.codInfracao}</td>
                  <td className="px-4 py-2 text-slate-700 uppercase font-medium text-center">{row.motorista || '---'}</td>
                  <td className="px-4 py-2 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border ${row.responsabilidade === 'Motorista' ? 'bg-orange-50 text-orange-700 border-orange-100' : 'bg-blue-50 text-blue-700 border-blue-100'}`}>
                      {row.responsabilidade}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-slate-500 truncate max-w-[150px] text-center" title={row.local}>{row.local || row.descricao}</td>
                  <td className="px-4 py-2 font-black text-blue-600 text-center">{formatCurrency(row.valor)}</td>
                  <td className="px-4 py-2 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border ${
                      row.status === 'Paga' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                      row.status === 'Indicada' ? 'bg-blue-50 text-blue-700 border-blue-100' : 
                      row.status === 'Recurso' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                      'bg-slate-50 text-slate-500 border-slate-200'
                    }`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-center">
                    <div className="flex items-center justify-center gap-1.5 transition-all">
                      <button onClick={() => { setEditingRecord(row); setIsModalOpen(true); }} className="w-7 h-7 flex items-center justify-center rounded-lg text-blue-600 bg-white border border-sky-100 hover:bg-blue-600 hover:text-white transition-all shadow-sm"><i className="fas fa-edit text-xs"></i></button>
                      <button onClick={() => onDelete?.(row.id)} className="w-7 h-7 flex items-center justify-center rounded-lg text-rose-500 bg-white border border-sky-100 hover:bg-rose-500 hover:text-white transition-all shadow-sm"><i className="fas fa-trash-alt text-xs"></i></button>
                    </div>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (<tr><td colSpan={10} className="py-8 text-center text-slate-300 font-bold uppercase italic text-xs">Sem registros</td></tr>)}
            </tbody>
          </table>
        </div>
      );
    }

    const thirdColLabel = isFueling ? 'Posto' : isToll ? 'Viagem' : 'Serviço';

    return (
      <div className="overflow-x-auto">
        <table className="w-full text-center text-[12px] whitespace-nowrap">
          <thead className="bg-[#22d3ee] text-white font-black uppercase tracking-tighter">
            <tr>
              <th className="px-4 py-2.5 border-r border-white/10 text-center">Data</th>
              <th className="px-4 py-2.5 border-r border-white/10 text-center">Placa</th>
              <th className="px-4 py-2.5 border-r border-white/10 text-center">{thirdColLabel}</th>
              <th className="px-4 py-2.5 border-r border-white/10 text-center">Valor</th>
              <th className="px-4 py-2.5 text-center">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sky-100 bg-white">
            {items.map((row: any) => (
              <tr key={row.id} className="hover:bg-sky-50/50 transition-all group">
                <td className="px-4 py-2 font-bold text-slate-500 text-center">{row.data}</td>
                <td className="px-4 py-2 font-black text-slate-900 italic text-center">{row.veiculo}</td>
                <td className="px-4 py-2 text-slate-800 font-medium truncate max-w-[250px] text-center">{row.posto || row.descricao || row.local}</td>
                <td className="px-4 py-2 font-black text-slate-900 text-center">{formatCurrency(row.valor)}</td>
                <td className="px-4 py-2 text-center">
                  <div className="flex items-center justify-center gap-1.5 transition-all">
                    <button onClick={() => { setEditingRecord(row); setIsModalOpen(true); }} className="w-7 h-7 flex items-center justify-center rounded-lg text-blue-600 bg-white border border-sky-100 hover:bg-blue-600 hover:text-white shadow-sm"><i className="fas fa-edit text-xs"></i></button>
                    <button onClick={() => onDelete?.(row.id)} className="w-7 h-7 flex items-center justify-center rounded-lg text-rose-500 bg-white border border-sky-100 hover:bg-rose-500 hover:text-white transition-all shadow-sm"><i className="fas fa-trash-alt text-xs"></i></button>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && (<tr><td colSpan={5} className="py-8 text-center text-slate-300 font-bold uppercase italic text-xs">Sem registros</td></tr>)}
          </tbody>
        </table>
      </div>
    );
  };

  const renderRanking = () => {
    const first = rankingData[0];
    const second = rankingData[1];
    const third = rankingData[2];
    const displayData = rankingData.slice(0, 10);

    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex gap-1.5 bg-slate-100 p-1.5 rounded-xl w-fit mb-2 shadow-inner border border-slate-200">
           <button onClick={() => setRankingSubMode('veiculo')} className={`px-4 py-2 rounded-lg text-[11px] font-black uppercase tracking-widest transition-all ${rankingSubMode === 'veiculo' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}><i className="fas fa-truck mr-1.5"></i> Quem Gastou Mais</button>
           <button onClick={() => setRankingSubMode('marca')} className={`px-4 py-2 rounded-lg text-[11px] font-black uppercase tracking-widest transition-all ${rankingSubMode === 'marca' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}><i className="fas fa-tag mr-1.5"></i> Por Marca</button>
        </div>

        <div className="grid grid-cols-3 gap-2 items-end max-w-xl mx-auto py-8">
          <div className="flex flex-col items-center gap-2">
            {second && (
              <>
                <div className="text-center mb-1">
                  <p className="text-[12px] font-black text-slate-800 uppercase italic truncate w-full px-1">{second.name}</p>
                  <p className="text-[10px] font-bold text-slate-400">{formatCurrency(second.total)}</p>
                </div>
                <div className="w-full bg-slate-300 rounded-t-2xl shadow-lg flex flex-col items-center justify-center pt-4 pb-2 border-x border-t border-slate-400" style={{ height: '80px' }}>
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-black shadow-sm text-xs">2º</div>
                </div>
              </>
            )}
          </div>

          <div className="flex flex-col items-center gap-2">
            {first && (
              <>
                <div className="text-center mb-1">
                   <div className="inline-block animate-bounce mb-1">
                      <i className="fas fa-crown text-yellow-400 text-sm drop-shadow-[0_2px_4px_rgba(0,0,0,0.2)]"></i>
                   </div>
                   <p className="text-sm font-black text-blue-900 uppercase italic truncate w-full px-1">{first.name}</p>
                   <p className="text-[11px] font-black text-blue-600">{formatCurrency(first.total)}</p>
                </div>
                <div className="w-full bg-blue-600 rounded-t-2xl shadow-[0_20px_40px_rgba(37,99,235,0.3)] flex flex-col items-center justify-center pt-6 pb-2 border-x border-t border-blue-700 relative z-10" style={{ height: '120px' }}>
                   <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-blue-700 font-black shadow-lg text-sm border-2 border-yellow-400">1º</div>
                </div>
              </>
            )}
          </div>

          <div className="flex flex-col items-center gap-2">
            {third && (
              <>
                <div className="text-center mb-1">
                  <p className="text-[12px] font-black text-slate-800 uppercase italic truncate w-full px-1">{third.name}</p>
                  <p className="text-[10px] font-bold text-slate-400">{formatCurrency(third.total)}</p>
                </div>
                <div className="w-full bg-orange-200 rounded-t-2xl shadow-md flex flex-col items-center justify-center pt-3 pb-2 border-x border-t border-orange-300" style={{ height: '60px' }}>
                  <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-orange-600 font-black shadow-sm text-xs">3º</div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border-2 border-blue-500/40 shadow-xl min-h-[400px] flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-base font-black text-slate-800 uppercase italic tracking-tight">Gráfico Completo</h3>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{rankingSubMode === 'veiculo' ? 'Ranking por Veículo' : 'Ranking por Marca'}</p>
            </div>
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center border border-blue-100 shadow-sm">
               <i className="fas fa-chart-bar text-lg"></i>
            </div>
          </div>

          <div className="flex-1 w-full min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={displayData}
                layout="vertical"
                margin={{ top: 5, right: 60, left: 30, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  tick={{ fontSize: 11, fontWeight: '900', fill: '#1e293b' }} 
                  axisLine={false} 
                  tickLine={false}
                  width={80}
                />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', padding: '12px' }}
                  labelStyle={{ fontSize: '12px', fontWeight: '900', color: '#1e293b', marginBottom: '4px', textTransform: 'uppercase' }}
                  formatter={(value) => [formatCurrency(Number(value)), 'Total Gasto']}
                />
                <Bar 
                  dataKey="total" 
                  radius={[0, 8, 8, 0]} 
                  barSize={20}
                  label={{ 
                    position: 'right', 
                    formatter: (v: number) => `R$ ${Math.round(v/1000)}k`,
                    fontSize: 10,
                    fontWeight: '900',
                    fill: '#64748b'
                  }}
                >
                  {displayData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={index === 0 ? '#2563eb' : index === 1 ? '#94a3b8' : index === 2 ? '#fb923c' : '#e2e8f0'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  };

  const renderRevisions = () => (
    <div className="space-y-3">
      {trucks?.filter(t => t.placa.toLowerCase().includes(searchTerm.toLowerCase())).sort((a, b) => a.placa.localeCompare(b.placa)).map(truck => {
        const rev = revisions.find(r => r.id === truck.placa);
        const isExpanded = expandedGroups.includes(truck.placa);
        return (
          <div key={truck.id} className="bg-white rounded-xl shadow-sm border-2 border-blue-500/40 overflow-hidden">
            <div onClick={() => toggleGroup(truck.placa)} className="p-3 px-5 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-4">
                <i className={`fas fa-chevron-right text-slate-300 text-[10px] transition-transform ${isExpanded ? 'rotate-90' : ''}`}></i>
                <div className="flex flex-col">
                   <h3 className="text-base font-black text-slate-900 uppercase italic tracking-tight leading-none mb-0.5">{truck.placa}</h3>
                   <span className="text-[8px] font-semibold text-slate-400 uppercase tracking-widest">{truck.marca} {truck.modelo}</span>
                </div>
              </div>
            </div>
            {isExpanded && (
              <div className="p-4 border-t border-sky-50 bg-slate-50/20">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {REVISION_ITEMS.map(item => {
                    const revData = rev?.items[item];
                    return (
                      <div key={item} className="bg-white p-4 rounded-xl border border-sky-100 shadow-sm flex items-center justify-between group/item hover:border-blue-200 transition-all">
                         <div className="min-w-0 text-center flex-1">
                            <div className="flex items-center justify-center gap-2 mb-2">
                               <p className="text-[12px] font-black text-slate-800 uppercase italic truncate">{item}</p>
                               {revData?.obs && <i className="fas fa-circle-info text-blue-500 text-[10px]" title={revData.obs}></i>}
                            </div>
                            <div className="flex flex-col items-center gap-1.5">
                               <div className="flex flex-col items-center">
                                  <span className="text-[10px] font-normal text-black uppercase leading-none mb-1">Último KM</span>
                                  <span className="text-[14px] font-black text-blue-600 tracking-tight">{revData?.km || '---'}</span>
                               </div>
                               <div className="w-10 h-px bg-slate-100"></div>
                               <div className="flex flex-col items-center">
                                  <span className="text-[10px] font-normal text-black uppercase leading-none mb-1">Realizado em</span>
                                  <span className="text-[13px] font-bold text-emerald-600 italic">{revData?.date || ''}</span>
                               </div>
                            </div>
                         </div>
                         <button onClick={() => setEditingRevisionItem({ plate: truck.placa, item })} className="w-10 h-10 flex items-center justify-center rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all shrink-0 shadow-sm border border-blue-100"><i className="fas fa-pen text-xs"></i></button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  const subTabs = useMemo(() => {
    if (isToll) return [];
    if (isFueling) return [
      { id: 'Cavalo', icon: 'fa-truck', color: 'text-sky-500', activeBg: 'bg-sky-500 text-white shadow-sky-200' }, 
      { id: 'Aparelho', icon: 'fa-snowflake', color: 'text-indigo-500', activeBg: 'bg-indigo-500 text-white shadow-indigo-200' }
    ];
    return [
      { id: 'Cavalo', icon: 'fa-truck', color: 'text-sky-500', activeBg: 'bg-sky-500 text-white shadow-sky-200' }, 
      { id: 'Carreta', icon: 'fa-trailer', color: 'text-orange-500', activeBg: 'bg-orange-500 text-white shadow-orange-200' }, 
      { id: 'Aparelho', icon: 'fa-snowflake', color: 'text-indigo-500', activeBg: 'bg-indigo-500 text-white shadow-indigo-200' }, 
      { id: 'Bateria', icon: 'fa-battery-full', color: 'text-emerald-500', activeBg: 'bg-emerald-500 text-white shadow-emerald-200' }, 
      { id: 'Revisões', icon: 'fa-list-check', color: 'text-amber-500', activeBg: 'bg-amber-500 text-white shadow-amber-200' }
    ];
  }, [isFueling, isMaintenance, isToll]);

  const renderInnerTable = (items: FinancialRecord[]) => {
    const sortedItems = [...items].sort((a, b) => {
      const valA = parseDate(a.data).getTime();
      const valB = parseDate(b.data).getTime();
      return valB - valA; 
    });

    return (
      <div className="overflow-x-auto">
        <table className="w-full text-center text-[12px] whitespace-nowrap">
          <thead className="bg-[#22d3ee] text-white font-black uppercase tracking-tighter">
            <tr>
              <th className="px-4 py-2.5 border-r border-white/10 text-center">Data</th>
              <th className="px-4 py-2.5 border-r border-white/10 text-center">Serviço/Descrição</th>
              <th className="px-4 py-2.5 border-r border-white/10 text-center">KM</th>
              <th className="px-4 py-2.5 border-r border-white/10 text-center">Valor</th>
              <th className="px-4 py-2.5 text-center">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sky-100 bg-white">
            {sortedItems.map((row: any) => (
              <tr key={row.id} className="hover:bg-sky-50/50 transition-all group">
                <td className="px-4 py-2 font-bold text-slate-500 text-center">{row.data}</td>
                <td className="px-4 py-2 text-slate-800 font-medium truncate max-w-[300px] text-center">{row.servicoRealizado || row.descricao}</td>
                <td className="px-4 py-2 font-bold text-slate-500 text-center">{row.kmAtual ? `${row.kmAtual.toLocaleString()} KM` : '---'}</td>
                <td className="px-4 py-2 font-black text-slate-900 text-center">{formatCurrency(row.valor)}</td>
                <td className="px-4 py-2 text-center">
                  <div className="flex items-center justify-center gap-1.5 transition-all">
                    <button onClick={() => { setEditingRecord(row); setIsModalOpen(true); }} className="w-7 h-7 flex items-center justify-center rounded-lg text-blue-600 bg-white border border-sky-100 hover:bg-blue-600 hover:text-white shadow-sm"><i className="fas fa-edit text-xs"></i></button>
                    <button onClick={() => onDelete?.(row.id)} className="w-7 h-7 flex items-center justify-center rounded-lg text-rose-500 bg-white border border-sky-100 hover:bg-rose-500 hover:text-white transition-all shadow-sm"><i className="fas fa-trash-alt text-xs"></i></button>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && (<tr><td colSpan={5} className="py-6 text-center text-slate-300 font-bold uppercase italic text-xs">Sem registros nesta pasta</td></tr>)}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500 pb-10 text-left">
      {editingRevisionItem && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          {(() => {
            const currentRevData = revisions.find(r => r.id === editingRevisionItem.plate)?.items[editingRevisionItem.item];
            const dateForInput = currentRevData?.date ? currentRevData.date.split('/').reverse().join('-') : '';
            
            return (
              <div className="bg-white p-6 rounded-2xl w-full max-w-sm shadow-2xl border-2 border-sky-200">
                <h3 className="text-base font-black text-slate-800 uppercase italic mb-4 text-center">Atualizar {editingRevisionItem.item}</h3>
                <form onSubmit={handleUpdateRevision} className="space-y-4 text-left">
                  <div>
                    <label className="block text-[11px] font-black uppercase text-slate-400 mb-1">Data Realizada</label>
                    <input name="date" type="date" defaultValue={dateForInput} className="w-full px-3 py-2 border rounded-lg text-sm" required />
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase text-slate-400 mb-1">KM Atual</label>
                    <input name="km" type="text" defaultValue={currentRevData?.km || ''} className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="000.000" required />
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase text-slate-400 mb-1">Observações</label>
                    <textarea name="obs" defaultValue={currentRevData?.obs || ''} className="w-full px-3 py-2 border rounded-lg text-sm resize-none" rows={3} placeholder="Opcional..."></textarea>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button type="button" onClick={() => setEditingRevisionItem(null)} className="flex-1 py-2 text-[11px] font-black uppercase text-slate-400">Cancelar</button>
                    <button type="submit" className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-[11px] font-black uppercase shadow-lg">Salvar</button>
                  </div>
                </form>
              </div>
            );
          })()}
        </div>
      )}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border-2 border-sky-200">
            <div className="px-6 py-4 border-b border-sky-100 bg-slate-50 flex justify-between items-center"><h2 className="text-lg font-black text-slate-800 uppercase italic">{editingRecord ? 'Editar' : 'Novo'} {title}</h2><button onClick={() => setIsModalOpen(false)} className="text-slate-400 p-2"><i className="fas fa-times text-xl"></i></button></div>
            <div className="p-6 max-h-[75vh] overflow-y-auto text-left">
              {category === 'manutencao' && <MaintenanceForm initialData={editingRecord} drivers={drivers} trucks={trucks || []} trailers={trailers || []} aparelhos={aparelhos || []} onSuccess={(r) => { onSave?.(r); setIsModalOpen(false); }} />}
              {category === 'combustivel' && <FuelingForm initialData={editingRecord} drivers={drivers} trucks={trucks || []} onSuccess={(r) => { onSave?.(r); setIsModalOpen(false); }} />}
              {category === 'multas' && <FineForm initialData={editingRecord} drivers={drivers} trucks={trucks || []} onSuccess={(r) => { onSave?.(r); setIsModalOpen(false); }} />}
              {category === 'pedagio' && <TollForm initialData={editingRecord} drivers={drivers} trucks={trucks || []} freights={freights || []} onSuccess={(r) => { onSave?.(r); setIsModalOpen(false); }} />}
            </div>
          </div>
        </div>
      )}
      <div className="bg-[#162a64] text-white p-4 rounded-2xl shadow-xl border border-sky-400/20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/10 shrink-0"><i className={`fas ${isFueling ? 'fa-gas-pump' : (isMaintenance ? 'fa-wrench' : isToll ? 'fa-road' : 'fa-triangle-exclamation')} text-cyan-400 text-lg`}></i></div>
          <div className="text-left"><h1 className="text-lg font-black tracking-tight font-montserrat italic uppercase leading-none">{title}</h1></div>
        </div>
        <div className="flex items-center gap-2"><button onClick={onRefresh} className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-lg border border-white/10 transition-all flex items-center justify-center"><i className="fas fa-rotate text-cyan-400 text-xs"></i></button><button onClick={() => { setEditingRecord(null); setIsModalOpen(true); }} className="bg-cyan-500 text-white font-black px-4 py-2 rounded-lg hover:bg-cyan-400 active:scale-95 transition-all text-[11px] uppercase tracking-widest">Novo</button></div>
      </div>
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full"><i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i><input type="text" placeholder="Filtrar registros..." className="w-full pl-10 pr-4 py-2 bg-white border border-sky-200 rounded-xl text-xs outline-none focus:border-blue-400 shadow-sm font-medium" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} /></div>
        {activeSubTab !== 'Revisões' && !isToll && !isFine && (<div className="flex items-center gap-2 bg-white border border-sky-200 rounded-xl p-1 shadow-sm"><button onClick={() => setViewMode('list')} className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${viewMode === 'list' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50'}`}><i className="fas fa-folder-tree text-[11px]"></i></button><button onClick={() => setViewMode('ranking')} className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${viewMode === 'ranking' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50'}`}><i className="fas fa-trophy text-[11px]"></i></button></div>)}
        <div className="flex items-center gap-2"><select value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} className="px-3 py-2 bg-white border border-sky-200 rounded-xl text-[11px] font-black uppercase text-slate-700 shadow-sm outline-none">{months.map(m => <option key={m} value={m}>{m}</option>)}</select><select value={selectedYear} onChange={e => setSelectedYear(e.target.value)} className="px-3 py-2 bg-white border border-sky-200 rounded-xl text-[11px] font-black uppercase text-slate-700 shadow-sm outline-none">{['2024','2025','2026'].map(y => <option key={y} value={y}>{y}</option>)}</select></div>
      </div>
      {hasFolders && subTabs.length > 0 && (
        <div className="bg-slate-200/40 p-1.5 rounded-xl border border-sky-200 flex w-full shadow-inner overflow-x-auto gap-1.5">
          {subTabs.map((tab) => {
            const isActive = activeSubTab === tab.id;
            return (
              <button 
                key={tab.id} 
                onClick={() => { setActiveSubTab(tab.id); if(tab.id === 'Revisões') setViewMode('list'); }} 
                className={`flex-1 min-w-[90px] py-2 rounded-lg text-[11px] font-black uppercase tracking-wider transition-all shadow-sm
                  ${isActive ? `${tab.activeBg} shadow-lg scale-[1.02] border-b-2 border-black/10` : `bg-white/60 text-slate-400 hover:bg-white hover:text-slate-600`}
                `}
              >
                <i className={`fas ${tab.icon} mr-2 ${isActive ? 'text-white' : tab.color}`}></i> 
                {tab.id}
              </button>
            );
          })}
        </div>
      )}
      {activeSubTab === 'Revisões' ? renderRevisions() : viewMode === 'ranking' ? renderRanking() : (
        <div className="space-y-2.5">
          {groupedData ? (Object.entries(groupedData) as [string, FinancialRecord[]][]).map(([plate, items]) => {
            const isExpanded = expandedGroups.includes(plate); 
            const totalOnFolder = items.reduce((acc, c) => acc + (c.valor || 0), 0);
            return (
              <div key={plate} className="bg-white rounded-xl shadow-sm border-2 border-blue-500/40 overflow-hidden">
                <div onClick={() => toggleGroup(plate)} className="p-3 px-6 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <i className={`fas fa-chevron-right text-slate-300 text-[10px] transition-transform ${isExpanded ? 'rotate-90' : ''}`}></i>
                    <div className="flex flex-col">
                       <h3 className="text-base font-black text-slate-900 uppercase italic tracking-tight leading-none mb-0.5">{plate}</h3>
                       <span className="text-[8px] font-semibold text-slate-400 uppercase tracking-widest leading-none">
                         {plateToBrandMap[plate] || ''}
                       </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-[9px] font-normal italic text-black uppercase tracking-widest hidden sm:block">{items.length} Registros</span>
                    <span className="text-blue-950 font-black text-[13px]">{formatCurrency(totalOnFolder)}</span>
                  </div>
                </div>
                {isExpanded && (
                  <div className="border-t border-sky-50 bg-white/50">
                    {renderInnerTable(items)}
                  </div>
                )}
              </div>
            );
          }) : <div className="bg-white rounded-2xl shadow-xl border-2 border-blue-500/40 overflow-hidden">{renderTable(filteredData)}</div>}
        </div>
      )}
    </div>
  );
};

export default GenericListManager;
