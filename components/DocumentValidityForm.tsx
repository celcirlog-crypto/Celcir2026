
import React, { useState, useRef } from 'react';
import { Truck, Trailer, DocumentValidityRecord } from '../types';

interface DocumentValidityFormProps {
  initialData?: DocumentValidityRecord;
  category: 'cronotacografo' | 'fumaca' | 'frio';
  trucks: Truck[];
  trailers: Trailer[];
  onSuccess: (record: DocumentValidityRecord) => void;
}

const DocumentValidityForm: React.FC<DocumentValidityFormProps> = ({ initialData, category, trucks, trailers, onSuccess }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const toInputDate = (date: string) => {
    if (!date) return '';
    if (date.includes('/')) return date.split('/').reverse().join('-');
    return date;
  };

  const toDisplayDate = (date: string) => {
    if (!date) return '';
    if (date.includes('-')) return date.split('-').reverse().join('/');
    return date;
  };

  const [formData, setFormData] = useState({
    id: initialData?.id || Math.random().toString(36).substr(2, 9),
    category: initialData?.category || category,
    vehicleType: initialData?.vehicleType || 'Cavalo',
    placa: initialData?.placa || '',
    dataRealizado: toInputDate(initialData?.dataRealizado || ''),
    dataValidade: toInputDate(initialData?.dataValidade || ''),
    documentoUrl: initialData?.documentoUrl || '',
    documentoName: initialData?.documentoName || '',
    observacoes: initialData?.observacoes || ''
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        documentoName: file.name,
        // Simulação de URL para demonstração
        documentoUrl: URL.createObjectURL(file)
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const record: DocumentValidityRecord = {
      ...formData as any,
      dataRealizado: toDisplayDate(formData.dataRealizado),
      dataValidade: toDisplayDate(formData.dataValidade)
    };
    onSuccess(record);
  };

  const labelClass = "block text-[13px] font-bold text-slate-800 mb-1.5";
  const inputClass = "w-full px-3 py-2 bg-[#f8fafc] border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-400 focus:bg-white transition-all text-slate-700 font-normal placeholder:text-slate-400";
  const selectClass = "w-full px-3 py-2 bg-[#f8fafc] border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-400 focus:bg-white transition-all text-slate-700 font-normal appearance-none cursor-pointer";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Tipo de Veículo */}
      <div className="relative">
        <label className={labelClass}>Tipo de Veículo *</label>
        <select 
          className={selectClass} 
          value={formData.vehicleType} 
          onChange={e => setFormData({...formData, vehicleType: e.target.value as any, placa: ''})}
          required
        >
          <option value="Cavalo">Cavalo</option>
          <option value="Carreta">Carreta</option>
        </select>
        <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-400 text-[10px] pointer-events-none"></i>
      </div>

      {/* Placa */}
      <div className="relative">
        <label className={labelClass}>Placa *</label>
        <select 
          className={selectClass} 
          value={formData.placa} 
          onChange={e => setFormData({...formData, placa: e.target.value})}
          required
        >
          <option value="">Selecione</option>
          {(formData.vehicleType === 'Cavalo' ? trucks : trailers).map(v => (
            <option key={v.id} value={v.placa}>{v.placa}</option>
          ))}
        </select>
        <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-400 text-[10px] pointer-events-none"></i>
      </div>

      {/* Tipo de Documento */}
      <div className="relative">
        <label className={labelClass}>Tipo de Documento *</label>
        <select 
          className={selectClass} 
          value={formData.category} 
          onChange={e => setFormData({...formData, category: e.target.value as any})}
          required
        >
          <option value="cronotacografo">Cronotacógrafo</option>
          <option value="fumaca">Teste de Fumaça</option>
          <option value="frio">Teste de Frio</option>
        </select>
        <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-400 text-[10px] pointer-events-none"></i>
      </div>

      {/* Datas */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Data Realizado</label>
          <div className="relative">
            <input 
              type="date" 
              className={inputClass} 
              value={formData.dataRealizado} 
              onChange={e => setFormData({...formData, dataRealizado: e.target.value})}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Data de Validade *</label>
          <div className="relative">
            <input 
              type="date" 
              className={inputClass} 
              value={formData.dataValidade} 
              onChange={e => setFormData({...formData, dataValidade: e.target.value})}
              required 
            />
          </div>
        </div>
      </div>

      {/* Anexar Documento */}
      <div>
        <label className={labelClass}>Anexar Documento</label>
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm cursor-pointer hover:bg-slate-50 transition-colors shadow-sm"
        >
          <span className="bg-slate-100 text-slate-800 px-3 py-1 rounded border border-slate-200 text-xs font-medium shrink-0">
            Escolher arquivo
          </span>
          <span className="text-slate-400 text-xs truncate">
            {formData.documentoName || 'Nenhum arquivo escolhido'}
          </span>
        </div>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          onChange={handleFileChange}
          accept=".pdf,image/*"
        />
      </div>

      {/* Observações */}
      <div>
        <label className={labelClass}>Observações</label>
        <textarea 
          className={`${inputClass} min-h-[80px] resize-none`} 
          value={formData.observacoes} 
          onChange={e => setFormData({...formData, observacoes: e.target.value})}
          placeholder=""
        />
      </div>

      {/* Botão Registrar */}
      <div className="pt-2">
        <button 
          type="submit" 
          className="w-full bg-[#2563eb] text-white font-bold py-3.5 rounded-xl hover:bg-blue-700 transition-all shadow-lg active:scale-[0.98]"
        >
          Registrar
        </button>
      </div>
    </form>
  );
};

export default DocumentValidityForm;
