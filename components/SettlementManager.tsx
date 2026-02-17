
import React, { useState, useMemo } from 'react';
import { Truck, FreightRecord, FinancialRecord, Driver, SettlementRecord } from '../types';
import FreightForm from './FreightForm';
import SettlementForm from './SettlementForm';

interface SettlementManagerProps {
  trucks: Truck[];
  freights: FreightRecord[];
  financials: FinancialRecord[];
  drivers: Driver[];
  settlementRecords: SettlementRecord[];
  onSaveSettlement: (s: SettlementRecord) => void;
  onDeleteSettlement: (id: string) => void;
  onSaveFreight: (f: FreightRecord) => void;
  onDeleteFreight: (id: string) => void;
  onRefresh?: () => void;
}

const SettlementManager: React.FC<SettlementManagerProps> = ({ 
  trucks, freights, financials, drivers, settlementRecords, 
  onSaveSettlement, onDeleteSettlement, onSaveFreight, onDeleteFreight, onRefresh 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedTrucks, setExpandedTrucks] = useState<string[]>([]);
  const [editingFreight, setEditingFreight] = useState<FreightRecord | null>(null);
  const [isSettlementModalOpen, setIsSettlementModalOpen] = useState(false);
  const [selectedPlacaForSettlement, setSelectedPlacaForSettlement] = useState<string | null>(null);
  const [editingSettlement, setEditingSettlement] = useState<SettlementRecord | null>(null);
  const [activeTabByTruck, setActiveTabByTruck] = useState<Record<string, 'fretes' | 'acertos' | 'abastecimentos' | 'pedagios'>>({});
  
  const [truckPeriods, setTruckPeriods] = useState<Record<string, { start: string, end: string }>>({});

  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  
  const toggleTruck = (id: string) => setExpandedTrucks(prev => prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]);
  
  const normalizePlaca = (p: string) => p?.replace(/[^A-Z0-9]/gi, '').toUpperCase() || '';

  const parseDateToTime = (s: string | undefined) => {
    if (!s) return 0;
    if (s.includes('-')) return new Date(s).getTime();
    const [d, m, y] = s.split('/').map(Number);
    return new Date(y, m - 1, d).getTime();
  };

  const isWithinPeriod = (dateStr: string | undefined, start: string, end: string) => {
    if (!start && !end) return true;
    const time = parseDateToTime(dateStr);
    const startTime = start ? new Date(start).getTime() : 0;
    const endTime = end ? new Date(end).getTime() : Infinity;
    return time >= startTime && time <= endTime;
  };

  const filteredTrucks = useMemo(() => 
    trucks
      .filter(t => normalizePlaca(t.placa).includes(normalizePlaca(searchTerm)))
      .sort((a,b) => a.placa.localeCompare(b.placa)),
    [trucks, searchTerm]
  );

  const handleOpenSettlement = (placa: string, settlement?: SettlementRecord) => {
    setSelectedPlacaForSettlement(placa);
    setEditingSettlement(settlement || null);
    setIsSettlementModalOpen(true);
  };

  const getFreightsInPeriod = (placa: string, motorista: string, start?: string, end?: string) => {
    if (!start || !end) return [];
    return freights.filter(f => {
      const matchVehicle = normalizePlaca(f.veiculo) === normalizePlaca(placa);
      const matchDriver = f.motorista?.trim().toUpperCase() === motorista.trim().toUpperCase();
      if (!matchVehicle || !matchDriver) return false;
      return isWithinPeriod(f.data, start, end);
    });
  };

  const getTollsInPeriod = (placa: string, start?: string, end?: string) => {
    if (!start || !end) return [];
    return financials.filter(f => {
      if (f.categoria !== 'pedagio' || normalizePlaca(f.veiculo || '') !== normalizePlaca(placa)) return false;
      return isWithinPeriod(f.data, start, end);
    });
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500 pb-10 text-left">
      {editingFreight && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden border-2 border-sky-200 text-left">
            <div className="px-6 py-4 border-b border-sky-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-black text-slate-800 uppercase italic">Editar Frete</h2>
              <button onClick={() => setEditingFreight(null)} className="text-slate-400 p-2"><i className="fas fa-times text-xl"></i></button>
            </div>
            <div className="p-6 max-h-[80vh] overflow-y-auto">
              <FreightForm initialData={editingFreight} type={editingFreight.type} drivers={drivers} trucks={trucks} onSuccess={(f) => { onSaveFreight(f); setEditingFreight(null); }} />
            </div>
          </div>
        </div>
      )}

      {isSettlementModalOpen && selectedPlacaForSettlement && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border-2 border-sky-200 text-left">
            <div className="px-6 py-4 border-b border-sky-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-black text-slate-800 uppercase italic">Registro de Acerto</h2>
              <button onClick={() => setIsSettlementModalOpen(false)} className="text-slate-400 p-2"><i className="fas fa-times text-xl"></i></button>
            </div>
            <div className="p-6">
              <SettlementForm 
                placa={selectedPlacaForSettlement} 
                drivers={drivers} 
                freights={freights}
                financials={financials}
                initialData={editingSettlement || undefined}
                onSuccess={(s) => { onSaveSettlement(s); setIsSettlementModalOpen(false); }} 
              />
            </div>
          </div>
        </div>
      )}

      <div className="bg-[#162a64] text-white p-4 rounded-2xl shadow-xl border border-sky-400/20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/10 shrink-0">
             <i className="fas fa-hand-holding-dollar text-cyan-400 text-lg"></i>
          </div>
          <div className="text-left">
            <h1 className="text-lg font-black tracking-tight font-montserrat italic uppercase leading-none">Acertos e Fechamentos</h1>
          </div>
        </div>
        <button onClick={onRefresh} className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-lg border border-white/10 transition-all flex items-center justify-center"><i className="fas fa-rotate text-cyan-400 text-xs"></i></button>
      </div>

      <div className="relative max-w-sm">
        <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
        <input type="text" placeholder="Filtrar por placa..." className="w-full pl-10 pr-4 py-2 bg-white border border-sky-200 rounded-xl text-xs outline-none focus:border-blue-400 transition-all font-medium text-black shadow-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
      </div>

      <div className="space-y-2">
        {filteredTrucks.map(truck => {
          const isExpanded = expandedTrucks.includes(truck.id);
          const period = truckPeriods[truck.id] || { start: '', end: '' };
          
          const tFreights = freights.filter(f => 
            normalizePlaca(f.veiculo) === normalizePlaca(truck.placa) && 
            isWithinPeriod(f.data, period.start, period.end)
          );
          const tFuelings = financials.filter(f => 
            f.categoria === 'combustivel' && 
            normalizePlaca(f.veiculo || '') === normalizePlaca(truck.placa) &&
            isWithinPeriod(f.data, period.start, period.end)
          );
          const tTolls = financials.filter(f => 
            f.categoria === 'pedagio' && 
            normalizePlaca(f.veiculo || '') === normalizePlaca(truck.placa) &&
            isWithinPeriod(f.data, period.start, period.end)
          );

          const totalFreightValue = tFreights.reduce((acc, f) => acc + (f.valor || 0), 0);
          const totalCommissionValue = totalFreightValue * 0.12;
          const tSettlements = settlementRecords.filter(s => normalizePlaca(s.veiculo) === normalizePlaca(truck.placa));
          
          const currentTab = activeTabByTruck[truck.id] || 'fretes';

          return (
            <div key={truck.id} className="bg-white rounded-xl shadow-sm border-2 border-blue-500/40 overflow-hidden">
              <div onClick={() => toggleTruck(truck.id)} className={`p-3 px-5 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors ${isExpanded ? 'bg-slate-50/50' : ''}`}>
                <div className="flex items-center gap-4">
                  <i className={`fas fa-chevron-right text-slate-300 text-[10px] transition-transform duration-300 ${isExpanded ? 'rotate-90' : ''}`}></i>
                  <div>
                    <h4 className="text-sm font-black text-slate-800 uppercase italic tracking-tighter leading-none">{truck.placa}</h4>
                    <p className="text-[11px] font-medium text-black uppercase tracking-wide mt-1">{tFreights.length} Viagens | {tTolls.length} Pedágios</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right hidden sm:block">
                    <p className="text-[7px] font-black text-slate-400 uppercase">Faturamento Período</p>
                    <span className="text-slate-900 font-black text-xs">{formatCurrency(totalFreightValue)}</span>
                  </div>
                  <div className="text-right bg-blue-50 px-3 py-1 rounded-lg border border-blue-100">
                    <p className="text-[7px] font-black text-blue-400 uppercase">Comissão (12%)</p>
                    <span className="text-blue-700 font-black text-xs">{formatCurrency(totalCommissionValue)}</span>
                  </div>
                </div>
              </div>
              
              {isExpanded && (
                <div className="p-4 pt-0 border-t border-sky-50 bg-slate-50/20 animate-in slide-in-from-top-2 duration-300">
                  
                  <div className="mt-4 p-3 bg-white border border-sky-100 rounded-xl shadow-sm flex flex-wrap items-end gap-4">
                    <div className="flex flex-col">
                      <label className="text-[8px] font-black text-slate-400 uppercase mb-1 ml-1">Início do Período</label>
                      <input 
                        type="date" 
                        className="bg-slate-50 border border-sky-100 rounded-lg px-3 py-1.5 text-[10px] font-bold outline-none focus:border-blue-400 transition-all"
                        value={period.start}
                        onChange={(e) => setTruckPeriods({...truckPeriods, [truck.id]: { ...period, start: e.target.value }})}
                      />
                    </div>
                    <div className="flex flex-col">
                      <label className="text-[8px] font-black text-slate-400 uppercase mb-1 ml-1">Fim do Período</label>
                      <input 
                        type="date" 
                        className="bg-slate-50 border border-sky-100 rounded-lg px-3 py-1.5 text-[10px] font-bold outline-none focus:border-blue-400 transition-all"
                        value={period.end}
                        onChange={(e) => setTruckPeriods({...truckPeriods, [truck.id]: { ...period, end: e.target.value }})}
                      />
                    </div>
                    <button 
                      onClick={() => setTruckPeriods({...truckPeriods, [truck.id]: { start: '', end: '' }})}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-500 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all mb-0.5 border border-slate-200"
                    >
                      Limpar Filtro
                    </button>
                    {(period.start || period.end) && (
                      <div className="mb-2">
                        <span className="bg-amber-100 text-amber-700 px-2 py-1 rounded text-[8px] font-black uppercase animate-pulse border border-amber-200">Período Ativo</span>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-1 bg-white/50 p-1 rounded-lg border border-sky-100 mt-3 mb-4 w-fit overflow-x-auto">
                    <button 
                      onClick={() => setActiveTabByTruck({...activeTabByTruck, [truck.id]: 'fretes'})}
                      className={`px-4 py-1.5 rounded-md text-[9px] font-black uppercase transition-all whitespace-nowrap ${currentTab === 'fretes' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-white'}`}
                    >
                      <i className="fas fa-box-open mr-1.5"></i> Fretes
                    </button>
                    <button 
                      onClick={() => setActiveTabByTruck({...activeTabByTruck, [truck.id]: 'abastecimentos'})}
                      className={`px-4 py-1.5 rounded-md text-[9px] font-black uppercase transition-all whitespace-nowrap ${currentTab === 'abastecimentos' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-white'}`}
                    >
                      <i className="fas fa-gas-pump mr-1.5"></i> Abastecimentos
                    </button>
                    <button 
                      onClick={() => setActiveTabByTruck({...activeTabByTruck, [truck.id]: 'pedagios'})}
                      className={`px-4 py-1.5 rounded-md text-[9px] font-black uppercase transition-all whitespace-nowrap ${currentTab === 'pedagios' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-white'}`}
                    >
                      <i className="fas fa-road mr-1.5"></i> Pedágios
                    </button>
                    <button 
                      onClick={() => setActiveTabByTruck({...activeTabByTruck, [truck.id]: 'acertos'})}
                      className={`px-4 py-1.5 rounded-md text-[9px] font-black uppercase transition-all whitespace-nowrap ${currentTab === 'acertos' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-white'}`}
                    >
                      <i className="fas fa-file-invoice-dollar mr-1.5"></i> Acertos
                    </button>
                  </div>

                  {currentTab === 'fretes' && (
                    <div className="space-y-4">
                      <div className="overflow-x-auto rounded-lg border border-sky-100 bg-white shadow-sm">
                        <table className="w-full text-left text-[11px] whitespace-nowrap">
                          <thead className="bg-[#0099ff] text-white font-black uppercase tracking-tighter">
                            <tr>
                              <th className="px-4 py-2 border-r border-white/10">Data</th>
                              <th className="px-4 py-2 border-r border-white/10">CTE</th>
                              <th className="px-4 py-2 border-r border-white/10">Motorista</th>
                              <th className="px-4 py-2 border-r border-white/10">Origem / Destino</th>
                              <th className="px-4 py-2 border-r border-white/10 text-right">Valor Frete</th>
                              <th className="px-4 py-2 border-r border-white/10 text-right bg-blue-700">Comissão (12%)</th>
                              <th className="px-4 py-2 text-center">Ações</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-sky-100">
                            {tFreights.length > 0 ? tFreights.map(f => (
                              <tr key={f.id} className="hover:bg-sky-50/50 transition-all group">
                                <td className="px-4 py-1.5 font-bold text-slate-500">{f.data}</td>
                                <td className="px-4 py-1.5 font-black text-blue-600 italic">{f.cte}</td>
                                <td className="px-4 py-1.5 font-medium text-slate-700 uppercase">{f.motorista || '---'}</td>
                                <td className="px-4 py-1.5 text-[9px] text-slate-400 font-bold uppercase truncate max-w-[150px]">
                                   {f.origem} <i className="fas fa-arrow-right mx-1 text-[7px]"></i> {f.destino}
                                </td>
                                <td className="px-4 py-1.5 font-black text-slate-900 text-right">{formatCurrency(f.valor)}</td>
                                <td className="px-4 py-1.5 font-black text-blue-700 text-right bg-blue-50/30">{formatCurrency((f.valor || 0) * 0.12)}</td>
                                <td className="px-4 py-1.5 text-center">
                                  <button onClick={() => setEditingFreight(f)} className="w-6 h-6 flex items-center justify-center rounded-lg text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm border border-sky-100 mx-auto"><i className="fas fa-edit text-[9px]"></i></button>
                                </td>
                              </tr>
                            )) : <tr><td colSpan={7} className="py-12 text-center text-slate-300 font-bold uppercase italic text-[10px]">Sem fretes para este período</td></tr>}
                          </tbody>
                          {tFreights.length > 0 && (
                            <tfoot className="bg-slate-50 border-t-2 border-sky-100">
                              <tr>
                                <td colSpan={4} className="px-4 py-2 text-[10px] font-black text-slate-500 uppercase italic">Totais Acumulados</td>
                                <td className="px-4 py-2 text-right font-black text-slate-900">{formatCurrency(totalFreightValue)}</td>
                                <td className="px-4 py-2 text-right font-black text-emerald-600 bg-emerald-50/50">{formatCurrency(totalCommissionValue)}</td>
                                <td></td>
                              </tr>
                            </tfoot>
                          )}
                        </table>
                      </div>
                    </div>
                  )}

                  {currentTab === 'abastecimentos' && (
                    <div className="overflow-x-auto rounded-lg border border-sky-100 bg-white shadow-sm">
                      <table className="w-full text-left text-[10px] whitespace-nowrap">
                        <thead className="bg-[#0099ff] text-white font-black uppercase tracking-tighter">
                          <tr>
                            <th className="px-4 py-2 border-r border-white/10">Data</th>
                            <th className="px-4 py-2 border-r border-white/10">Posto</th>
                            <th className="px-4 py-2 border-r border-white/10 text-center">Diesel (L)</th>
                            <th className="px-4 py-2 border-r border-white/10 text-center">Preço/L</th>
                            <th className="px-4 py-2 border-r border-white/10 text-center">Arla (L)</th>
                            <th className="px-4 py-2 border-r border-white/10 text-center">Pagem.</th>
                            <th className="px-4 py-2 text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-sky-100">
                          {tFuelings.length > 0 ? tFuelings.map(fuel => (
                            <tr key={fuel.id} className="hover:bg-blue-50/50 transition-all">
                              <td className="px-4 py-2 font-bold text-slate-500">{fuel.data}</td>
                              <td className="px-4 py-2 font-black text-slate-700 uppercase italic truncate max-w-[120px]">{fuel.posto || 'Não Inf.'}</td>
                              <td className="px-4 py-2 text-center font-bold text-blue-600">{fuel.litros?.toFixed(2)}</td>
                              <td className="px-4 py-2 text-center text-slate-400">R$ {fuel.precoLitro?.toFixed(3)}</td>
                              <td className="px-4 py-2 text-center font-bold text-emerald-600">{fuel.litrosArla || '0.00'}</td>
                              <td className="px-4 py-2 text-center">
                                <span className="text-[8px] font-black px-2 py-0.5 bg-slate-100 rounded border border-slate-200 uppercase text-slate-500">{fuel.formaPagamento || '---'}</span>
                              </td>
                              <td className="px-4 py-2 font-black text-slate-900 text-right">{formatCurrency(fuel.valor)}</td>
                            </tr>
                          )) : <tr><td colSpan={7} className="py-8 text-center text-slate-300 font-bold uppercase italic text-[9px]">Nenhum abastecimento no período</td></tr>}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {currentTab === 'pedagios' && (
                    <div className="overflow-x-auto rounded-lg border border-sky-100 bg-white shadow-sm">
                      <table className="w-full text-left text-[10px] whitespace-nowrap">
                        <thead className="bg-[#f59e0b] text-white font-black uppercase tracking-tighter">
                          <tr>
                            <th className="px-4 py-2 border-r border-white/10">Data</th>
                            <th className="px-4 py-2 border-r border-white/10">Local/Praça</th>
                            <th className="px-4 py-2 border-r border-white/10 text-center">Motorista</th>
                            <th className="px-4 py-2 border-r border-white/10 text-center">Pagamento</th>
                            <th className="px-4 py-2 text-right">Valor</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-sky-100">
                          {tTolls.length > 0 ? tTolls.map(toll => (
                            <tr key={toll.id} className="hover:bg-amber-50/50 transition-all">
                              <td className="px-4 py-2 font-bold text-slate-500">{toll.data}</td>
                              <td className="px-4 py-2 font-black text-slate-700 uppercase italic truncate max-w-[200px]">{toll.local || toll.descricao || 'Praça não inf.'}</td>
                              <td className="px-4 py-2 text-center font-bold text-slate-600">{toll.motorista || '---'}</td>
                              <td className="px-4 py-2 text-center">
                                <span className="text-[8px] font-black px-2 py-0.5 bg-slate-100 rounded border border-slate-200 uppercase text-slate-500">{toll.formaPagamento || 'TAG'}</span>
                              </td>
                              <td className="px-4 py-2 font-black text-slate-900 text-right">{formatCurrency(toll.valor)}</td>
                            </tr>
                          )) : <tr><td colSpan={5} className="py-8 text-center text-slate-300 font-bold uppercase italic text-[9px]">Nenhum pedágio no período</td></tr>}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {currentTab === 'acertos' && (
                    <div className="space-y-4">
                      <button 
                        onClick={() => handleOpenSettlement(truck.placa)}
                        className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-black uppercase text-[10px] rounded-lg shadow-sm transition-all active:scale-95 flex items-center justify-center gap-2"
                      >
                        <i className="fas fa-plus"></i> Novo Acerto Oficial
                      </button>

                      {tSettlements.map(s => {
                        const tollsInSettle = getTollsInPeriod(truck.placa, s.periodoInicio, s.periodoFim);
                        const totalSettleTolls = tollsInSettle.reduce((acc, t) => acc + (t.valor || 0), 0);
                        const totalKm = (s.kmFinal || 0) - (s.kmInicial || 0);
                        const settlementFreights = getFreightsInPeriod(truck.placa, s.motorista, s.periodoInicio, s.periodoFim);

                        return (
                        <div key={s.id} className="bg-white border-2 border-blue-500/40 rounded-xl overflow-hidden shadow-md animate-in zoom-in-95 duration-200">
                          <div className="p-5">
                            <div className="flex justify-between items-start">
                              <div className="text-left">
                                <span className="text-[10px] font-black text-blue-700 bg-blue-50 px-3 py-1 rounded-md border border-blue-100 mb-2 inline-block uppercase tracking-tighter">
                                  ACERTO EM {s.data}
                                </span>
                                <h5 className="font-black text-slate-800 uppercase italic text-lg leading-none mb-1">{s.motorista}</h5>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                  PERÍODO: {s.periodoInicio} ATÉ {s.periodoFim}
                                </p>
                                {s.kmInicial !== undefined && (
                                  <p className="text-[8px] font-black text-blue-600 uppercase tracking-tighter mt-1">
                                    KM: {s.kmInicial.toLocaleString()} → {s.kmFinal?.toLocaleString()} ({totalKm > 0 ? totalKm.toLocaleString() : '---'} KM)
                                  </p>
                                )}
                              </div>
                              <div className="flex gap-2">
                                <button 
                                  onClick={(e) => { e.stopPropagation(); handleOpenSettlement(truck.placa, s); }} 
                                  className="w-9 h-9 flex items-center justify-center rounded-lg border border-blue-200 text-blue-500 bg-white hover:bg-blue-50 transition-all shadow-sm"
                                  title="Editar"
                                >
                                  <i className="fas fa-edit text-xs"></i>
                                </button>
                                <button 
                                  onClick={(e) => { e.stopPropagation(); onDeleteSettlement(s.id); }} 
                                  className="w-9 h-9 flex items-center justify-center rounded-lg bg-rose-500 text-white hover:bg-rose-600 transition-all shadow-md active:scale-90"
                                  title="Excluir"
                                >
                                  <i className="fas fa-trash-alt text-xs"></i>
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-5 gap-1 border-t border-slate-50 pt-5 mt-4 text-center">
                              <div>
                                <p className="text-[8px] font-black text-slate-400 uppercase mb-1">Comissão</p>
                                <span className="text-[10px] font-black text-slate-700">{formatCurrency(s.valorComissao)}</span>
                              </div>
                              <div>
                                <p className="text-[8px] font-black text-orange-500 uppercase mb-1">Pedágio</p>
                                <span className="text-[10px] font-black text-orange-600">{formatCurrency(totalSettleTolls)}</span>
                              </div>
                              <div>
                                <p className="text-[8px] font-black text-blue-500 uppercase mb-1">Vales (+)</p>
                                <span className="text-[10px] font-black text-blue-600">{formatCurrency(s.vale)}</span>
                              </div>
                              <div>
                                <p className="text-[8px] font-black text-rose-500 uppercase mb-1">Despesas (-)</p>
                                <span className="text-[10px] font-black text-rose-600">{formatCurrency(s.despesas)}</span>
                              </div>
                              <div className="border-l border-slate-100 pl-1">
                                <p className="text-[8px] font-black text-emerald-500 uppercase mb-1">Total</p>
                                <span className="text-[11px] font-black text-emerald-600 italic tracking-tighter">{formatCurrency(s.valorTotal)}</span>
                              </div>
                            </div>

                            <div className="mt-5 p-3 bg-slate-50/80 rounded-lg border border-slate-100 text-left">
                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 border-b border-slate-200 pb-1 italic">Fretes no Período do Acerto</p>
                              <div className="space-y-1">
                                {settlementFreights.map(f => (
                                  <div key={f.id} className="flex justify-between text-[10px] font-bold text-slate-600">
                                    <span className="uppercase">{f.data} - {f.cte}</span>
                                    <span className="font-black text-slate-800">{formatCurrency(f.valor)}</span>
                                  </div>
                                ))}
                                {settlementFreights.length === 0 && (
                                  <p className="text-[9px] text-slate-300 italic font-medium">Nenhum frete no intervalo deste acerto.</p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      )})}

                      {tSettlements.length === 0 && (
                        <div className="py-12 text-center text-slate-300 font-bold uppercase italic tracking-widest text-[10px] bg-white rounded-xl border border-dashed border-sky-100">
                          Nenhum acerto oficial realizado para esta placa
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SettlementManager;
