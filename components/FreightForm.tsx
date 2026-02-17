
import React, { useState, useEffect, useMemo } from 'react';
import { FreightRecord, Driver, Truck } from '../types';

interface FreightFormProps {
  initialData?: FreightRecord;
  type?: 'sider' | 'camara';
  drivers?: Driver[];
  trucks?: Truck[];
  existingFreights?: FreightRecord[];
  onSuccess?: (freight: FreightRecord) => void;
}

const FreightForm: React.FC<FreightFormProps> = ({ initialData, type = 'sider', drivers = [], trucks = [], existingFreights = [], onSuccess }) => {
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

  const CIDADES = [
    "Arcos MG", "Arroio do Meio RS", "Buriti Alegre GO", "Campos Novos SC", "Capinzal SC", "Catanduvas SC",
    "Chapecó SC", "Concórdia SC", "Curitiba PR", "Embu SP", "Esteio RS", "Faxinal dos Guedes SC", "Itajaí SC",
    "Itapoá SC", "Ituporanga SC", "Jundiai SP", "Nova Santa Rita RS", "Paranaguá PR", "Pirai do Sul PR",
    "Ponta Grossa PR", "Ponte Serrada SC", "Quatro Barras PR", "Ribeirão das Neves MG",
    "Santa Cecilia SC", "São José dos Pinhais PR", "Taió SC", "Uberlândia MG", "Vargem Bonita SC", "Videira SC",
    "Caçador SC", "Dois Vizinhos PR", "Francisco Beltrão PR", "Toledo PR"
  ].sort((a, b) => a.localeCompare(b));

  const sortedTrucks = useMemo(() => [...trucks].sort((a,b) => a.placa.localeCompare(b.placa)), [trucks]);
  const sortedDrivers = useMemo(() => [...drivers].filter(d => d.status === 'Ativo').sort((a,b) => a.nome.localeCompare(b.nome)), [drivers]);

  const [formData, setFormData] = useState({
    id: '', cte: '', load: '', veiculo: '', motorista: '', origem: '', destino: '',
    clienteOrigem: '', clienteDestino: '', valor: '', status: 'Em Andamento',
    loadDate: '', loadTime: '', apresentacaoDate: '', apresentacaoTime: '', apresentacaoStatus: 'No Prazo',
    chegadaDate: '', chegadaTime: '', chegadaStatus: 'No Prazo', chegadaMotoristaDate: '', 
    chegadaMotoristaTime: '', chegadaMotoristaStatus: 'No Prazo'
  });

  const [isLoadDuplicate, setIsLoadDuplicate] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        id: initialData.id,
        cte: initialData.cte,
        load: initialData.load || '',
        veiculo: initialData.veiculo,
        motorista: initialData.motorista,
        origem: initialData.origem || '',
        destino: initialData.destino || '',
        clienteOrigem: initialData.clienteOrigem || '',
        clienteDestino: initialData.clienteDestino || '',
        valor: initialData.valor.toString(),
        status: initialData.status,
        loadDate: toInputDate(initialData.loadDate || ''),
        loadTime: initialData.loadTime || '',
        apresentacaoDate: toInputDate(initialData.apresentacao?.date || ''),
        apresentacaoTime: initialData.apresentacao?.time || '',
        apresentacaoStatus: initialData.apresentacao?.status || 'No Prazo',
        chegadaDate: toInputDate(initialData.chegada?.date || ''),
        chegadaTime: initialData.chegada?.time || '',
        chegadaStatus: initialData.chegada?.status || 'No Prazo',
        chegadaMotoristaDate: toInputDate(initialData.chegadaMotorista?.date || ''),
        chegadaMotoristaTime: initialData.chegadaMotorista?.time || '',
        chegadaMotoristaStatus: initialData.chegadaMotorista?.status || 'No Prazo'
      });
    } else {
      const today = new Date().toISOString().split('T')[0];
      setFormData({
        id: Math.random().toString(36).substr(2, 9),
        cte: '', load: '', veiculo: '', motorista: '', origem: '', destino: '',
        clienteOrigem: '', clienteDestino: '', valor: '', status: 'Em Andamento',
        loadDate: today, loadTime: '', apresentacaoDate: today, apresentacaoTime: '',
        apresentacaoStatus: 'No Prazo', chegadaDate: today, chegadaTime: '',
        chegadaStatus: 'No Prazo', chegadaMotoristaDate: today, chegadaMotoristaTime: '',
        chegadaMotoristaStatus: 'No Prazo'
      });
    }
  }, [initialData, type]);

  useEffect(() => {
    if (formData.load.trim() === '') { setIsLoadDuplicate(false); return; }
    const duplicate = existingFreights.some(f => f.load?.trim().toLowerCase() === formData.load.trim().toLowerCase() && f.id !== formData.id);
    setIsLoadDuplicate(duplicate);
  }, [formData.load, formData.id, existingFreights]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoadDuplicate) return;
    const freight: FreightRecord = {
      id: formData.id, cte: formData.cte, load: formData.load,
      data: toDisplayDate(formData.loadDate), veiculo: formData.veiculo,
      motorista: formData.motorista, origem: formData.origem, destino: formData.destino,
      clienteOrigem: formData.clienteOrigem,
      clienteDestino: formData.clienteDestino, valor: parseFloat(formData.valor) || 0,
      status: formData.status, type: type as 'sider' | 'camara',
      loadDate: toDisplayDate(formData.loadDate), loadTime: formData.loadTime,
      apresentacao: { date: toDisplayDate(formData.apresentacaoDate), time: formData.apresentacaoTime, status: formData.apresentacaoStatus },
      chegada: { date: toDisplayDate(formData.chegadaDate), time: formData.chegadaTime, status: formData.chegadaStatus },
      chegadaMotorista: { date: toDisplayDate(formData.chegadaMotoristaDate), time: formData.chegadaMotoristaTime, status: formData.chegadaMotoristaStatus }
    };
    if (onSuccess) onSuccess(freight);
  };

  const inputClass = "w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm outline-none focus:border-blue-500 transition-colors shadow-sm text-black font-normal";
  const labelClass = "block text-xs font-bold text-slate-700 mb-1 uppercase tracking-tight";
  const sectionClass = "bg-[#f8fafc] p-4 rounded-xl border border-slate-100 space-y-3";
  const sectionLabelClass = "text-xs font-black text-blue-600 mb-3 block uppercase tracking-widest";

  return (
    <div className="w-full text-left">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div><label className={labelClass}>CT-e *</label><input type="text" className={inputClass} value={formData.cte} onChange={e => setFormData({...formData, cte: e.target.value})} required /></div>
          <div>
            <label className={labelClass}>Load</label>
            <input type="text" className={`${inputClass} ${isLoadDuplicate ? 'border-rose-500 bg-rose-50' : ''}`} value={formData.load} onChange={e => setFormData({...formData, load: e.target.value})} />
          </div>
        </div>
        
        {type === 'camara' ? (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelClass}>Veículo *</label><select className={inputClass} value={formData.veiculo} onChange={e => setFormData({...formData, veiculo: e.target.value})} required><option value="">Selecione</option>{sortedTrucks.map(t => <option key={t.id} value={t.placa}>{t.placa}</option>)}</select></div>
              <div><label className={labelClass}>Motorista</label><select className={inputClass} value={formData.motorista} onChange={e => setFormData({...formData, motorista: e.target.value})}><option value="">Selecione</option>{sortedDrivers.map(d => <option key={d.id} value={d.nome}>{d.nome}</option>)}</select></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelClass}>Origem *</label><select className={inputClass} value={formData.origem} onChange={e => setFormData({...formData, origem: e.target.value})} required><option value="">Selecione...</option>{CIDADES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
              <div><label className={labelClass}>Destino *</label><select className={inputClass} value={formData.destino} onChange={e => setFormData({...formData, destino: e.target.value})} required><option value="">Selecione...</option>{CIDADES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
            </div>
            <div className={sectionClass}>
              <span className={sectionLabelClass}>Datas de Movimentação</span>
              <div className="grid grid-cols-2 gap-4">
                <div><label className={labelClass}>Data Load</label><input type="date" className={inputClass} value={formData.loadDate} onChange={e => setFormData({...formData, loadDate: e.target.value})} /></div>
                <div><label className={labelClass}>Valor (R$)</label><input type="number" step="0.01" className={inputClass} value={formData.valor} onChange={e => setFormData({...formData, valor: e.target.value})} /></div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelClass}>Data do Frete *</label><input type="date" className={inputClass} value={formData.loadDate} onChange={e => setFormData({...formData, loadDate: e.target.value})} required /></div>
              <div><label className={labelClass}>Veículo *</label><select className={inputClass} value={formData.veiculo} onChange={e => setFormData({...formData, veiculo: e.target.value})} required><option value="">Selecione</option>{sortedTrucks.map(t => <option key={t.id} value={t.placa}>{t.placa}</option>)}</select></div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelClass}>Motorista *</label><select className={inputClass} value={formData.motorista} onChange={e => setFormData({...formData, motorista: e.target.value})} required><option value="">Selecione</option>{sortedDrivers.map(d => <option key={d.id} value={d.nome}>{d.nome}</option>)}</select></div>
              <div><label className={labelClass}>Valor Frete (R$) *</label><input type="number" step="0.01" className={inputClass} value={formData.valor} onChange={e => setFormData({...formData, valor: e.target.value})} required /></div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-3 p-3 bg-blue-50/30 rounded-lg border border-blue-100">
                <span className="text-[10px] font-black text-blue-600 uppercase">Origem</span>
                <div><label className={labelClass}>Cidade Origem *</label><select className={inputClass} value={formData.origem} onChange={e => setFormData({...formData, origem: e.target.value})} required><option value="">Selecione...</option>{CIDADES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                <div><label className={labelClass}>Cliente Origem</label><input type="text" className={inputClass} value={formData.clienteOrigem} onChange={e => setFormData({...formData, clienteOrigem: e.target.value.toUpperCase()})} placeholder="Nome do Cliente" /></div>
              </div>
              
              <div className="space-y-3 p-3 bg-emerald-50/30 rounded-lg border border-emerald-100">
                <span className="text-[10px] font-black text-emerald-600 uppercase">Destino</span>
                <div><label className={labelClass}>Cidade Destino *</label><select className={inputClass} value={formData.destino} onChange={e => setFormData({...formData, destino: e.target.value})} required><option value="">Selecione...</option>{CIDADES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                <div><label className={labelClass}>Cliente Destino</label><input type="text" className={inputClass} value={formData.clienteDestino} onChange={e => setFormData({...formData, clienteDestino: e.target.value.toUpperCase()})} placeholder="Nome do Cliente" /></div>
              </div>
            </div>
          </>
        )}
        <button type="submit" disabled={isLoadDuplicate} className={`w-full text-white font-black py-4 rounded-xl shadow-lg transition-all active:scale-95 uppercase text-xs tracking-widest ${isLoadDuplicate ? 'bg-slate-400 opacity-50' : 'bg-blue-600 hover:bg-blue-700'}`}>{initialData ? 'Atualizar' : 'Salvar Frete'}</button>
      </form>
    </div>
  );
};

export default FreightForm;
