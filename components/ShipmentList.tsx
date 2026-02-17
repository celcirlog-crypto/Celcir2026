
import React, { useState } from 'react';
import { Shipment, ShipmentStatus } from '../types';

interface ShipmentListProps {
  shipments: Shipment[];
}

const ShipmentList: React.FC<ShipmentListProps> = ({ shipments }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<ShipmentStatus | 'ALL'>('ALL');

  const filteredShipments = shipments.filter(s => {
    const matchesSearch = s.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.receiver.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'ALL' || s.status === filter;
    return matchesSearch && matchesFilter;
  });

  const getStatusStyle = (status: ShipmentStatus) => {
    switch (status) {
      case ShipmentStatus.DELIVERED: return 'bg-green-100 text-green-700 border-green-200';
      case ShipmentStatus.IN_TRANSIT: return 'bg-blue-100 text-blue-700 border-blue-200';
      case ShipmentStatus.DELAYED: return 'bg-orange-100 text-orange-700 border-orange-200';
      case ShipmentStatus.PENDING: return 'bg-slate-100 text-slate-700 border-slate-200';
      case ShipmentStatus.FAILED: return 'bg-red-100 text-red-700 border-red-200';
    }
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
          <input 
            type="text"
            placeholder="Search by ID or Receiver..."
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-hide">
          {['ALL', ...Object.values(ShipmentStatus)].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status as any)}
              className={`
                whitespace-nowrap px-4 py-2 rounded-lg text-xs font-bold border transition-all
                ${filter === status 
                  ? 'bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-900/10' 
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'}
              `}
            >
              {status.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredShipments.length > 0 ? filteredShipments.map((s) => (
          <div 
            key={s.id} 
            className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-blue-300 transition-all shadow-sm group flex flex-col lg:flex-row gap-6 items-start lg:items-center"
          >
            <div className="flex-1 space-y-3 min-w-0 w-full">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">#{s.trackingNumber}</span>
                <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase border ${getStatusStyle(s.status)}`}>
                  {s.status.replace('_', ' ')}
                </span>
                <span className={`text-[10px] font-bold px-2 py-1 rounded bg-slate-100 text-slate-600`}>
                  Priority: {s.priority}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <div className="mt-1 w-6 h-6 bg-slate-50 rounded flex items-center justify-center text-slate-400 text-[10px]">
                    <i className="fas fa-location-arrow"></i>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">Origin</p>
                    <p className="text-sm font-semibold text-slate-700 truncate">{s.origin.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-1 w-6 h-6 bg-slate-50 rounded flex items-center justify-center text-slate-400 text-[10px]">
                    <i className="fas fa-map-pin"></i>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">Destination</p>
                    <p className="text-sm font-semibold text-slate-700 truncate">{s.destination.address}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="h-px lg:h-12 w-full lg:w-px bg-slate-100"></div>

            <div className="flex flex-wrap lg:flex-nowrap items-center gap-6 w-full lg:w-auto">
              <div className="min-w-[120px]">
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">Receiver</p>
                <p className="text-sm font-bold text-slate-800">{s.receiver}</p>
              </div>
              <div className="min-w-[140px]">
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">Est. Delivery</p>
                <p className="text-sm font-bold text-slate-800">{new Date(s.estimatedDelivery).toLocaleDateString()}</p>
              </div>
              <button className="flex-1 lg:flex-none bg-slate-100 text-slate-700 font-bold text-xs px-6 py-3 rounded-xl hover:bg-slate-200 transition-colors">
                View Details
              </button>
            </div>
          </div>
        )) : (
          <div className="py-20 text-center bg-white rounded-2xl border-2 border-dashed border-slate-200">
            <div className="w-16 h-16 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-box-open text-3xl"></i>
            </div>
            <h3 className="text-slate-800 font-bold">No Shipments Found</h3>
            <p className="text-slate-500 text-sm">Try adjusting your filters or search term.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShipmentList;
