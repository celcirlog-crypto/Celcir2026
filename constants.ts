
import { Shipment, ShipmentStatus } from './types';

export const MOCK_SHIPMENTS: Shipment[] = [
  {
    id: '1',
    trackingNumber: 'LOG-BR-100234',
    origin: { lat: -23.5505, lng: -46.6333, address: 'São Paulo, SP' },
    destination: { lat: -22.9068, lng: -43.1729, address: 'Rio de Janeiro, RJ' },
    status: ShipmentStatus.IN_TRANSIT,
    currentLocation: { lat: -23.1857, lng: -45.8892, address: 'São José dos Campos, SP' },
    estimatedDelivery: '2023-11-20T18:00:00Z',
    sender: 'TechMart Inc.',
    receiver: 'Alice Johnson',
    priority: 'High',
    weight: 2.5
  },
  {
    id: '2',
    trackingNumber: 'LOG-BR-100235',
    origin: { lat: -19.9167, lng: -43.9345, address: 'Belo Horizonte, MG' },
    destination: { lat: -25.4284, lng: -49.2733, address: 'Curitiba, PR' },
    status: ShipmentStatus.PENDING,
    currentLocation: { lat: -19.9167, lng: -43.9345, address: 'Belo Horizonte, MG' },
    estimatedDelivery: '2023-11-21T10:00:00Z',
    sender: 'HomeDecor Co.',
    receiver: 'Bob Smith',
    priority: 'Medium',
    weight: 15.0
  },
  {
    id: '3',
    trackingNumber: 'LOG-BR-100236',
    origin: { lat: -3.7172, lng: -38.5433, address: 'Fortaleza, CE' },
    destination: { lat: -23.5505, lng: -46.6333, address: 'São Paulo, SP' },
    status: ShipmentStatus.DELIVERED,
    currentLocation: { lat: -23.5505, lng: -46.6333, address: 'São Paulo, SP' },
    estimatedDelivery: '2023-11-18T14:30:00Z',
    sender: 'EcoSystems SA',
    receiver: 'Charlie Davis',
    priority: 'Low',
    weight: 1.2
  },
  {
    id: '4',
    trackingNumber: 'LOG-BR-100237',
    origin: { lat: -15.7801, lng: -47.9292, address: 'Brasília, DF' },
    destination: { lat: -30.0346, lng: -51.2177, address: 'Porto Alegre, RS' },
    status: ShipmentStatus.DELAYED,
    currentLocation: { lat: -20.4428, lng: -54.6464, address: 'Campo Grande, MS' },
    estimatedDelivery: '2023-11-22T09:00:00Z',
    sender: 'Global Logistica',
    receiver: 'Diana Ross',
    priority: 'High',
    weight: 42.0
  }
];
