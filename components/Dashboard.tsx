
import React, { useMemo, useState } from 'react';
import { FreightRecord, FinancialRecord } from '../types';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

interface DashboardProps {
  freights: FreightRecord[];
  financials: FinancialRecord[];
  driverCount: number;
  truckCount: number;
  trailerCount: number;
  courseAlerts?: any[];
  fleetAlerts?: any[];
  isOnline?: boolean;
  isSyncing?: boolean;
  onRefresh?: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  freights, 
  financials, 
  driverCount, 
  truckCount, 
  trailerCount,
  courseAlerts = [],
  fleetAlerts = [],
  isOnline = true,
  isSyncing = false,
  onRefresh
}) => {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

  const [startDate, setStartDate] = useState(firstDay);
  const [endDate, setEndDate] = useState(lastDay);
  
  const [showFaturamento, setShowFaturamento] = useState(true);
  const [showAbastecimento, setShowAbastecimento] = useState(true);
  const [showMultas, setShowMultas] = useState(true);
  const [showPedagio, setShowPedagio] = useState(true);
  const [showAcertos, setShowAcertos] = useState(true); 
  const [showSider, setShowSider] = useState(true);
  const [showComparativo, setShowComparativo] = useState(true);

  const monthAbbr = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const parseDate = (dateStr: string) => {
    if (!dateStr) return 0;
    if (dateStr.includes('/')) {
      const [d, m, y] = dateStr.split('/').map(Number);
      return new Date(y, m - 1, d).getTime();
    }
    return new Date(dateStr).getTime();
  };

  const stats = useMemo(() => {
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();

    const filteredFreights = freights.filter(f => {
      const fTime = parseDate(f.data);
      return fTime >= start && fTime <= end;
    });

    const filteredFinancials = financials.filter(f => {
      const fTime = parseDate(f.data);
      return fTime >= start && fTime <= end;
    });

    const revenue = filteredFreights.reduce((acc, c) => acc + (c.valor || 0), 0);
    const revSider = filteredFreights.filter(f => f.type === 'sider').reduce((acc, c) => acc + (c.valor || 0), 0);
    const revCamara = filteredFreights.filter(f => f.type === 'camara').reduce((acc, c) => acc + (c.valor || 0), 0);
    
    const costFuel = filteredFinancials.filter(f => f.categoria === 'combustivel').reduce((acc, c) => acc + (c.valor || 0), 0);
    const costFines = filteredFinancials.filter(f => f.categoria === 'multas').reduce((acc, f) => acc + (f.valor || 0), 0);
    const costTolls = filteredFinancials.filter(f => f.categoria === 'pedagio').reduce((acc, f) => acc + (f.valor || 0), 0);
    const costAcertos = filteredFinancials.filter(f => f.categoria === 'vales').reduce((acc, f) => acc + (f.valor || 0), 0);
    
    const targetYear = new Date(endDate).getFullYear().toString();
    const chartData = monthAbbr.map((abbr, index) => {
      const mNum = (index + 1).toString().padStart(2, '0');
      const mFreights = freights.filter(f => f.data?.includes(`/${mNum}/`) && f.data?.includes(targetYear));
      const mFinancials = financials.filter(f => f.data?.includes(`/${mNum}/`) && f.data?.includes(targetYear));
      
      const mFines = mFinancials.filter(f => f.categoria === 'multas').reduce((acc, f) => acc + (f.valor || 0), 0);
      const mTolls = mFinancials.filter(f => f.categoria === 'pedagio').reduce((acc, f) => acc + (f.valor || 0), 0);
      const mFuel = mFinancials.filter(f => f.categoria === 'combustivel').reduce((acc, f) => acc + (f.valor || 0), 0);
      const mAcertos = mFinancials.filter(f => f.categoria === 'vales').reduce((acc, f) => acc + (f.valor || 0), 0);
      
      return {
        name: abbr,
        Receita: mFreights.reduce((acc, f) => acc + (f.valor || 0), 0),
        Diesel: mFuel,
        Pedagio: mTolls,
        Multas: mFines,
        Acertos: mAcertos,
        CustoTotal: mFuel + mTolls + mFines + mAcertos
      };
    });

    return { revenue, revSider, revCamara, costFuel, costFines, costTolls, costAcertos, chartData };
  }, [freights, financials, startDate, endDate]);

  const VisibilityToggle = ({ show, onToggle }: { show: boolean, onToggle: () => void }) => (
    <button 
      onClick={(e) => { e.stopPropagation(); onToggle(); }} 
      className="w-5 h-5 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors border border-white/5"
    >
      <i className={`fas ${show ? 'fa-eye-slash' : 'fa-eye'} text-[8px]`}></i>
    </button>
  );

  const getCourseTypeColors = (type: string) => {
    const t = type?.toUpperCase();
    if (t === 'ASO') return 'border-cyan-400 text-white bg-cyan-600';
    if (t === 'TOXICOLOGICO') return 'border-purple-400 text-white bg-purple-600';
    if (t === 'DIRECAO') return 'border-emerald-400 text-white bg-emerald-600';
    if (t === 'CNH') return 'border-blue-400 text-white bg-blue-600';
    return 'border-slate-400 text-white bg-slate-600';
  };

  const renderHighlightedTitle = (title: string, sizeClass: string = "text-[10px]") => {
    if (title.includes(':')) {
      const parts = title.split(':');
      const label = parts[0].trim();
      const content = parts.slice(1).join(':').trim();
      return (
        <span className={`${sizeClass} font-black uppercase italic leading-tight`}>
          <span className="text-blue-600 mr-1">{label}:</span>
          <span className="text-slate-800">{content}</span>
        </span>
      );
    }
    return <span className={`${sizeClass} font-black text-slate-800 uppercase italic leading-tight`}>{title}</span>;
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500 max-w-full overflow-hidden">
      
      <div className="bg-[#162a64] rounded-2xl p-4 text-white shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4 border border-sky-400/20">
        <div>
          <h1 className="text-xl font-black italic uppercase font-montserrat tracking-tighter leading-none">
            CONTROLE <span className="text-cyan-400">GERENCIAL</span>
          </h1>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-col">
            <span className="text-[8px] font-black uppercase text-cyan-400/80 mb-1 ml-1">Início</span>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="bg-white/10 border border-white/20 rounded-lg px-3 py-1.5 text-[10px] font-black outline-none text-white focus:bg-white/20 transition-all" />
          </div>
          <div className="flex flex-col">
            <span className="text-[8px] font-black uppercase text-cyan-400/80 mb-1 ml-1">Fim</span>
            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="bg-white/10 border border-white/20 rounded-lg px-3 py-1.5 text-[10px] font-black outline-none text-white focus:bg-white/20 transition-all" />
          </div>
          <div className="flex flex-col justify-end pt-3">
            <button onClick={onRefresh} className="bg-cyan-500 hover:bg-cyan-400 text-white w-9 h-9 rounded-xl transition-all active:scale-90 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <i className={`fas fa-sync-alt text-sm ${isSyncing ? 'animate-spin' : ''}`}></i>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {[
          { label: 'Faturamento', val: stats.revenue, show: showFaturamento, set: setShowFaturamento, bg: 'bg-emerald-600', border: 'border-emerald-800', icon: 'fa-money-bill-trend-up' },
          { label: 'Combustível', val: stats.costFuel, show: showAbastecimento, set: setShowAbastecimento, bg: 'bg-amber-500', border: 'border-amber-700', icon: 'fa-gas-pump' },
          { label: 'Pedágio', val: stats.costTolls, show: showPedagio, set: setShowPedagio, bg: 'bg-orange-600', border: 'border-orange-800', icon: 'fa-road' },
          { label: 'Acertos', val: stats.costAcertos, show: showAcertos, set: setShowAcertos, bg: 'bg-violet-600', border: 'border-violet-800', icon: 'fa-hand-holding-dollar' },
          { label: 'Multas', val: stats.costFines, show: showMultas, set: setShowMultas, bg: 'bg-rose-600', border: 'border-rose-800', icon: 'fa-circle-exclamation' },
          { label: 'Rec. Sider', val: stats.revSider, show: showSider, set: setShowSider, bg: 'bg-indigo-600', border: 'border-indigo-800', icon: 'fa-truck' }
        ].map((card, i) => (
          <div key={i} className={`${card.bg} p-3 rounded-2xl text-white shadow-lg relative overflow-hidden group hover:scale-[1.02] transition-all border-b-2 ${card.border}`}>
            <div className="flex items-center justify-between relative z-10">
              <span className="text-[9px] font-black uppercase opacity-80 tracking-widest leading-none truncate pr-1">{card.label}</span>
              <VisibilityToggle show={card.show} onToggle={() => card.set(!card.show)} />
            </div>
            <h2 className="text-base font-extrabold font-montserrat tracking-tight mt-2 truncate relative z-10 leading-none">
              {card.show ? formatCurrency(card.val) : '••••••••'}
            </h2>
            <i className={`fas ${card.icon} absolute -right-2 -bottom-2 text-white/10 text-4xl rotate-12`}></i>
          </div>
        ))}
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-lg border-2 border-blue-500/40">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-black text-slate-800 uppercase italic tracking-tighter leading-none">Evolução Financeira</h3>
          <button onClick={() => setShowComparativo(!showComparativo)} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-all border border-slate-200 shadow-sm">
            <i className={`fas ${showComparativo ? 'fa-eye-slash' : 'fa-eye'} text-xs text-slate-600`}></i>
          </button>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats.chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorReceita" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#059669" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorDespesas" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#e11d48" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#e11d48" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{fontSize: 9, fontWeight: '900', fill: '#64748b'}} axisLine={false} tickLine={false} />
              <YAxis tick={{fontSize: 9, fontWeight: '700', fill: '#94a3b8'}} axisLine={false} tickLine={false} tickFormatter={(v) => showComparativo ? `R$ ${v / 1000}k` : '***'} />
              <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', padding: '10px'}} formatter={(value) => showComparativo ? formatCurrency(Number(value)) : '••••'} />
              <Legend iconType="circle" wrapperStyle={{ paddingTop: '15px', fontSize: '9px', fontWeight: '900', textTransform: 'uppercase' }} />
              <Area type="monotone" dataKey="Receita" stroke="#059669" fillOpacity={1} fill="url(#colorReceita)" name="Faturamento" strokeWidth={2} />
              <Area type="monotone" dataKey="CustoTotal" stroke="#e11d48" fillOpacity={1} fill="url(#colorDespesas)" name="Total Despesas" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-lg border-2 border-blue-500/40">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
               <div className="w-8 h-8 bg-rose-50 text-rose-600 rounded-lg flex items-center justify-center border border-rose-100"><i className="fas fa-file-contract text-sm"></i></div>
               <h4 className="text-sm font-black text-slate-800 uppercase italic tracking-tighter leading-none">Validade Frota</h4>
            </div>
            <span className="bg-rose-600 text-white px-2 py-0.5 rounded-full text-[8px] font-black">{fleetAlerts.length}</span>
          </div>
          <div className="space-y-2">
            {fleetAlerts.map((a, i) => {
              const isVencido = a.status === 'Vencido';
              return (
                <div key={i} className={`flex items-center justify-between p-2.5 rounded-xl border shadow-sm transition-all ${isVencido ? 'bg-rose-50 border-rose-200' : 'bg-amber-50 border-amber-200'}`}>
                  <div className="flex flex-col">
                    {renderHighlightedTitle(a.nome, "text-[11px]")}
                    <span className={`text-[10px] font-black mt-1 ${isVencido ? 'text-rose-600' : 'text-amber-600'}`}>{a.vencimento}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase text-white shadow-sm ${isVencido ? 'bg-rose-600' : 'bg-amber-500'}`}>{a.status}</span>
                </div>
              );
            })}
            {fleetAlerts.length === 0 && <p className="text-center text-[10px] text-slate-300 font-black py-4 uppercase">Frota em Conformidade</p>}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-lg border-2 border-blue-500/40">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
               <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center border border-blue-100"><i className="fas fa-graduation-cap text-sm"></i></div>
               <h4 className="text-sm font-black text-slate-800 uppercase italic tracking-tighter leading-none">Cursos e Exames</h4>
            </div>
            <span className="bg-blue-600 text-white px-2 py-0.5 rounded-full text-[8px] font-black">{courseAlerts.length}</span>
          </div>
          <div className="space-y-2">
            {courseAlerts.map((a, i) => {
              const isVencido = a.status === 'Vencido';
              return (
                <div key={i} className={`flex items-center justify-between p-2.5 rounded-xl border transition-all ${isVencido ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                       <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase border shadow-sm ${getCourseTypeColors(a.tipoItem)}`}>
                         {a.tipoItem}
                       </span>
                       {renderHighlightedTitle(a.nome, "text-[10px]")}
                    </div>
                    <span className={`text-[10px] font-black ${isVencido ? 'text-rose-600' : 'text-blue-600'}`}>{a.vencimento}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase text-white shadow-sm ${isVencido ? 'bg-rose-600' : 'bg-blue-600'}`}>{a.status}</span>
                </div>
              );
            })}
            {courseAlerts.length === 0 && <p className="text-center text-[10px] text-slate-300 font-black py-4 uppercase">Equipe em Conformidade</p>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-8">
        {[
          { label: 'Cavalos Mecânicos', val: truckCount, icon: 'fa-truck-front', bg: 'bg-slate-800', border: 'border-slate-950' },
          { label: 'Implementos', val: trailerCount, icon: 'fa-trailer', bg: 'bg-cyan-700', border: 'border-cyan-900' },
          { label: 'Condutores Ativos', val: driverCount, icon: 'fa-user-tie', bg: 'bg-purple-700', border: 'border-purple-900' }
        ].map((item, i) => (
          <div key={i} className={`flex items-center gap-3 p-3.5 ${item.bg} rounded-2xl border-b-4 ${item.border} shadow-lg transition-all hover:scale-[1.02] relative overflow-hidden group`}>
            <i className={`fas ${item.icon} absolute -right-2 -bottom-2 text-white/10 text-6xl rotate-12 transition-transform group-hover:scale-110`}></i>
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white text-base shadow-sm shrink-0 border border-white/20 relative z-10">
              <i className={`fas ${item.icon}`}></i>
            </div>
            <div className="flex-1 relative z-10">
              <p className="text-[9px] font-black text-white/70 uppercase tracking-widest leading-none mb-1.5">{item.label}</p>
              <h4 className="text-2xl font-extrabold font-montserrat tracking-tight leading-none text-white">{item.val}</h4>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
