
export type LogoType = 'vanguarda' | 'cubo' | 'fluxo' | 'rede' | 'orbit';

export enum ShipmentStatus {
  PENDING = 'PENDING',
  IN_TRANSIT = 'IN_TRANSIT',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
  DELAYED = 'DELAYED'
}

export interface Location {
  lat: number;
  lng: number;
  address: string;
}

export interface Shipment {
  id: string;
  trackingNumber: string;
  origin: Location;
  destination: Location;
  status: ShipmentStatus;
  currentLocation: Location;
  estimatedDelivery: string;
  sender: string;
  receiver: string;
  priority: 'High' | 'Medium' | 'Low';
  weight: number;
}

export interface Driver {
  id: string;
  nome: string;
  cpf: string;
  rg: string;
  cnh: string;
  categoria: string;
  vencimentoCnh: string;
  telefone: string;
  status: 'Ativo' | 'Inativo';
  documento?: {
    name: string;
    url: string;
    type: string;
  };
}

export interface Truck {
  id: string;
  placa: string;
  frota?: string;
  marca: string;
  modelo: string;
  ano: string;
  cor: string;
  renavam?: string;
  chassi?: string;
  antt?: string;
  proprietario?: string;
  cpfCnpjProprietario?: string;
  cidade?: string;
  eixos?: string;
  combustivel?: string;
  status: 'Ativo' | 'Inativo';
  documento?: {
    name: string;
    url: string;
    type: string;
  };
}

export interface Trailer {
  id: string;
  placa: string;
  tipo: string;
  ano: string;
  marca: string;
  cor: string;
  modeloAparelho?: string;
  status: 'Ativo' | 'Inativo';
  documento?: {
    name: string;
    url: string;
    type: string;
  };
}

export interface Appliance {
  id: string;
  placa: string;
  marca: string;
  modelo: string;
  modeloAparelho?: string;
  ano: string;
  cor: string;
  status: 'Ativo' | 'Inativo';
  documento?: {
    name: string;
    url: string;
    type: string;
  };
}

// Fixed: Added Client interface to resolve "Module '../types' has no exported member 'Client'" errors
export interface Client {
  id: string;
  nome: string;
  cidade: string;
  cnpj?: string;
  status: 'Ativo' | 'Inativo';
}

export interface FreightRecord {
  id: string;
  cte: string;
  load: string;
  data: string;
  veiculo: string;
  motorista: string;
  origem?: string;
  destino?: string;
  valor: number;
  status: string;
  type: 'sider' | 'camara';
  cliente?: string;
  clienteOrigem?: string;
  clienteDestino?: string;
  loadDate?: string;
  loadTime?: string;
  apresentacao?: { 
    date?: string; 
    time: string; 
    status: string 
  };
  chegada?: { 
    date?: string; 
    time: string; 
    status: string 
  };
  chegadaMotorista?: {
    date?: string;
    time: string;
    status: string;
  };
}

export interface FinancialRecord {
  id: string;
  data: string;
  descricao: string;
  valor: number;
  categoria: 'combustivel' | 'manutencao' | 'multas' | 'vales' | 'despesas' | 'pedagio';
  veiculo?: string;
  motorista?: string;
  vale?: number;
  despesasGerais?: number;
  subCategoria?: string;
  tipoManutencao?: string;
  servicoRealizado?: string;
  oficina?: string;
  kmAtual?: number;
  kmProximaRevisao?: number;
  statusManutencao?: string;
  documentoUrl?: string;
  litros?: number;
  precoLitro?: number;
  litrosArla?: number;
  valorArla?: number;
  precoArla?: number;
  kmInicial?: number;
  kmFinal?: number;
  formaPagamento?: string;
  posto?: string;
  autoInfracao?: string;
  codInfracao?: string;
  responsabilidade?: string;
  local?: string;
  status?: string;
  horario?: string;
}

export interface RevisionEntry {
  date: string;
  km: string;
  obs?: string;
}

export interface VehicleRevision {
  id: string; 
  items: Record<string, RevisionEntry>;
}

export interface DriverScore {
  id: string;
  driverId: string;
  driverName: string;
  date: string;
  points: number;
  grade: 'Azul' | 'Verde' | 'Amarela' | 'Vermelha' | 'Preta';
  observacoes?: string;
}

export interface DeliveredDocument {
  id: string;
  placa: string;
  motorista: string;
  dataInicioDiario: string;
  dataFinalDiario: string;
  dataEntregaCheckList: string;
  checkListStatus: 'Entregou' | 'Não Entregou';
  diarioBordoStatus: 'Entregou' | 'Não Entregou';
  acertoStatus: 'Entregou' | 'Não Entregou';
  observacoes?: string;
}

export interface DocumentValidityRecord {
  id: string;
  category: 'cronotacografo' | 'fumaca' | 'frio';
  vehicleType: 'Cavalo' | 'Carreta';
  placa: string;
  dataRealizado: string;
  dataValidade: string;
  documentoUrl?: string;
  documentoName?: string;
  observacoes?: string;
}

export interface LoginRecord {
  id: string;
  nome: string;
  site: string;
  login: string;
  senha: string;
  observacoes: string;
}

export interface SettlementRecord {
  id: string;
  data: string;
  periodoInicio: string;
  periodoFim: string;
  veiculo: string;
  motorista: string;
  valorComissao: number;
  vale: number;
  despesas: number;
  valorTotal: number;
  kmInicial?: number;
  kmFinal?: number;
  observacoes?: string;
}

export interface AppNotification {
  id: string;
  type: 'danger' | 'warning' | 'info' | 'success';
  title: string;
  subtitle: string;
  date: string;
  icon: string;
  daysRemaining?: number;
  targetTab?: string;
}
