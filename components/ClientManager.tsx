
import React, { useState, useMemo } from 'react';
import { Client } from '../types';
import ClientForm from './ClientForm';
import * as XLSX from 'xlsx';

interface ClientManagerProps {
  clients: Client[];
  onSave: (client: Client) => void;
  onImport: (clients: Client[]) => void;
  onDelete: (id: string) => void;
  onRefresh?: () => void;
}

const ClientManager: React.FC<ClientManagerProps> = ({ clients, onSave, onImport, onDelete, onRefresh }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredClients = useMemo(() => {
    return clients
      .filter(c => 
        c.nome.toLowerCase().includes(searchTerm.toLowerCase()) || 
        c.cidade.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => a.nome.localeCompare(b.nome));
  }, [clients, searchTerm]);

  const handleAddNew = () => { setEditingClient(null); setIsModalOpen(true); };
  const handleEdit = (client: Client) => { setEditingClient(client); setIsModalOpen(true); };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        
        const newClients: Client[] = data.map((row: any) => ({
          id: Math.random().toString(36).substr(2, 9),
          nome: String(row.Nome || row.Cliente || '').toUpperCase(),
          cidade: String(row.Cidade || row.Local || '').toUpperCase(),
          cnpj: String(row.CNPJ || ''),
          status: 'Ativo'
        })).filter(c => c.nome !== '');

        if (newClients.length > 0) onImport(newClients);
      } catch (err) { alert('Erro ao ler planilha.'); }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500 pb-10 text-left">
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border-2 border-sky-200">
            <div className="px-6 py-4 border-b border-sky-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-black text-slate-800 uppercase italic">Dados do Cliente</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 p-2"><i className="fas fa-times"></i></button>
            </div>
            <div className="p-6">
              <ClientForm initialData={editingClient || undefined} onSuccess={(c) => { onSave(c); setIsModalOpen(false); }} />
            </div>
          </div>
        </div>
      )}

      <div className="bg-[#162a64] text-white p-4 rounded-2xl shadow-xl border border-sky-400/20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/10 shrink-0">
             <i className="fas fa-building text-cyan-400 text-lg"></i>
          </div>
          <h1 className="text-lg font-black tracking-tight font-montserrat italic uppercase">Clientes</h1>
        </div>
        <div className="flex items-center gap-2">
          <label className="cursor-pointer bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 px-3 py-2 rounded-lg transition-all text-[9px] font-black uppercase flex items-center gap-2">
            <i className="fas fa-file-import"></i> Importar
            <input type="file" onChange={handleFileUpload} className="hidden" accept=".xlsx,.xls,.csv" />
          </label>
          <button onClick={onRefresh} className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-lg border border-white/10 transition-all flex items-center justify-center"><i className="fas fa-rotate text-cyan-400 text-xs"></i></button>
          <button onClick={handleAddNew} className="bg-cyan-500 text-white font-black px-4 py-2 rounded-lg hover:bg-cyan-400 active:scale-95 transition-all text-[9px] uppercase shadow-lg">Novo</button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border-2 border-blue-500/40 overflow-hidden">
        <div className="p-3 border-b border-blue-500/40 bg-slate-50/50">
          <input type="text" placeholder="Filtrar clientes..." className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-blue-400 transition-all font-medium text-black" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-center text-[11px] whitespace-nowrap">
            <thead className="bg-[#0099ff] text-white font-black uppercase tracking-tighter">
              <tr>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Cidade / UF</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-500/40">
              {filteredClients.map((client) => (
                <tr key={client.id} className="hover:bg-sky-50/50 transition-all group">
                  <td className="px-4 py-2.5 font-black text-slate-800 uppercase italic text-sm text-center">{client.nome}</td>
                  <td className="px-4 py-2.5 font-bold text-slate-600">{client.cidade}</td>
                  <td className="px-4 py-2.5">
                    <span className={`px-2 py-0.5 rounded text-[8px] font-black border ${client.status === 'Ativo' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>{client.status}</span>
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <div className="flex justify-center gap-1.5">
                      <button onClick={() => handleEdit(client)} className="w-7 h-7 flex items-center justify-center rounded-lg text-blue-600 border border-sky-100 hover:bg-blue-600 hover:text-white transition-all"><i className="fas fa-edit text-[10px]"></i></button>
                      <button onClick={() => { if(confirm('Excluir cliente?')) onDelete(client.id); }} className="w-7 h-7 flex items-center justify-center rounded-lg text-rose-500 border border-sky-100 hover:bg-rose-500 hover:text-white transition-all"><i className="fas fa-trash-alt text-[10px]"></i></button>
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

export default ClientManager;
