
import React, { useState } from 'react';
import { Driver, FinancialRecord, Truck } from '../types';
import FinancialForm from './FinancialForm';

interface ExpenseByDriverManagerProps {
  drivers: Driver[];
  trucks: Truck[];
  financials: FinancialRecord[];
  onSave?: (record: FinancialRecord) => void;
  onDelete?: (id: string) => void;
}

const ExpenseByDriverManager: React.FC<ExpenseByDriverManagerProps> = ({ drivers, trucks, financials, onSave, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedDrivers, setExpandedDrivers] = useState<string[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeDriverForModal, setActiveDriverForModal] = useState<string | null>(null);
  const [editingRecord, setEditingRecord] = useState<FinancialRecord | null>(null);

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const toggleDriver = (id: string) => {
    setExpandedDrivers(prev => 
      prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]
    );
  };

  const handleOpenModal = (driverName: string, record?: FinancialRecord) => {
    setActiveDriverForModal(driverName);
    setEditingRecord(record || null);
    setIsModalOpen(true);
  };

  const handleFormSuccess = (record: FinancialRecord) => {
    if (onSave) onSave(record);
    setIsModalOpen(false);
    setEditingRecord(null);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete(id);
    }
  };

  const filteredDrivers = drivers.filter(d => 
    d.nome.toLowerCase().includes(searchTerm.toLowerCase()) && d.status === 'Ativo'
  ).sort((a, b) => a.nome.localeCompare(b.nome));

  const relevantRecords = financials.filter(f => f.categoria === 'despesas' || f.categoria === 'multas');

  return (
    <div className="space-y-4 animate-in fade-in duration-500 pb-10 w-full text-left">
      
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border-2 border-sky-200">
            <div className="px-6 py-4 border-b border-sky-100 bg-slate-50 flex justify-between items-center">
              <div>
                <h2 className="text-lg font-black text-slate-800">Lançamento</h2>
                <p className="text-[10px] font-bold text-blue-600 uppercase">Motorista: {activeDriverForModal}</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><i className="fas fa-times"></i></button>
            </div>
            <div className="p-6">
              <FinancialForm 
                category="despesas" 
                trucks={trucks} 
                motoristaPadrao={activeDriverForModal || ''}
                initialData={editingRecord || undefined}
                onSuccess={handleFormSuccess}
              />
            </div>
          </div>
        </div>
      )}

      {/* Header Compacto */}
      <div className="bg-[#162a64] text-white p-4 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 border border-sky-400/20">
        <div className="flex items-center gap-4">
          <div className="bg-white/10 p-2.5 rounded-xl border border-white/10 backdrop-blur-xl shrink-0">
             <i className="fas fa-file-invoice-dollar text-cyan-400 text-lg"></i>
          </div>
          <div>
            <h1 className="text-lg font-black font-montserrat italic uppercase leading-none">Despesas</h1>
          </div>
        </div>
      </div>

      <div className="relative group max-w-sm">
        <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
        <input 
          type="text" 
          placeholder="Buscar motorista..." 
          className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none shadow-sm focus:border-blue-400 font-medium text-slate-700"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        {filteredDrivers.map(driver => {
          const isExpanded = expandedDrivers.includes(driver.id);
          const driverExpenses = relevantRecords.filter(f => f.motorista === driver.nome);
          const totalDriver = driverExpenses.reduce((acc, f) => acc + f.valor, 0);

          return (
            <div key={driver.id} className="bg-white rounded-xl shadow-sm border-2 border-blue-500/40 overflow-hidden transition-all duration-300">
              <div 
                onClick={() => toggleDriver(driver.id)}
                className="p-3 px-5 flex items-center justify-between cursor-pointer hover:bg-sky-50/40 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <i className={`fas fa-chevron-right text-slate-300 text-[10px] transition-transform duration-300 ${isExpanded ? 'rotate-90' : ''}`}></i>
                  <div className="text-left">
                    <h4 className="text-base font-black text-slate-800 uppercase italic leading-none">{driver.nome}</h4>
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{driverExpenses.length} lançamentos</p>
                  </div>
                </div>
                <div className="text-right">
                   <span className="text-rose-600 font-black text-sm tracking-tighter">{formatCurrency(totalDriver)}</span>
                </div>
              </div>

              {isExpanded && (
                <div className="p-5 pt-0 border-t border-sky-50 bg-white/50 animate-in slide-in-from-top-2 duration-300">
                  <div className="mt-4 flex justify-between items-center mb-4">
                    <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Extrato da Pasta</h4>
                    <button 
                      onClick={() => handleOpenModal(driver.nome)}
                      className="bg-blue-600 text-white px-4 py-1.5 rounded-lg font-black uppercase tracking-widest text-[9px] hover:bg-blue-700 transition-all shadow-md active:scale-95 flex items-center gap-2"
                    >
                      <i className="fas fa-plus"></i> Novo Lançamento
                    </button>
                  </div>

                  <div className="bg-white rounded-xl border border-sky-100 overflow-hidden shadow-lg">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-[10px] whitespace-nowrap">
                        <thead className="bg-slate-50/80 text-slate-500 font-black uppercase tracking-widest border-b border-sky-100">
                          <tr>
                            <th className="px-5 py-2">Data</th>
                            <th className="px-5 py-2">Placa</th>
                            <th className="px-5 py-2">Descrição</th>
                            <th className="px-5 py-2 text-right">Total</th>
                            <th className="px-5 py-2 text-center">Excluir</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {driverExpenses.map(f => (
                            <tr key={f.id} className="hover:bg-sky-50/40 transition-colors">
                              <td className="px-5 py-1.5 text-slate-500 font-bold">{f.data}</td>
                              <td className="px-5 py-1.5 text-slate-900 font-black tracking-tight">{f.veiculo || '---'}</td>
                              <td className="px-5 py-1.5 text-slate-700 font-medium truncate max-w-[180px]">
                                <span className={f.categoria === 'multas' ? 'font-bold text-rose-600' : ''}>{f.descricao}</span>
                              </td>
                              <td className={`px-5 py-1.5 text-right font-black ${f.categoria === 'multas' ? 'text-rose-600' : 'text-red-600'}`}>
                                {formatCurrency(f.valor)}
                              </td>
                              <td className="px-5 py-1.5 text-center">
                                <button onClick={(e) => handleDelete(e, f.id)} className="w-7 h-7 flex items-center justify-center rounded-lg text-rose-500 hover:bg-rose-500 hover:text-white transition-all border border-sky-100"><i className="fas fa-trash-alt text-[10px]"></i></button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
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

export default ExpenseByDriverManager;
