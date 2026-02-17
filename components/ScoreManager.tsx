
import React, { useState, useMemo } from 'react';
import { Driver, DriverScore } from '../types';
import ScoreForm from './ScoreForm';

interface ScoreManagerProps {
  scores: DriverScore[];
  drivers: Driver[];
  onSave: (score: DriverScore) => void;
  onDelete: (id: string) => void;
}

const ScoreManager: React.FC<ScoreManagerProps> = ({ scores, drivers, onSave, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingScore, setEditingScore] = useState<DriverScore | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedDrivers, setExpandedDrivers] = useState<string[]>([]);

  const filteredDrivers = useMemo(() => {
    return drivers
      .filter(d => d.nome.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => a.nome.localeCompare(b.nome));
  }, [drivers, searchTerm]);
  
  const toggleDriver = (id: string) => setExpandedDrivers(prev => 
    prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]
  );

  const handleAddNew = () => { 
    setEditingScore(null); 
    setIsModalOpen(true); 
  };

  const handleEdit = (e: React.MouseEvent, score: DriverScore) => { 
    e.stopPropagation(); 
    setEditingScore(score); 
    setIsModalOpen(true); 
  };

  const checkIsBlocked = (obs?: string) => {
    if (!obs) return false;
    return obs.toLowerCase().includes('bloqueado');
  };

  const formatGrade = (grade: string, points?: number) => {
    const colors: Record<string, string> = { 
      'Azul': 'bg-blue-600 text-white border-blue-700 shadow-blue-200', 
      'Verde': 'bg-emerald-600 text-white border-emerald-700 shadow-emerald-200', 
      'Amarela': 'bg-amber-400 text-black border-amber-500 shadow-amber-100', 
      'Vermelha': 'bg-rose-600 text-white border-rose-700 shadow-rose-200', 
      'Preta': 'bg-slate-900 text-white border-black shadow-slate-300' 
    };
    return (
      <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase border shadow-sm ${colors[grade] || ''}`}>
        {grade} {points !== undefined && `(${points} pts)`}
      </span>
    );
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500 pb-10 text-left">
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl border-2 border-sky-200">
            <div className="px-6 py-4 border-b border-sky-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-black text-slate-800 uppercase italic">Registro de Pontos</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 p-2"><i className="fas fa-times text-lg"></i></button>
            </div>
            <div className="p-6">
              <ScoreForm drivers={drivers} initialData={editingScore || undefined} onSuccess={(s) => { onSave(s); setIsModalOpen(false); }} />
            </div>
          </div>
        </div>
      )}

      {/* Header Compacto - Standardized */}
      <div className="bg-[#162a64] text-white p-4 rounded-2xl shadow-xl border border-sky-400/20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/10 shrink-0">
             <i className="fas fa-star text-cyan-400 text-lg"></i>
          </div>
          <div className="text-left">
            <h1 className="text-lg font-black tracking-tight font-montserrat italic uppercase leading-none">Pontuação</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleAddNew} className="bg-cyan-500 text-white font-black px-4 py-2 rounded-lg hover:bg-cyan-400 active:scale-95 transition-all text-[9px] uppercase tracking-widest shadow-lg">Nova Pontuação</button>
        </div>
      </div>

      <div className="relative max-w-sm">
        <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
        <input type="text" placeholder="Pesquisar condutor..." className="w-full pl-10 pr-4 py-2 bg-white border border-sky-200 rounded-xl text-xs outline-none focus:border-blue-400 transition-all font-medium text-black shadow-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
      </div>

      <div className="space-y-2">
        {filteredDrivers.map(driver => {
          const dScores = scores.filter(s => s.driverId === driver.id).sort((a, b) => {
            const parse = (s: string) => { const [d,m,y] = s.split('/').map(Number); return new Date(y,m-1,d).getTime(); };
            return parse(b.date) - parse(a.date);
          });
          const isExpanded = expandedDrivers.includes(driver.id);
          const latest = dScores.length > 0 ? dScores[0] : null;
          const isLatestBlocked = checkIsBlocked(latest?.observacoes);
          const hasScores = dScores.length > 0;

          return (
            <div key={driver.id} className={`rounded-xl shadow-sm border-2 overflow-hidden transition-all ${hasScores && isLatestBlocked ? 'bg-red-50 border-red-500 ring-1 ring-red-200' : 'bg-white border-blue-500/40'}`}>
              <div onClick={() => toggleDriver(driver.id)} className={`p-3 px-5 flex items-center justify-between cursor-pointer transition-colors ${hasScores && isLatestBlocked ? 'hover:bg-red-100/50' : 'hover:bg-emerald-50/30'}`}>
                <div className="flex items-center gap-4">
                  <i className={`fas fa-chevron-right text-slate-300 text-[10px] transition-transform ${isExpanded ? 'rotate-90' : ''}`}></i>
                  <div>
                    <h4 className={`text-sm font-black uppercase italic tracking-tighter leading-none ${hasScores && isLatestBlocked ? 'text-red-700' : 'text-slate-800'}`}>
                      {driver.nome} 
                      {hasScores && (
                        isLatestBlocked ? (
                          <span className="text-[8px] ml-2 font-black px-1.5 py-0.5 bg-red-600 text-white rounded shadow-sm border border-red-700 animate-pulse uppercase">
                            BLOQUEADO
                          </span>
                        ) : (
                          <span className="text-[8px] ml-2 font-black px-1.5 py-0.5 bg-emerald-600 text-white rounded shadow-sm border border-emerald-700 uppercase">
                            LIBERADO
                          </span>
                        )
                      )}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{dScores.length} Registros</p>
                      {hasScores && (
                        <>
                          <span className="text-slate-200 text-[10px]">•</span>
                          <p className={`text-[8px] font-bold uppercase tracking-widest ${isLatestBlocked ? 'text-red-600' : 'text-emerald-600'}`}>
                            Status: {isLatestBlocked ? 'BLOQUEADO' : 'LIBERADO'}
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                {latest && (
                  <div className="text-right flex flex-col items-end gap-1">
                    <p className={`text-[7px] font-black uppercase tracking-tighter leading-none ${isLatestBlocked ? 'text-red-400' : 'text-slate-400'}`}>
                      Última Consulta: <span className={isLatestBlocked ? 'text-red-600' : 'text-blue-600'}>{latest.date}</span>
                    </p>
                    <div className="flex items-center gap-2">
                      {formatGrade(latest.grade, latest.points)}
                    </div>
                  </div>
                )}
              </div>

              {isExpanded && (
                <div className={`p-4 pt-0 border-t animate-in slide-in-from-top-2 duration-300 ${hasScores && isLatestBlocked ? 'border-red-200 bg-red-50/20' : 'border-emerald-50 bg-emerald-50/10'}`}>
                  <div className="mt-3 space-y-2">
                    {dScores.map(s => {
                      const isItemBlocked = checkIsBlocked(s.observacoes);
                      return (
                        <div key={s.id} className={`p-3 rounded-lg border flex flex-col gap-2 shadow-sm group transition-all ${isItemBlocked ? 'bg-red-50 border-red-500' : 'bg-white border-emerald-100'}`}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="text-left">
                                <p className={`text-[9px] font-black uppercase mb-0.5 tracking-tighter ${isItemBlocked ? 'text-red-400' : 'text-slate-400'}`}>Data Consulta</p>
                                <p className={`text-xs font-black ${isItemBlocked ? 'text-red-700' : 'text-slate-700'}`}>{s.date}</p>
                              </div>
                              <div className={`h-8 w-px mx-1 ${isItemBlocked ? 'bg-red-200' : 'bg-emerald-100'}`}></div>
                              <div className="text-left">
                                <p className={`text-[9px] font-black uppercase mb-0.5 tracking-tighter ${isItemBlocked ? 'text-red-400' : 'text-emerald-400'}`}>Status</p>
                                <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${isItemBlocked ? 'bg-red-600 text-white border-red-700' : 'bg-emerald-600 text-white border-emerald-700'}`}>
                                  {isItemBlocked ? 'Bloqueado' : 'Liberado'}
                                </span>
                              </div>
                              <div className="text-left">
                                <p className={`text-[9px] font-black uppercase mb-0.5 tracking-tighter ${isItemBlocked ? 'text-red-400' : 'text-emerald-400'}`}>Faixa e Pontuação</p>
                                <div className="flex items-center gap-2">
                                  {formatGrade(s.grade)}
                                  <span className={`font-black text-xs ${isItemBlocked ? 'text-red-600' : 'text-blue-600'}`}>{s.points} pts</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 transition-all">
                              <button 
                                onClick={(e) => handleEdit(e, s)} 
                                className={`w-8 h-8 flex items-center justify-center rounded-lg border transition-all shadow-sm ${isItemBlocked ? 'text-red-600 bg-white border-red-200 hover:bg-red-600 hover:text-white' : 'text-blue-600 bg-white border-sky-100 hover:bg-blue-600 hover:text-white'}`}
                              >
                                <i className="fas fa-edit text-[10px]"></i>
                              </button>
                              <button 
                                onClick={(e) => { e.stopPropagation(); onDelete(s.id); }} 
                                className={`w-8 h-8 flex items-center justify-center rounded-lg border transition-all shadow-sm ${isItemBlocked ? 'text-red-600 bg-white border-red-200 hover:bg-red-600 hover:text-white' : 'text-rose-500 bg-white border-sky-100 hover:bg-rose-500 hover:text-white'}`}
                              >
                                <i className="fas fa-trash-alt text-[10px]"></i>
                              </button>
                            </div>
                          </div>
                          {s.observacoes && (
                            <div className={`mt-1 p-2 rounded-md border-l-4 text-left ${isItemBlocked ? 'bg-red-100 border-red-600' : 'bg-slate-50 border-slate-300'}`}>
                              <p className={`text-[8px] font-black uppercase mb-1 tracking-widest ${isItemBlocked ? 'text-red-600' : 'text-slate-400'}`}>
                                {isItemBlocked ? '⚠️ MOTIVO DO BLOQUEIO:' : 'OBSERVAÇÃO / DESCRIÇÃO:'}
                              </p>
                              <p className={`text-[10px] font-bold leading-tight ${isItemBlocked ? 'text-red-900 italic font-black' : 'text-slate-600'}`}>
                                {s.observacoes}
                              </p>
                            </div>
                          )}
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
    </div>
  );
};

export default ScoreManager;
