
import React from 'react';
import { Shipment, ShipmentStatus } from '../types';

interface MapViewProps {
  shipments: Shipment[];
}

const MapView: React.FC<MapViewProps> = ({ shipments }) => {
  return (
    <div className="relative h-[calc(100vh-200px)] bg-slate-100 rounded-3xl border border-slate-200 overflow-hidden shadow-inner">
      {/* Simulated Map Background */}
      <div className="absolute inset-0 opacity-20 pointer-events-none" style={{
        backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)',
        backgroundSize: '40px 40px'
      }}></div>

      <div className="absolute top-6 left-6 z-10 flex flex-col gap-3">
        <div className="bg-white/90 backdrop-blur p-4 rounded-2xl shadow-xl border border-white/20 w-64">
          <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
            <i className="fas fa-satellite text-blue-500"></i>
            Fleet Overview
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Total Active</span>
              <span className="font-bold">{shipments.length}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">On Track</span>
              <span className="font-bold text-green-600">{shipments.filter(s => s.status !== ShipmentStatus.DELAYED).length}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Requires Attention</span>
              <span className="font-bold text-red-600">{shipments.filter(s => s.status === ShipmentStatus.DELAYED).length}</span>
            </div>
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur p-4 rounded-2xl shadow-xl border border-white/20">
          <div className="flex flex-col gap-2">
            <button className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-slate-600 shadow hover:bg-slate-50"><i className="fas fa-plus"></i></button>
            <button className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-slate-600 shadow hover:bg-slate-50"><i className="fas fa-minus"></i></button>
            <div className="h-px bg-slate-200 my-1"></div>
            <button className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow hover:bg-blue-700"><i className="fas fa-location-crosshairs"></i></button>
          </div>
        </div>
      </div>

      {/* Simulated Shipment Markers */}
      <div className="absolute inset-0">
        {shipments.map((s, idx) => {
          // Semi-random positioning for simulation
          const left = 20 + (idx * 25) % 60;
          const top = 30 + (idx * 15) % 50;
          const isDelayed = s.status === ShipmentStatus.DELAYED;

          return (
            <div key={s.id} className="absolute group" style={{ left: `${left}%`, top: `${top}%` }}>
              <div className="relative">
                {/* Ping Animation */}
                <div className={`absolute -inset-2 rounded-full opacity-50 ${isDelayed ? 'bg-red-500 animate-ping' : 'bg-blue-500 animate-pulse'}`}></div>
                
                {/* Marker */}
                <div className={`relative w-6 h-6 rounded-full flex items-center justify-center text-white shadow-lg cursor-pointer transform hover:scale-125 transition-transform ${isDelayed ? 'bg-red-600' : 'bg-blue-600'}`}>
                  <i className={`fas ${isDelayed ? 'fa-triangle-exclamation' : 'fa-truck'} text-[10px]`}></i>
                </div>

                {/* Info Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-40 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  <div className="bg-slate-900 text-white p-3 rounded-xl shadow-2xl relative">
                    <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">{s.trackingNumber}</p>
                    <p className="text-xs font-bold leading-tight">{s.currentLocation.address}</p>
                    <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-slate-900"></div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="absolute bottom-6 left-6 right-6">
        <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/20 flex items-center gap-4 max-w-2xl mx-auto">
          <div className="flex -space-x-3 overflow-hidden">
            {[1, 2, 3, 4].map(i => (
              <img key={i} src={`https://picsum.photos/seed/driver${i}/32/32`} className="inline-block h-8 w-8 rounded-full ring-2 ring-white" alt="Driver" />
            ))}
          </div>
          <p className="text-xs font-medium text-slate-600">
            <span className="font-bold text-slate-900">12 drivers</span> are currently active in the circuit.
          </p>
          <div className="flex-1"></div>
          <button className="bg-slate-900 text-white text-[10px] font-black uppercase tracking-wider px-4 py-2 rounded-lg hover:bg-slate-800">
            Manage Fleet
          </button>
        </div>
      </div>
    </div>
  );
};

export default MapView;
