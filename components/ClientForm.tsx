
import React, { useState } from 'react';
import { Client } from '../types';

interface ClientFormProps {
  initialData?: Client;
  onSuccess: (client: Client) => void;
}

const ClientForm: React.FC<ClientFormProps> = ({ initialData, onSuccess }) => {
  const [formData, setFormData] = useState({
    id: initialData?.id || Math.random().toString(36).substr(2, 9),
    nome: initialData?.nome || '',
    cidade: initialData?.cidade || '',
    cnpj: initialData?.cnpj || '',
    status: initialData?.status || 'Ativo'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSuccess({
      ...formData as Client,
      nome: formData.nome.toUpperCase().trim(),
      cidade: formData.cidade.toUpperCase().trim()
    });
  };

  const labelClass = "block text-[13px] font-bold text-slate-700 mb-1.5";
  const inputClass = "w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-500 transition-colors text-slate-600 font-normal shadow-sm";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className={labelClass}>Nome do Cliente / Razão Social *</label>
        <input 
          type="text" 
          className={inputClass} 
          value={formData.nome} 
          onChange={e => setFormData({...formData, nome: e.target.value})} 
          required 
          placeholder="EX: ADAMI S/A"
        />
      </div>

      <div>
        <label className={labelClass}>Cidade / UF *</label>
        <input 
          type="text" 
          className={inputClass} 
          value={formData.cidade} 
          onChange={e => setFormData({...formData, cidade: e.target.value})} 
          required 
          placeholder="EX: CAÇADOR SC"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>CNPJ</label>
          <input 
            type="text" 
            className={inputClass} 
            value={formData.cnpj} 
            onChange={e => setFormData({...formData, cnpj: e.target.value})} 
            placeholder="00.000.000/0000-00"
          />
        </div>
        <div>
          <label className={labelClass}>Status</label>
          <select 
            className={inputClass} 
            value={formData.status} 
            onChange={e => setFormData({...formData, status: e.target.value as any})}
          >
            <option value="Ativo">Ativo</option>
            <option value="Inativo">Inativo</option>
          </select>
        </div>
      </div>

      <div className="pt-2">
        <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-all shadow-md active:scale-[0.98] text-xs uppercase tracking-widest italic">
          {initialData ? 'Salvar Alterações' : 'Cadastrar Cliente'}
        </button>
      </div>
    </form>
  );
};

export default ClientForm;
