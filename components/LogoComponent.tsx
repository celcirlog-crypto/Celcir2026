
import React from 'react';
import { LogoType } from '../types';

interface LogoProps {
  type: LogoType;
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const LogoComponent: React.FC<LogoProps> = ({ type, className = "", showText = false, size = 'md' }) => {
  const dimensions = {
    sm: 'w-6 h-6',
    md: 'w-12 h-12',
    lg: 'w-24 h-24',
    xl: 'w-48 h-48'
  };

  const renderSVG = () => {
    switch (type) {
      case 'orbit':
        return (
          <svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
            <circle cx="256" cy="256" r="250" fill="none" stroke="#ffffff" strokeWidth="30"/>
            <path d="M380 256c0 68.5-55.5 124-124 124s-124-55.5-124-124 55.5-124 124-124c25.4 0 49 7.6 68.7 20.7l28.3-28.3C326.3 103.1 292.6 92 256 92c-90.6 0-164 73.4-164 164s73.4 164 164 164 164-73.4 164-164h-44z" fill="#22d3ee"/>
            <circle cx="256" cy="256" r="46" fill="#22d3ee"/>
          </svg>
        );
      case 'vanguarda':
        return (
          <svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
            <path d="M420,160 C380,80 300,60 256,60 C140,60 60,160 60,256 C60,352 140,452 256,452 C300,452 380,432 420,352" fill="none" stroke="white" strokeWidth="40" strokeLinecap="round"/>
            <path d="M230,140 V420 H400" fill="none" stroke="#22d3ee" strokeWidth="60" strokeLinecap="square"/>
          </svg>
        );
      case 'cubo':
        return (
          <svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
            <path d="M256,40 L460,150 V360 L256,470 L52,360 V150 Z" fill="#162a64" stroke="white" strokeWidth="10"/>
            <path d="M256,256 L460,150 M256,256 V470 M256,256 L52,150" stroke="white" strokeWidth="20" opacity="0.3"/>
            <circle cx="256" cy="256" r="60" fill="#22d3ee" />
          </svg>
        );
      case 'fluxo':
        return (
          <svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
            <path d="M400,150 C360,100 300,80 256,80 C150,80 80,160 80,256 C80,352 150,432 256,432 C300,432 360,412 400,362" fill="none" stroke="white" strokeWidth="45" strokeLinecap="round"/>
            <path d="M240,160 V400 H420" fill="none" stroke="#22d3ee" strokeWidth="60" strokeLinecap="square"/>
          </svg>
        );
      case 'rede':
        return (
          <svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
            <circle cx="256" cy="256" r="200" fill="none" stroke="white" strokeWidth="30" />
            <circle cx="256" cy="256" r="40" fill="#22d3ee" />
            <circle cx="456" cy="256" r="30" fill="#22d3ee" />
            <circle cx="56" cy="256" r="30" fill="#22d3ee" />
          </svg>
        );
      default:
        return (
          <svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
            <circle cx="256" cy="256" r="250" fill="none" stroke="#ffffff" strokeWidth="30"/>
            <path d="M380 256c0 68.5-55.5 124-124 124s-124-55.5-124-124 55.5-124 124-124c25.4 0 49 7.6 68.7 20.7l28.3-28.3C326.3 103.1 292.6 92 256 92c-90.6 0-164 73.4-164 164s73.4 164 164 164 164-73.4 164-164h-44z" fill="#22d3ee"/>
            <circle cx="256" cy="256" r="46" fill="#22d3ee"/>
          </svg>
        );
    }
  };

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className={`${dimensions[size]} transition-all duration-500 transform`}>
        {renderSVG()}
      </div>
      {showText && (
        <div className="mt-3 text-center">
          <h1 className="font-montserrat font-black italic text-2xl tracking-tighter text-white leading-none uppercase">
            CELCIR&nbsp;<span className="text-cyan-400">LOG</span>
          </h1>
          <p className="text-[6px] font-black uppercase tracking-[0.4em] text-white/50 mt-1">LOGÍSTICA INTELIGENTE</p>
        </div>
      )}
    </div>
  );
};

export default LogoComponent;
