
import React, { useState, useEffect, useMemo } from 'react';
import { FinancialRecord, Driver, Truck } from '../types';

interface FuelingFormProps {
  initialData?: FinancialRecord;
  drivers: Driver[];
  trucks: Truck[];
  onSuccess: (record: FinancialRecord) => void;
}

const FuelingForm: React.FC<FuelingFormProps> = ({ initialData, drivers, trucks, onSuccess }) => {
  const POSTOS_PREDEFINIDOS = [
    "Postaço (Base)",
    "R. Fuck",
    "Russi",
    "Alpino",
    "Conexão",
    "Monte Carlo"
  ];

  const [formData, setFormData] = useState({
    id: initialData?.id || Math.random().toString(36).substr(2, 9),
    subCategoria: initialData?.subCategoria || 'Cavalo',
    veiculo: initialData?.veiculo || '',
    motorista: initialData?.motorista || '',
    data: initialData?.data || new Date().toISOString().split('T')[0],
    
    // Diesel
    litros: initialData?.litros?.toString() || '',
    valorDiesel: (Number(initialData?.litros || 0) * Number(initialData?.precoLitro || 0)).toString() || '',
    precoLitro: initialData?.precoLitro?.toString() || '0.000',
    
    // Arla
    litrosArla: initialData?.litrosArla?.toString() || '',
    valorArla: initialData?.valorArla?.toString() || '',
    precoArla: initialData?.precoArla?.toString() || '0.000',
    
    valor: initialData?.valor?.toString() || '',
    posto: initialData?.posto || '',
    formaPagamento: initialData?.formaPagamento || 'Nota Assinada'
  });

  const sortedTrucks = useMemo(() => [...trucks].sort((a,b) => a.placa.localeCompare(b.placa)), [trucks]);
  const sortedDrivers = useMemo(() => [...drivers].sort((a,b) => a.nome.localeCompare(b.nome)), [drivers]);

  // Cálculos Automáticos de Preço por Litro e Total Geral
  useEffect(() => {
    const lDiesel = parseFloat(formData.litros) || 0;
    const vDiesel = parseFloat(formData.valorDiesel) || 0;
    const lArla = parseFloat(formData.litrosArla) || 0;
    const vArla = parseFloat(formData.valorArla) || 0;

    const updates: any = {};

    // Cálculo Preço Diesel
    if (lDiesel > 0 && vDiesel > 0) {
      const pD = (vDiesel / lDiesel).toFixed(3);
      if (pD !== formData.precoLitro) updates.precoLitro = pD;
    }

    // Cálculo Preço Arla
    if (lArla > 0 && vArla > 0) {
      const pA = (vArla / lArla).toFixed(3);
      if (pA !== formData.precoArla) updates.precoArla = pA;
    }

    // Cálculo Valor Total Geral (Diesel + Arla)
    const totalGeral = (vDiesel + vArla).toFixed(2);
    if (totalGeral !== formData.valor) updates.valor = totalGeral;

    if (Object.keys(updates).length > 0) {
      setFormData(prev => ({ ...prev, ...updates }));
    }
  }, [formData.litros, formData.valorDiesel, formData.litrosArla, formData.valorArla]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const record: FinancialRecord = {
      ...formData,
      id: formData.id,
      data: formData.data.includes('-') ? formData.data.split('-').reverse().join('/') : formData.data,
      valor: parseFloat(formData.valor) || 0,
      litros: parseFloat(formData.litros) || 0,
      precoLitro: parseFloat(formData.precoLitro) || 0,
      litrosArla: parseFloat(formData.litrosArla) || 0,
      valorArla: parseFloat(formData.valorArla) || 0,
      precoArla: parseFloat(formData.precoArla) || 0,
      posto: formData.posto,
      categoria: 'combustivel' as const,
      descricao: `Abastecimento Diesel: ${formData.litros}L (R$ ${formData.precoLitro}/L) + Arla: ${formData.litrosArla}L. Pago via ${formData.formaPagamento}.`
    };
    onSuccess(record);
  };

  const labelClass = "block text-[11px] font-black text-slate-500 mb-1 uppercase tracking-tighter";
  const inputClass = "w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-400 transition-all text-slate-700 font-bold shadow-sm";
  const selectClass = "w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-400 transition-all text-slate-700 font-bold appearance-none cursor-pointer shadow-sm";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Dados Básicos */}
      <div className="grid grid-cols-2 gap-4">
        <div className="relative">
          <label className={labelClass}>Tipo Veículo</label>
          <select className={selectClass} value={formData.subCategoria} onChange={e => handleInputChange('subCategoria', e.target.value)} required>
            <option value="Cavalo">Cavalo</option>
            <option value="Aparelho">Aparelho</option>
          </select>
          <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-300 text-[10px] pointer-events-none"></i>
        </div>
        <div className="relative">
          <label className={labelClass}>Placa *</label>
          <select className={selectClass} value={formData.veiculo} onChange={e => handleInputChange('veiculo', e.target.value)} required>
            <option value="">Selecione</option>
            {sortedTrucks.map(t => <option key={t.id} value={t.placa}>{t.placa}</option>)}
          </select>
          <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-300 text-[10px] pointer-events-none"></i>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="relative">
          <label className={labelClass}>Motorista</label>
          <select className={selectClass} value={formData.motorista} onChange={e => handleInputChange('motorista', e.target.value)}>
            <option value="">Selecione</option>
            {sortedDrivers.map(d => <option key={d.id} value={d.nome}>{d.nome}</option>)}
          </select>
          <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-300 text-[10px] pointer-events-none"></i>
        </div>
        <div>
          <label className={labelClass}>Data do Abastecimento</label>
          <input type="date" className={inputClass} value={formData.data.includes('/') ? formData.data.split('/').reverse().join('-') : formData.data} onChange={e => handleInputChange('data', e.target.value)} required />
        </div>
      </div>

      {/* Bloco Diesel */}
      <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 space-y-3 shadow-inner">
        <div className="flex items-center gap-2 mb-1">
           <i className="fas fa-gas-pump text-blue-600 text-xs"></i>
           <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Diesel</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className={labelClass}>Litros Diesel</label>
            <input type="number" step="0.01" className={inputClass} value={formData.litros} onChange={e => handleInputChange('litros', e.target.value)} placeholder="0,00" />
          </div>
          <div>
            <label className={labelClass}>Valor Diesel (R$)</label>
            <input type="number" step="0.01" className={inputClass} value={formData.valorDiesel} onChange={e => handleInputChange('valorDiesel', e.target.value)} placeholder="0,00" />
          </div>
          <div>
            <label className={labelClass}>Preço / Litro</label>
            <div className="bg-white px-3 py-2 border border-slate-100 rounded-lg text-xs font-black text-blue-700 shadow-sm flex items-center justify-center h-[38px]">
              R$ {formData.precoLitro}
            </div>
          </div>
        </div>
      </div>

      {/* Bloco Arla */}
      <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 space-y-3 shadow-inner">
        <div className="flex items-center gap-2 mb-1">
           <i className="fas fa-leaf text-emerald-600 text-xs"></i>
           <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Arla 32</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className={labelClass}>Litros Arla</label>
            <input type="number" step="0.01" className={inputClass} value={formData.litrosArla} onChange={e => handleInputChange('litrosArla', e.target.value)} placeholder="0,00" />
          </div>
          <div>
            <label className={labelClass}>Valor Arla (R$)</label>
            <input type="number" step="0.01" className={inputClass} value={formData.valorArla} onChange={e => handleInputChange('valorArla', e.target.value)} placeholder="0,00" />
          </div>
          <div>
            <label className={labelClass}>Preço / Litro</label>
            <div className="bg-white px-3 py-2 border border-slate-100 rounded-lg text-xs font-black text-emerald-700 shadow-sm flex items-center justify-center h-[38px]">
              R$ {formData.precoArla}
            </div>
          </div>
        </div>
      </div>

      {/* Pagamento e Posto */}
      <div className="grid grid-cols-2 gap-4">
        <div className="relative">
          <label className={labelClass}>Forma de Pagamento</label>
          <select className={selectClass} value={formData.formaPagamento} onChange={e => handleInputChange('formaPagamento', e.target.value)}>
            <option value="Nota Assinada">Nota Assinada</option>
            <option value="Pix">Pix</option>
            <option value="Boleto">Boleto</option>
          </select>
          <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-300 text-[10px] pointer-events-none"></i>
        </div>
        <div className="relative">
          <label className={labelClass}>Posto</label>
          <select 
            className={selectClass} 
            value={formData.posto} 
            onChange={e => handleInputChange('posto', e.target.value)}
            required
          >
            <option value="">Selecione o Posto</option>
            {POSTOS_PREDEFINIDOS.map(posto => (
              <option key={posto} value={posto}>{posto}</option>
            ))}
          </select>
          <i className="fas fa-chevron-down absolute right-3 bottom-3 text-slate-300 text-[10px] pointer-events-none"></i>
        </div>
      </div>

      {/* Resumo Final */}
      <div className="bg-[#162a64] p-5 rounded-2xl text-white flex justify-between items-center shadow-xl">
        <div>
           <p className="text-[10px] font-black uppercase opacity-60 tracking-[0.2em] mb-1">Valor Total Geral</p>
           <h3 className="text-3xl font-black font-montserrat italic tracking-tighter">
             {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(formData.valor))}
           </h3>
        </div>
        <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center border border-white/20">
           <i className="fas fa-wallet text-cyan-400 text-xl"></i>
        </div>
      </div>

      <button type="submit" className="w-full bg-blue-600 text-white font-black py-4 rounded-xl hover:bg-blue-700 transition-all shadow-xl active:scale-[0.98] uppercase tracking-widest text-xs">
        Salvar Abastecimento
      </button>
    </form>
  );
};

export default FuelingForm;
