
import React, { useState, useMemo } from 'react';
import { FinancialRecord, Driver, Truck, Trailer, Appliance } from '../types';

interface MaintenanceFormProps {
  initialData?: FinancialRecord;
  drivers: Driver[];
  trucks: Truck[];
  trailers: Trailer[];
  aparelhos: Appliance[];
  onSuccess: (record: FinancialRecord) => void;
}

const MaintenanceForm: React.FC<MaintenanceFormProps> = ({ initialData, drivers, trucks, trailers, aparelhos, onSuccess }) => {
  const [formData, setFormData] = useState({
    id: initialData?.id || Math.random().toString(36).substr(2, 9),
    subCategoria: initialData?.subCategoria || 'Cavalo',
    veiculo: initialData?.veiculo || '',
    tipoManutencao: initialData?.tipoManutencao || 'Corretiva',
    data: initialData?.data || new Date().toISOString().split('T')[0],
    valor: initialData?.valor?.toString() || '',
    servicoRealizado: initialData?.servicoRealizado || '',
    descricao: initialData?.descricao || '',
    oficina: initialData?.oficina || '',
    kmAtual: initialData?.kmAtual?.toString() || '',
    kmProximaRevisao: initialData?.kmProximaRevisao?.toString() || '',
    statusManutencao: initialData?.statusManutencao || 'Concluída'
  });

  const sortedFleet = useMemo(() => {
    let list: any[] = [];

    // Helper para carretas frias (mesma lógica da aba lateral)
    const coldTrailers = trailers.filter(t => 
      (t.tipo || '').toLowerCase().includes('câmara') || 
      (t.tipo || '').toLowerCase().includes('fria') ||
      (t.modeloAparelho && t.modeloAparelho.length > 2)
    ).map(t => ({
      id: t.id,
      placa: t.placa,
      marca: t.marca,
      modelo: t.modeloAparelho || t.tipo
    }));

    if (formData.subCategoria === 'Cavalo') {
      list = trucks;
    } else if (formData.subCategoria === 'Carreta') {
      list = trailers;
    } else if (formData.subCategoria === 'Aparelho') {
      list = [...aparelhos, ...coldTrailers];
    } else if (formData.subCategoria === 'Bateria') {
      // Bateria mostra agora Cavalos + Aparelhos (incluindo as frias)
      list = [...trucks, ...aparelhos, ...coldTrailers];
    } else {
      list = [...trucks, ...aparelhos];
    }
    
    // Remove duplicatas de placa caso existam e ordena
    const uniqueList = Array.from(new Map(list.map(item => [item.placa, item])).values());
    return uniqueList.sort((a,b) => a.placa.localeCompare(b.placa));
  }, [formData.subCategoria, trucks, trailers, aparelhos]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const record: FinancialRecord = {
      ...formData,
      id: formData.id,
      data: formData.data.includes('-') ? formData.data.split('-').reverse().join('/') : formData.data,
      valor: parseFloat(formData.valor.replace(',', '.')) || 0,
      kmAtual: parseInt(formData.kmAtual) || 0,
      kmProximaRevisao: parseInt(formData.kmProximaRevisao) || 0,
      categoria: 'manutencao' as const,
      descricao: formData.descricao || formData.servicoRealizado
    };
    onSuccess(record);
  };

  const labelClass = "block text-[13px] font-bold text-slate-700 mb-1.5";
  const inputClass = "w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-500 transition-colors text-slate-600 font-normal placeholder:text-slate-300 shadow-sm";
  const selectClass = "w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-500 transition-colors text-slate-600 font-normal appearance-none shadow-sm cursor-pointer";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="relative">
        <label className={labelClass}>Categoria *</label>
        <select className={selectClass} value={formData.subCategoria} onChange={e => setFormData({...formData, subCategoria: e.target.value, veiculo: ''})} required>
          <option value="Cavalo">Cavalo</option>
          <option value="Carreta">Carreta</option>
          <option value="Aparelho">Aparelho</option>
          <option value="Bateria">Trocas de Bateria</option>
        </select>
        <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-400 text-[10px] pointer-events-none"></i>
      </div>

      <div className="relative">
        <label className={labelClass}>Placa/Identificação ({formData.subCategoria}) *</label>
        <select className={selectClass} value={formData.veiculo} onChange={e => setFormData({...formData, veiculo: e.target.value})} required>
          <option value="">Selecione a placa</option>
          {sortedFleet.map(v => (
            <option key={v.id} value={v.placa}>
              {v.placa} {v.marca ? `- ${v.marca}` : ''} {v.modelo ? `(${v.modelo})` : ''}
            </option>
          ))}
        </select>
        <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-400 text-[10px] pointer-events-none"></i>
      </div>

      <div className="relative">
        <label className={labelClass}>Tipo de Manutenção *</label>
        <select className={selectClass} value={formData.tipoManutencao} onChange={e => setFormData({...formData, tipoManutencao: e.target.value})} required>
          <option value="Corretiva">Corretiva</option>
          <option value="Preventiva">Preventiva</option>
          <option value="Revisão">Revisão</option>
        </select>
        <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-400 text-[10px] pointer-events-none"></i>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Data *</label>
          <input type="date" className={inputClass} value={formData.data.includes('/') ? formData.data.split('/').reverse().join('-') : formData.data} onChange={e => setFormData({...formData, data: e.target.value})} required />
        </div>
        <div>
          <label className={labelClass}>Custo (R$) *</label>
          <input type="number" step="0.01" className={inputClass} placeholder="0.00" value={formData.valor} onChange={e => setFormData({...formData, valor: e.target.value})} required />
        </div>
      </div>

      <div>
        <label className={labelClass}>Serviço Realizado *</label>
        <input type="text" className={inputClass} placeholder="Ex: Troca de lonas de freio" value={formData.servicoRealizado} onChange={e => setFormData({...formData, servicoRealizado: e.target.value})} required />
      </div>

      <div>
        <label className={labelClass}>Descrição / Observações</label>
        <textarea className={`${inputClass} resize-none`} rows={3} value={formData.descricao} onChange={e => setFormData({...formData, descricao: e.target.value})} />
      </div>

      <div>
        <label className={labelClass}>Oficina</label>
        <input type="text" className={inputClass} value={formData.oficina} onChange={e => setFormData({...formData, oficina: e.target.value})} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div><label className={labelClass}>KM Atual</label><input type="number" className={inputClass} value={formData.kmAtual} onChange={e => setFormData({...formData, kmAtual: e.target.value})} /></div>
        <div><label className={labelClass}>Próxima Revisão (KM)</label><input type="number" className={inputClass} value={formData.kmProximaRevisao} onChange={e => setFormData({...formData, kmProximaRevisao: e.target.value})} /></div>
      </div>

      <div className="relative">
        <label className={labelClass}>Status</label>
        <select className={selectClass} value={formData.statusManutencao} onChange={e => setFormData({...formData, statusManutencao: e.target.value})}>
          <option value="Concluída">Concluída</option>
          <option value="Pendente">Pendente</option>
          <option value="Cancelada">Cancelada</option>
        </select>
        <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-400 text-[10px] pointer-events-none"></i>
      </div>

      <div className="pt-2">
        <button type="submit" className="w-full bg-[#2563eb] text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-all shadow-md active:scale-[0.98]">Salvar Manutenção</button>
      </div>
    </form>
  );
};

export default MaintenanceForm;
