import React from 'react';
import { LogoType } from '../types';
import LogoComponent from './LogoComponent';

interface BrandingManagerProps {
  currentLogo: LogoType;
  onSelectLogo: (type: LogoType) => void;
}

const BrandingManager: React.FC<BrandingManagerProps> = ({ currentLogo, onSelectLogo }) => {
  const logos: { id: LogoType; name: string; desc: string }[] = [
    { id: 'orbit', name: 'Novo Orbit (C + Dot)', desc: 'Design minimalista e moderno focado no monitoramento.' },
    { id: 'vanguarda', name: 'Vanguarda Digital', desc: 'Minimalismo moderno e foco em integração total.' },
    { id: 'cubo', name: 'Cubo Logístico', desc: 'Sólido e robusto, sugerindo segurança e volume.' },
    { id: 'fluxo', name: 'Fluxo Dinâmico', desc: 'Velocidade e movimento constante no transporte.' },
    { id: 'rede', name: 'Nó de Rede', desc: 'Conectividade total e rastreio de pontos da malha.' }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20 text-left">
      <div className="bg-[#162a64] text-white p-8 rounded-[40px] shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-8 border border-white/10">
        <div className="flex items-center gap-6">
           <div className="w-16 h-16 bg-white/10 rounded-[24px] flex items-center justify-center border border-white/20">
              <i className="fas fa-palette text-3xl text-cyan-400"></i>
           </div>
           <div>
              <h1 className="text-3xl font-black font-montserrat italic uppercase tracking-tighter leading-none">IDENTIDADE VISUAL</h1>
              <p className="text-cyan-400 text-[10px] mt-2 font-black uppercase tracking-[0.4em]">ESCOLHA A SUA LOGO PREFERIDA</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {logos.map((logo) => (
          <div 
            key={logo.id}
            onClick={() => onSelectLogo(logo.id)}
            className={`cursor-pointer group relative bg-white rounded-[32px] p-8 border-4 transition-all duration-300 ${
              currentLogo === logo.id 
                ? 'border-blue-500 shadow-2xl shadow-blue-500/20' 
                : 'border-slate-100 hover:border-blue-200 hover:shadow-xl'
            }`}
          >
            {currentLogo === logo.id && (
              <div className="absolute top-4 right-4 w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center shadow-lg animate-bounce">
                <i className="fas fa-check"></i>
              </div>
            )}
            
            <div className="flex flex-col items-center gap-6">
              <div className={`p-10 rounded-[40px] transition-all duration-500 ${
                currentLogo === logo.id ? 'bg-[#162a64]' : 'bg-slate-50 group-hover:bg-slate-100'
              }`}>
                <LogoComponent 
                  type={logo.id} 
                  size="xl" 
                  className={currentLogo === logo.id ? '' : 'grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-100'} 
                />
              </div>
              
              <div className="text-center">
                <h3 className={`text-xl font-black italic uppercase tracking-tight ${
                  currentLogo === logo.id ? 'text-blue-600' : 'text-slate-700'
                }`}>
                  {logo.name}
                </h3>
                <p className="text-sm text-slate-400 font-medium mt-2 max-w-[280px]">
                  {logo.desc}
                </p>
              </div>

              <button className={`mt-4 px-8 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all ${
                currentLogo === logo.id 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : 'bg-slate-100 text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600'
              }`}>
                {currentLogo === logo.id ? 'Logo Atual' : 'Selecionar Modelo'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BrandingManager;