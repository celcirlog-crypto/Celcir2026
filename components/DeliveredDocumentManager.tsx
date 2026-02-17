
import React, { useState } from 'react';
import { Driver, Truck, DeliveredDocument } from '../types';
import DeliveredDocumentForm from './DeliveredDocumentForm';

interface DeliveredDocumentManagerProps {
  documents: DeliveredDocument[];
  drivers: Driver[];
  trucks: Truck[];
  onSave: (doc: DeliveredDocument) => void;
  onDelete: (id: string) => void;
}

const DeliveredDocumentManager: React.FC<DeliveredDocumentManagerProps> = ({ documents, drivers, trucks, onSave, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<DeliveredDocument | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedPlacas, setExpandedPlacas] = useState<string[]>([]);

  const filteredTrucks = trucks.filter(t => 
    t.placa.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const togglePlaca = (placa: string) => {
    setExpandedPlacas(prev => 
      prev.includes(placa) ? prev.filter(p => p !== placa) : [...prev, placa]
    );
  };

  const handleAddNew = () => {
    setEditingDoc(null);
    setIsModalOpen(true);
  };

  const handleEdit = (e: React.MouseEvent, doc: DeliveredDocument) => {
    e.stopPropagation();
    setEditingDoc(doc);
    setIsModalOpen(true);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if(confirm('Excluir este registro permanentemente?')) onDelete(id);
  };

  const renderStatus = (status: string) => {
    const isDelivered = status === 'Entregou';
    return (
      <span className={`px-2 py-0.5 rounded-[4px] text-[8px] font-black uppercase border ${
        isDelivered 
          ? 'bg-emerald-100 text-emerald-700 border-emerald-200' 
          : 'bg-rose-100 text-rose-700 border-rose-200'
      }`}>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500 pb-10 w-full text-left">
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
          <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden border-2 border-sky-200">
            <div className="px-6 py-4 border-b border-sky-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-black text-slate-800 uppercase italic">
                {editingDoc ? 'Editar Registro' : 'Novo Registro'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 p-2"><i className="fas fa-times"></i></button>
            </div>
            <div className="p-6">
              <DeliveredDocumentForm 
                drivers={drivers} 
                trucks={trucks}
                initialData={editingDoc || undefined} 
                onSuccess={(d) => { onSave(d); setIsModalOpen(false); }} 
              />
            </div>
          </div>
        </div>
      )}

      {/* Header Compacto - Padronizado com Pedágio e outros */}
      <div className="bg-[#162a64] text-white p-4 rounded-2xl shadow-xl border border-sky-400/20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/10 shrink-0">
             <i className="fas fa-file-lines text-cyan-400 text-lg"></i>
          </div>
          <div className="text-left">
            <h1 className="text-lg font-black tracking-tight font-montserrat italic uppercase leading-none">Documentos Entregues</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => window.location.reload()} className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-lg border border-white/10 transition-all flex items-center justify-center"><i className="fas fa-rotate text-cyan-400 text-xs"></i></button>
          <button onClick={handleAddNew} className="bg-cyan-500 text-white font-black px-4 py-2 rounded-lg hover:bg-cyan-400 active:scale-95 transition-all text-[9px] uppercase tracking-widest">Novo</button>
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
        {filteredTrucks.map(truck => {
          const truckDocs = documents.filter(d => d.placa === truck.placa);
          const isExpanded = expandedPlacas.includes(truck.placa);
          return (
            <div key={truck.id} className="bg-white rounded-xl shadow-sm border-2 border-blue-500/40 overflow-hidden transition-all">
              <div 
                onClick={() => togglePlaca(truck.placa)}
                className="p-3 px-5 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <i className={`fas fa-chevron-right text-slate-300 text-[10px] transition-transform duration-300 ${isExpanded ? 'rotate-90' : ''}`}></i>
                  <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center border border-blue-100">
                    <i className="fas fa-truck-moving text-xs"></i>
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-800 uppercase italic leading-none">{truck.placa}</h4>
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">{truckDocs.length} Registros</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-black text-blue-700 italic">{truckDocs.length > 0 ? truckDocs[truckDocs.length-1].dataEntregaCheckList : 'Pendente'}</span>
                </div>
              </div>

              {isExpanded && (
                <div className="p-4 pt-0 border-t border-slate-50 bg-slate-50/20">
                  <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
                    <table className="w-full text-left text-[10px] whitespace-nowrap">
                      <thead className="bg-[#0099ff] text-white font-black uppercase">
                        <tr>
                          <th className="px-4 py-2">Motorista</th>
                          <th className="px-4 py-2">Data</th>
                          <th className="px-4 py-2 text-center">C. List</th>
                          <th className="px-4 py-2 text-center">Diário</th>
                          <th className="px-4 py-2 text-center">Acerto</th>
                          <th className="px-4 py-2 text-center">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {truckDocs.map(doc => (
                          <tr key={doc.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-4 py-1.5 font-bold text-slate-700 uppercase">{doc.motorista}</td>
                            <td className="px-4 py-1.5 font-black text-blue-600 italic">{doc.dataEntregaCheckList || '---'}</td>
                            <td className="px-4 py-1.5 text-center">{renderStatus(doc.checkListStatus)}</td>
                            <td className="px-4 py-1.5 text-center">{renderStatus(doc.diarioBordoStatus)}</td>
                            <td className="px-4 py-1.5 text-center">{renderStatus(doc.acertoStatus)}</td>
                            <td className="px-4 py-1.5 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <button onClick={(e) => handleEdit(e, doc)} className="w-6 h-6 flex items-center justify-center rounded-lg text-blue-600 bg-blue-50 border border-sky-100 hover:bg-blue-600 hover:text-white transition-all"><i className="fas fa-edit text-[9px]"></i></button>
                                <button onClick={(e) => handleDelete(e, doc.id)} className="w-6 h-6 flex items-center justify-center rounded-lg text-rose-500 bg-rose-50 border border-sky-100 hover:bg-rose-500 hover:text-white transition-all"><i className="fas fa-trash-alt text-[9px]"></i></button>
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

export default DeliveredDocumentManager;
