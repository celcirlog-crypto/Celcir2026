
import React, { useState, useRef } from 'react';
import { Driver } from '../types';
import * as XLSX from 'xlsx';

interface DriverManagerProps {
  drivers: Driver[];
  onSave: (driver: Driver) => void;
  onImport: (drivers: Driver[]) => void;
  onDelete: (id: string) => void;
  onRefresh?: () => void;
  initialEditId?: string | null;
  onClearTarget?: () => void;
}

const DriverManager: React.FC<DriverManagerProps> = ({ drivers, onSave, onImport, onDelete, onRefresh, initialEditId, onClearTarget }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<Partial<Driver>>({
    nome: '', telefone: '', rg: '', cpf: '', cnh: '', vencimentoCnh: '', categoria: '', status: 'Ativo', documento: undefined
  });

  const toInputDate = (displayDate: string | undefined) => {
    if (!displayDate) return '';
    if (displayDate.includes('-') && displayDate.split('-')[0].length === 4) return displayDate.split('T')[0];
    if (displayDate.includes('/')) {
      const [d, m, y] = displayDate.split('/');
      return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    }
    return '';
  };

  const toDisplayDate = (inputDate: string) => {
    if (!inputDate) return '';
    if (inputDate.includes('/')) return inputDate; 
    const parts = inputDate.split('T')[0].split('-');
    if (parts.length !== 3) return inputDate;
    const [y, m, d] = parts;
    return `${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`;
  };

  const formatCPF = (val: string) => {
    const clean = val.replace(/\D/g, '');
    if (clean.length <= 11) {
      return clean
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    }
    return clean;
  };

  const handleEdit = (driver: Driver) => { setEditingDriver(driver); setFormData(driver); setIsModalOpen(true); };
  const handleAddNew = () => { setEditingDriver(null); setFormData({ nome: '', telefone: '', rg: '', cpf: '', cnh: '', vencimentoCnh: '', categoria: '', status: 'Ativo' }); setIsModalOpen(true); };

  const handleSubmit = (e: React.FormEvent) => { 
    e.preventDefault(); 
    onSave({ 
      ...formData as Driver, 
      id: editingDriver?.id || Math.random().toString(36).substr(2, 9),
      vencimentoCnh: toDisplayDate(formData.vencimentoCnh || '')
    }); 
    setIsModalOpen(false); 
  };

  const excelSerialToDate = (serial: number): string => {
    const date = new Date(Math.round((serial - 25569) * 86400 * 1000));
    const d = date.getUTCDate().toString().padStart(2, '0');
    const m = (date.getUTCMonth() + 1).toString().padStart(2, '0');
    const y = date.getUTCFullYear();
    return `${d}/${m}/${y}`;
  };

  const normalizeDate = (val: any): string => {
    if (!val) return '';
    if (typeof val === 'number' && val > 10000) return excelSerialToDate(val);
    if (val instanceof Date) {
      const d = val.getUTCDate().toString().padStart(2, '0');
      const m = (val.getUTCMonth() + 1).toString().padStart(2, '0');
      const y = val.getUTCFullYear();
      return `${d}/${m}/${y}`;
    }
    let str = String(val).trim();
    if (str.match(/^\d{4}-\d{2}-\d{2}/)) {
      const parts = str.split('T')[0].split('-');
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return str;
  };

  const processImportData = (data: any[]) => {
    const newDrivers: Driver[] = [];
    data.forEach(row => {
      const findVal = (keys: string[]) => {
        const foundKey = Object.keys(row).find(k => 
          keys.some(search => k.toLowerCase().trim().replace(/\s/g, '').includes(search.toLowerCase().replace(/\s/g, '')))
        );
        return foundKey ? row[foundKey] : null;
      };

      const nome = findVal(['motorista', 'nome', 'condutor']);
      const cpf = findVal(['cpf', 'documento']);
      const rg = findVal(['rg', 'identidade']);
      const cnh = findVal(['cnh', 'habilitação']);
      const vencimento = findVal(['venc.cnh', 'vencimento', 'validade', 'data']);
      const categoria = findVal(['categoria', 'cat']);
      const telefone = findVal(['telefone', 'celular']);

      if (nome && (cpf || cnh)) {
        newDrivers.push({
          id: Math.random().toString(36).substr(2, 9),
          nome: String(nome).toUpperCase().trim(),
          cpf: cpf ? String(cpf).replace(/\D/g, '') : '',
          rg: rg ? String(rg).trim() : '',
          cnh: cnh ? String(cnh).trim() : '',
          vencimentoCnh: normalizeDate(vencimento),
          categoria: categoria ? String(categoria).toUpperCase().trim() : '',
          telefone: telefone ? String(telefone).trim() : '',
          status: 'Ativo'
        });
      }
    });

    if (newDrivers.length > 0) {
      onImport(newDrivers);
      alert(`${newDrivers.length} motoristas importados com sucesso!`);
    } else {
      alert('Nenhum dado válido encontrado na planilha.');
    }
    setIsImportModalOpen(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary', cellDates: true });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws, { raw: true });
        processImportData(data);
      } catch (err) { alert('Erro ao ler arquivo.'); }
    };
    reader.readAsBinaryString(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const filteredDrivers = drivers
    .filter(d => d.nome.toLowerCase().includes(searchTerm.toLowerCase()) || d.cpf.includes(searchTerm))
    .sort((a, b) => a.nome.localeCompare(b.nome));

  const inputClass = "w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm outline-none focus:border-blue-500 transition-colors shadow-sm font-medium text-black";
  const labelClass = "block text-xs font-bold text-slate-700 mb-1 uppercase tracking-tight text-left";

  return (
    <div className="space-y-4 animate-in fade-in duration-500 pb-10 text-left">
      <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".xlsx, .xls, .csv" />

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border-2 border-sky-200">
            <div className="px-6 py-4 border-b border-sky-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-black text-slate-800 uppercase italic">Dados do Motorista</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 p-2"><i className="fas fa-times"></i></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div><label className={labelClass}>Nome Completo *</label><input type="text" className={inputClass} value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value.toUpperCase()})} required /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className={labelClass}>Telefone</label><input type="text" className={inputClass} value={formData.telefone} onChange={e => setFormData({...formData, telefone: e.target.value})} /></div>
                <div><label className={labelClass}>RG *</label><input type="text" className={inputClass} value={formData.rg} onChange={e => setFormData({...formData, rg: e.target.value})} required /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className={labelClass}>CPF *</label><input type="text" className={inputClass} value={formatCPF(formData.cpf || '')} onChange={e => setFormData({...formData, cpf: e.target.value.replace(/\D/g, '')})} maxLength={14} required /></div>
                <div><label className={labelClass}>CNH *</label><input type="text" className={inputClass} value={formData.cnh} onChange={e => setFormData({...formData, cnh: e.target.value})} required /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Venc. CNH *</label>
                  <input type="date" className={inputClass} value={toInputDate(formData.vencimentoCnh)} onChange={e => setFormData({...formData, vencimentoCnh: e.target.value})} required />
                </div>
                <div><label className={labelClass}>Categoria *</label><input type="text" className={inputClass} value={formData.categoria} onChange={e => setFormData({...formData, categoria: e.target.value.toUpperCase()})} required /></div>
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white font-black py-3 rounded-lg hover:bg-blue-700 transition-all mt-4 shadow-lg active:scale-95 text-xs uppercase tracking-widest italic">Salvar</button>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Importação */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsImportModalOpen(false)}></div>
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border-2 border-sky-200 p-8 space-y-6">
            <h2 className="text-xl font-black text-slate-800 uppercase italic text-center">Importar Planilha</h2>
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-4">
              <i className="fas fa-info-circle text-blue-500 mt-1"></i>
              <p className="text-[11px] text-blue-700 leading-relaxed font-bold uppercase">A planilha deve conter colunas: Motorista, Telefone, RG, CPF, CNH, VENC.CNH, Categoria.</p>
            </div>
            <div className="flex flex-col items-center justify-center py-10 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group" onClick={() => fileInputRef.current?.click()}>
              <i className="fas fa-file-excel text-4xl text-emerald-600 mb-4"></i>
              <p className="text-sm font-black text-slate-800 uppercase">Clique para selecionar</p>
            </div>
            <button onClick={() => setIsImportModalOpen(false)} className="w-full py-3 text-[10px] font-black uppercase text-slate-400">Cancelar</button>
          </div>
        </div>
      )}

      <div className="bg-[#162a64] text-white p-4 rounded-2xl shadow-xl border border-sky-400/20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/10 shrink-0"><i className="fas fa-users-gear text-cyan-400 text-lg"></i></div>
          <h1 className="text-lg font-black tracking-tight font-montserrat italic uppercase">Motoristas</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setIsImportModalOpen(true)} className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 px-3 py-2 rounded-lg transition-all text-[9px] font-black uppercase flex items-center gap-2"><i className="fas fa-file-import"></i> Importar</button>
          <button onClick={onRefresh} className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-lg border border-white/10 transition-all flex items-center justify-center"><i className="fas fa-rotate text-cyan-400 text-xs"></i></button>
          <button onClick={handleAddNew} className="bg-cyan-500 text-white font-black px-4 py-2 rounded-lg hover:bg-cyan-400 active:scale-95 transition-all text-[9px] uppercase shadow-lg shadow-cyan-500/20">Novo</button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border-2 border-blue-500/40 overflow-hidden">
        <div className="p-3 border-b border-blue-500/40 bg-slate-50/50">
          <input type="text" placeholder="Pesquisar..." className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-blue-400 transition-all font-medium text-black" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-center text-[11px] whitespace-nowrap">
            <thead className="bg-[#0099ff] text-white font-black uppercase tracking-tighter">
              <tr>
                <th className="px-4 py-3">Nome</th>
                <th className="px-4 py-3">Telefone</th>
                <th className="px-4 py-3">CPF</th>
                <th className="px-4 py-3">Venc. CNH</th>
                <th className="px-4 py-3">Cat.</th>
                <th className="px-4 py-3">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-500/40">
              {filteredDrivers.map((driver) => (
                <tr key={driver.id} className="hover:bg-sky-50/50 transition-all">
                  <td className="px-4 py-2.5 font-black text-slate-800 uppercase italic text-sm text-center">{driver.nome}</td>
                  <td className="px-4 py-2.5 font-bold text-slate-600">{driver.telefone || '---'}</td>
                  <td className="px-4 py-2.5 font-medium text-slate-400">{formatCPF(driver.cpf)}</td>
                  <td className="px-4 py-2.5 font-black text-blue-700 italic">{driver.vencimentoCnh}</td>
                  <td className="px-4 py-2.5"><span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-[9px] font-black border border-blue-100">{driver.categoria}</span></td>
                  <td className="px-4 py-2.5 text-center">
                    <div className="flex justify-center gap-1.5">
                      <button onClick={() => handleEdit(driver)} className="w-7 h-7 flex items-center justify-center rounded-lg text-blue-600 border border-sky-100 hover:bg-blue-600 hover:text-white transition-all"><i className="fas fa-edit text-[10px]"></i></button>
                      <button onClick={() => onDelete(driver.id)} className="w-7 h-7 flex items-center justify-center rounded-lg text-rose-500 border border-sky-100 hover:bg-rose-500 hover:text-white transition-all"><i className="fas fa-trash-alt text-[10px]"></i></button>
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

export default DriverManager;
