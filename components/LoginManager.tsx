
import React, { useState, useRef } from 'react';
import { LoginRecord } from '../types';
import * as XLSX from 'xlsx';

interface LoginManagerProps {
  records: LoginRecord[];
  onSave: (login: LoginRecord) => void;
  onImport: (logins: LoginRecord[]) => void;
  onDelete: (id: string) => void;
  onRefresh?: () => void;
}

const LoginManager: React.FC<LoginManagerProps> = ({ records, onSave, onImport, onDelete, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<LoginRecord | null>(null);
  const [importText, setImportText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const togglePassword = (id: string) => setVisiblePasswords(prev => ({ ...prev, [id]: !prev[id] }));
  
  const filteredRecords = records.filter(r => 
    r.nome.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (r.site || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.login.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (record: LoginRecord) => { setEditingRecord(record); setIsModalOpen(true); };
  const handleAddNew = () => { setEditingRecord(null); setIsModalOpen(true); };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newRecord: LoginRecord = { 
      id: editingRecord?.id || Math.random().toString(36).substr(2, 9), 
      nome: formData.get('nome') as string, 
      site: formData.get('site') as string, 
      login: formData.get('login') as string, 
      senha: formData.get('senha') as string, 
      observacoes: (formData.get('observacoes') as string) || ''
    };
    onSave(newRecord); 
    setIsModalOpen(false);
  };

  const processData = (data: any[]) => {
    const newRecords: LoginRecord[] = [];
    data.forEach(row => {
      // Tenta encontrar colunas por nomes comuns em português e inglês
      const findVal = (keys: string[]) => {
        const foundKey = Object.keys(row).find(k => 
          keys.some(search => k.toLowerCase().trim().includes(search.toLowerCase()))
        );
        return foundKey ? row[foundKey] : null;
      };

      const nome = findVal(['sistema', 'nome', 'name', 'serviço', 'software']);
      const login = findVal(['login', 'user', 'usuário', 'email', 'id']);
      const senha = findVal(['senha', 'password', 'pass', 'key', 'code']);
      const site = findVal(['site', 'url', 'link', 'endereço', 'web']);
      const obs = findVal(['obs', 'observação', 'note', 'info', 'descrição']);

      if (nome && login) {
        newRecords.push({
          id: Math.random().toString(36).substr(2, 9),
          nome: String(nome).trim(),
          login: String(login).trim(),
          senha: String(senha || '').trim(),
          site: String(site || '').trim(),
          observacoes: String(obs || '').trim()
        });
      }
    });

    if (newRecords.length > 0) {
      onImport(newRecords);
      alert(`${newRecords.length} acessos importados com sucesso!`);
    } else {
      alert('Nenhum dado válido encontrado. Verifique se as colunas da sua planilha têm nomes como "Nome", "Login" e "Senha".');
    }
    
    setIsImportModalOpen(false);
    setImportText('');
  };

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
        processData(data);
      } catch (err) {
        alert('Erro ao ler o arquivo Excel. Certifique-se de que é um arquivo .xlsx ou .csv válido.');
      }
    };
    reader.readAsBinaryString(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleBulkImportText = () => {
    const lines = importText.split('\n').filter(line => line.trim() !== '');
    if (lines.length === 0) return;

    // Tenta detectar o separador (tabulação para Excel/Monday, ponto-e-vírgula para CSV padrão)
    const separator = lines[0].includes('\t') ? '\t' : (lines[0].includes(';') ? ';' : ',');
    
    const data = lines.map(line => {
      const cols = line.split(separator);
      return {
        nome: cols[0],
        login: cols[1],
        senha: cols[2],
        site: cols[3],
        obs: cols[4]
      };
    });
    
    processData(data);
  };

  const inputClass = "w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm outline-none focus:border-blue-500 transition-colors shadow-sm font-medium text-black";
  const labelClass = "block text-xs font-bold text-slate-700 mb-1 uppercase tracking-tight text-left";

  return (
    <div className="space-y-4 animate-in fade-in duration-500 pb-10 text-left">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        className="hidden" 
        accept=".xlsx, .xls, .csv" 
      />

      {/* Modal de Cadastro Individual */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border-2 border-sky-200">
            <div className="px-6 py-4 border-b border-sky-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-black text-slate-800 uppercase italic">Cofre de Senhas</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 p-2 hover:text-rose-500 transition-colors"><i className="fas fa-times text-xl"></i></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div><label className={labelClass}>Sistema / Nome *</label><input name="nome" type="text" className={inputClass} defaultValue={editingRecord?.nome} required placeholder="Ex: Portal Repom, Gmail..." /></div>
              <div><label className={labelClass}>Site / URL</label><input name="site" type="text" className={inputClass} defaultValue={editingRecord?.site} placeholder="Ex: www.google.com.br" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className={labelClass}>Usuário / Login *</label><input name="login" type="text" className={inputClass} defaultValue={editingRecord?.login} required /></div>
                <div><label className={labelClass}>Senha *</label><input name="senha" type="text" className={inputClass} defaultValue={editingRecord?.senha} required /></div>
              </div>
              <div><label className={labelClass}>Observações</label><textarea name="observacoes" className={inputClass} defaultValue={editingRecord?.observacoes} rows={2} placeholder="Links adicionais, lembretes..."></textarea></div>
              <button type="submit" className="w-full bg-blue-600 text-white font-black py-3 rounded-lg hover:bg-blue-700 active:scale-95 transition-all text-xs uppercase tracking-widest mt-4 shadow-lg">Salvar Acesso</button>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Importação em Massa */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border-2 border-sky-200">
            <div className="px-6 py-4 border-b border-sky-100 bg-slate-50 flex justify-between items-center">
              <div className="text-left">
                <h2 className="text-lg font-black text-slate-800 uppercase italic leading-none">Importar Planilha</h2>
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">Sincronize seus acessos rapidamente</p>
              </div>
              <button onClick={() => setIsImportModalOpen(false)} className="text-slate-400 p-2 hover:text-rose-500 transition-colors"><i className="fas fa-times text-xl"></i></button>
            </div>
            <div className="p-6 space-y-5">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                 <h4 className="text-[10px] font-black text-amber-800 uppercase mb-2 flex items-center gap-2">
                   <i className="fas fa-info-circle"></i> Instruções da Planilha
                 </h4>
                 <p className="text-[11px] text-amber-700 leading-relaxed">
                   Sua planilha deve conter pelo menos as colunas: <strong className="font-black">Nome</strong>, <strong className="font-black">Login</strong> e <strong className="font-black">Senha</strong>. 
                   As colunas <strong className="font-black">Site</strong> e <strong className="font-black">Observações</strong> são opcionais.
                 </p>
              </div>

              <div className="flex flex-col gap-3 p-4 bg-blue-50 rounded-2xl border border-blue-100 border-dashed">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-4 bg-white border-2 border-dashed border-blue-300 rounded-xl text-blue-600 font-black uppercase text-[11px] hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all flex flex-col items-center justify-center gap-2 shadow-sm"
                >
                  <i className="fas fa-file-excel text-3xl mb-1"></i>
                  <span>Clique para selecionar o arquivo Excel (.xlsx)</span>
                </button>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
                <div className="relative flex justify-center text-[10px] uppercase font-black text-slate-300"><span className="bg-white px-3 tracking-[0.3em]">Ou Cole Abaixo</span></div>
              </div>

              <div className="space-y-2">
                <textarea 
                  className="w-full h-32 p-3 border border-slate-200 rounded-xl text-[10px] font-mono outline-none focus:border-blue-500 bg-slate-50 shadow-inner resize-none"
                  placeholder="Cole aqui os dados copiados do Excel ou Monday..."
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                />
              </div>
              
              <div className="flex gap-3">
                <button onClick={() => setIsImportModalOpen(false)} className="flex-1 py-3 text-[10px] font-black uppercase text-slate-400 hover:text-slate-600 transition-colors">Cancelar</button>
                <button 
                  onClick={handleBulkImportText}
                  disabled={!importText.trim()}
                  className="flex-[2] py-4 bg-emerald-600 text-white rounded-xl font-black uppercase text-[11px] shadow-lg shadow-emerald-600/20 disabled:opacity-50 transition-all active:scale-95"
                >
                  <i className="fas fa-check-circle mr-2"></i> Processar Dados Colados
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header Standardized */}
      <div className="bg-[#162a64] text-white p-4 rounded-2xl shadow-xl border border-sky-400/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/10 shrink-0">
             <i className="fas fa-key text-cyan-400 text-lg"></i>
          </div>
          <div className="text-left">
            <h1 className="text-lg font-black tracking-tight font-montserrat italic uppercase leading-none">Cofre de Logins</h1>
            <p className="text-[8px] font-bold text-cyan-400/60 uppercase tracking-widest mt-1">Gestão segura de credenciais</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsImportModalOpen(true)} 
            className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 px-4 py-2 rounded-lg transition-all text-[9px] font-black uppercase tracking-widest flex items-center gap-2"
          >
            <i className="fas fa-file-import"></i> Importar Excel
          </button>
          <button onClick={onRefresh} className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-lg border border-white/10 transition-all flex items-center justify-center"><i className="fas fa-rotate text-cyan-400 text-xs"></i></button>
          <button onClick={handleAddNew} className="bg-cyan-500 text-white font-black px-4 py-2 rounded-lg hover:bg-cyan-400 active:scale-95 transition-all text-[9px] uppercase tracking-widest shadow-lg shadow-cyan-500/20">Novo Cadastro</button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-sky-200 overflow-hidden">
        <div className="p-4 border-b border-sky-50 bg-slate-50/50">
          <div className="relative max-w-sm">
            <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
            <input type="text" placeholder="Filtrar por sistema, login ou site..." className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-blue-400 transition-all font-medium text-black shadow-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-center text-[11px] whitespace-nowrap">
            <thead className="bg-[#0099ff] text-white font-black uppercase tracking-tighter">
              <tr>
                <th className="px-5 py-3.5 border-r border-white/10 text-center">Sistema / Nome</th>
                <th className="px-5 py-3.5 border-r border-white/10 text-center">Usuário / Login</th>
                <th className="px-5 py-3.5 border-r border-white/10 text-center">Senha</th>
                <th className="px-5 py-3.5 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-500/10">
              {filteredRecords.map(record => (
                <tr key={record.id} className="hover:bg-sky-50/50 transition-all group">
                  <td className="px-5 py-3 font-black text-slate-800 uppercase italic text-sm tracking-tighter text-center">
                    <div className="flex items-center justify-center gap-2">
                      {record.nome}
                      {record.site && (
                        <a 
                          href={record.site.startsWith('http') ? record.site : `https://${record.site}`} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="w-5 h-5 flex items-center justify-center rounded-full bg-blue-50 text-blue-500 hover:bg-blue-500 hover:text-white transition-all"
                          title="Abrir Site"
                        >
                          <i className="fas fa-external-link-alt text-[8px]"></i>
                        </a>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3 text-center">
                    <span className="font-black text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 shadow-sm">{record.login}</span>
                  </td>
                  <td className="px-5 py-3 text-center">
                    <div className="flex items-center justify-center gap-2 group/pass">
                       <span className={`font-mono font-black text-xs transition-all ${visiblePasswords[record.id] ? 'text-blue-700 bg-blue-50 px-2 rounded' : 'text-slate-300'}`}>
                         {visiblePasswords[record.id] ? record.senha : '••••••••'}
                       </span>
                       <button 
                         onClick={() => togglePassword(record.id)} 
                         className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-50 text-slate-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-all border border-transparent hover:border-blue-100"
                       >
                         <i className={`fas ${visiblePasswords[record.id] ? 'fa-eye-slash' : 'fa-eye'} text-[10px]`}></i>
                       </button>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-center">
                    <div className="flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleEdit(record)} className="w-8 h-8 flex items-center justify-center rounded-lg text-blue-600 bg-white border border-sky-100 hover:bg-blue-600 hover:text-white transition-all shadow-sm active:scale-90"><i className="fas fa-edit text-[11px]"></i></button>
                      <button onClick={() => { if(confirm('Excluir este acesso permanentemente?')) onDelete(record.id); }} className="w-8 h-8 flex items-center justify-center rounded-lg text-rose-500 bg-white border border-sky-100 hover:bg-rose-500 hover:text-white transition-all shadow-sm active:scale-90"><i className="fas fa-trash-alt text-[11px]"></i></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-20 text-center text-slate-300 font-bold uppercase italic tracking-widest text-[11px]">
                    <div className="flex flex-col items-center gap-3">
                      <i className="fas fa-search text-3xl opacity-20"></i>
                      <span>Nenhum acesso localizado</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Rodapé informativo */}
      <div className="flex items-center gap-2 px-2">
        <i className="fas fa-shield-halved text-emerald-500 text-[10px]"></i>
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Os dados deste cofre são armazenados em nuvem criptografada</span>
      </div>
    </div>
  );
};

export default LoginManager;
