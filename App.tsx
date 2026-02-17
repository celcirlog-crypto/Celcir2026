
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  FreightRecord, FinancialRecord, Driver, Truck, Trailer, Appliance, 
  DriverScore, DeliveredDocument, DocumentValidityRecord, LoginRecord, 
  SettlementRecord, VehicleRevision
} from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import FreightManager from './components/FreightManager';
import GenericListManager from './components/GenericListManager';
import DriverManager from './components/DriverManager';
import TruckManager from './components/TruckManager';
import TrailerManager from './components/TrailerManager';
import ApplianceManager from './components/ApplianceManager';
import SettlementManager from './components/SettlementManager';
import ExpenseByDriverManager from './components/ExpenseByDriverManager';
import CourseManager from './components/CourseManager';
import ScoreManager from './components/ScoreManager';
import DeliveredDocumentManager from './components/DeliveredDocumentManager';
import DocumentValidityManager from './components/DocumentValidityManager';
import LoginManager from './components/LoginManager';
import FloatingSaveButton from './components/FloatingSaveButton';
import AuthLayout from './components/AuthLayout';
import { db, auth, saveToCloud, subscribeToCloud } from './services/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { SEED_DRIVERS, SEED_TRUCKS, SEED_TRAILERS, SEED_FREIGHTS, SEED_ASO } from './seedData';

const APP_VERSION = '4.4.2-prod';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isCloudOnline, setIsCloudOnline] = useState(false);
  
  const stateRef = useRef<any>({});
  const lastSyncTimeRef = useRef<number>(0);
  const syncQueueRef = useRef<Record<string, any>>({});
  const syncTimeoutRef = useRef<any>(null);
  const isFirstLoadRef = useRef<boolean>(true);

  // Monitorar estado de autenticação
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        setUser(null);
        setIsCloudOnline(false);
      } else {
        setUser(currentUser);
      }
      setAuthLoading(false);
    }, (error) => {
      console.error("Auth Observer Error:", error);
      setAuthLoading(false);
    });
    return () => unsubscribeAuth();
  }, []);

  const getLocal = <T,>(key: string, def: T): T => {
    if (typeof window === 'undefined') return def;
    const s = localStorage.getItem(key);
    if (!s) return def;
    try { 
      const parsed = JSON.parse(s);
      return (Array.isArray(parsed) && parsed.length === 0 && Array.isArray(def)) ? def : parsed;
    } catch { return def; }
  };

  const [drivers, setDrivers] = useState<Driver[]>(() => getLocal('drivers', SEED_DRIVERS));
  const [trucks, setTrucks] = useState<Truck[]>(() => getLocal('trucks', SEED_TRUCKS));
  const [trailers, setTrailers] = useState<Trailer[]>(() => getLocal('trailers', SEED_TRAILERS));
  const [aparelhos, setAparelhos] = useState<Appliance[]>(() => getLocal('aparelhos', []));
  const [freights, setFreights] = useState<FreightRecord[]>(() => getLocal('freights', SEED_FREIGHTS));
  const [financials, setFinancials] = useState<FinancialRecord[]>(() => getLocal('financials', []));
  const [driverScores, setDriverScores] = useState<DriverScore[]>(() => getLocal('driverScores', []));
  const [deliveredDocuments, setDeliveredDocuments] = useState<DeliveredDocument[]>(() => getLocal('deliveredDocuments', []));
  const [validityRecords, setValidityRecords] = useState<DocumentValidityRecord[]>(() => getLocal('validityRecords', []));
  const [loginRecords, setLoginRecords] = useState<LoginRecord[]>(() => getLocal('loginRecords', []));
  const [settlementRecords, setSettlementRecords] = useState<SettlementRecord[]>(() => getLocal('settlementRecords', []));
  const [courseRecords, setCourseRecords] = useState<Record<string, Record<string, string>>>(() => getLocal('courseRecords', { aso: SEED_ASO, toxicologico: {}, direcao: {} }));
  const [vehicleRevisions, setVehicleRevisions] = useState<VehicleRevision[]>(() => getLocal('vehicleRevisions', []));

  useEffect(() => {
    stateRef.current = { drivers, trucks, trailers, aparelhos, freights, financials, driverScores, deliveredDocuments, validityRecords, loginRecords, settlementRecords, courseRecords, vehicleRevisions };
  }, [drivers, trucks, trailers, aparelhos, freights, financials, driverScores, deliveredDocuments, validityRecords, loginRecords, settlementRecords, courseRecords, vehicleRevisions]);

  const processSyncQueue = useCallback(async () => {
    if (Object.keys(syncQueueRef.current).length === 0 || !db || !auth.currentUser) return;
    const payload = { ...syncQueueRef.current };
    syncQueueRef.current = {};
    setIsSyncing(true);
    try {
      const success = await saveToCloud(auth.currentUser.uid, payload);
      if (success) {
        lastSyncTimeRef.current = Date.now();
        setIsCloudOnline(true);
      } else {
        syncQueueRef.current = { ...payload, ...syncQueueRef.current };
        setIsCloudOnline(false);
      }
    } catch {
      syncQueueRef.current = { ...payload, ...syncQueueRef.current };
      setIsCloudOnline(false);
    } finally { setIsSyncing(false); }
  }, []);

  const persistChange = useCallback((key: string, value: any) => {
    if (typeof window !== 'undefined') localStorage.setItem(key, JSON.stringify(value));
    if (!auth.currentUser) return; 
    syncQueueRef.current[key] = value;
    if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
    syncTimeoutRef.current = setTimeout(processSyncQueue, 800);
  }, [processSyncQueue]);

  const persistEverything = useCallback(async () => {
    if (!db || !auth.currentUser) {
      setIsSyncing(true);
      await new Promise(r => setTimeout(r, 500));
      setIsSyncing(false);
      return false;
    }
    setIsSyncing(true);
    try {
      const success = await saveToCloud(auth.currentUser.uid, stateRef.current);
      if (success) { 
        lastSyncTimeRef.current = Date.now(); 
        setIsCloudOnline(true);
        return true; 
      }
      return false;
    } catch { 
      setIsCloudOnline(false);
      return false; 
    } 
    finally { setTimeout(() => setIsSyncing(false), 300); }
  }, []);

  useEffect(() => {
    if (!db || !user) { 
      setIsCloudOnline(false); 
      return; 
    }
    
    const unsubscribe = subscribeToCloud(user.uid, (cloudData) => {
      if (cloudData) {
        setIsCloudOnline(true);
        const isSafe = isFirstLoadRef.current || (Date.now() - lastSyncTimeRef.current > 2000);
        if (isSafe) {
          const setters: any = { drivers: setDrivers, trucks: setTrucks, trailers: setTrailers, aparelhos: setAparelhos, freights: setFreights, financials: setFinancials, driverScores: setDriverScores, deliveredDocuments: setDeliveredDocuments, validityRecords: setValidityRecords, loginRecords: setLoginRecords, settlementRecords: setSettlementRecords, courseRecords: setCourseRecords, vehicleRevisions: setVehicleRevisions };
          
          Object.keys(cloudData).forEach(key => {
            if (setters[key]) {
              const cloudStr = JSON.stringify(cloudData[key]);
              if (JSON.stringify(stateRef.current[key]) !== cloudStr) {
                setters[key](cloudData[key]);
                if (typeof window !== 'undefined') localStorage.setItem(key, cloudStr);
              }
            }
          });
          isFirstLoadRef.current = false;
        }
      } else { 
        setIsCloudOnline(false); 
      }
    });
    return () => unsubscribe();
  }, [user]);

  const handleSave = (key: string, setter: React.Dispatch<React.SetStateAction<any>>, data: any) => {
    setter((prev: any[]) => {
      const updated = [...(prev || []).filter((x: any) => String(x.id) !== String(data.id)), data];
      persistChange(key, updated);
      return updated;
    });
  };

  const handleDelete = (key: string, setter: React.Dispatch<React.SetStateAction<any>>, id: string) => {
    setter((prev: any[]) => {
      const updated = (prev || []).filter((item: any) => String(item.id) !== String(id));
      persistChange(key, updated);
      return updated;
    });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#162a64]">
        <div className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-cyan-400 font-black uppercase text-[10px] tracking-widest">Carregando Sistema...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthLayout />;
  }

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden font-montserrat select-none">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen} 
        isCollapsed={isSidebarCollapsed} 
        setIsCollapsed={setIsSidebarCollapsed} 
        isOnline={isCloudOnline} 
        isSyncing={isSyncing}
        version={APP_VERSION} 
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <Header 
          activeTab={activeTab} 
          setIsSidebarOpen={setIsSidebarOpen} 
          notifications={[]} 
          notificationsEnabled={true} 
          setNotificationsEnabled={() => {}} 
          setActiveTab={setActiveTab} 
          onDismissNotification={() => {}} 
          onSave={persistEverything} 
          isSyncing={isSyncing}
          isOnline={isCloudOnline}
          userEmail={user.email || 'Usuário'}
        />
        <main className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth hide-scrollbar bg-[#f8fafc]">
          {(() => {
            switch (activeTab) {
              case 'dashboard': return <Dashboard freights={freights} financials={financials} driverCount={drivers.length} truckCount={trucks.length} trailerCount={trailers.length} onRefresh={persistEverything} isSyncing={isSyncing} isOnline={isCloudOnline} />;
              case 'fretes-sider': return <FreightManager title="Fretes Sider" subtitle="Cargas em Sider" type="sider" data={freights.filter(f => f.type === 'sider')} drivers={drivers} trucks={trucks} onSave={(f) => handleSave('freights', setFreights, f)} onDelete={(id) => handleDelete('freights', setFreights, id)} onRefresh={persistEverything} />;
              case 'fretes-camara': return <FreightManager title="Fretes Câmara" subtitle="Cargas Frigorificadas" type="camara" data={freights.filter(f => f.type === 'camara')} drivers={drivers} trucks={trucks} onSave={(f) => handleSave('freights', setFreights, f)} onDelete={(id) => handleDelete('freights', setFreights, id)} onRefresh={persistEverything} />;
              case 'acertos': return <SettlementManager trucks={trucks} freights={freights} financials={financials} drivers={drivers} settlementRecords={settlementRecords} onSaveSettlement={(s) => handleSave('settlementRecords', setSettlementRecords, s)} onDeleteSettlement={(id) => handleDelete('settlementRecords', setSettlementRecords, id)} onSaveFreight={(f) => handleSave('freights', setFreights, f)} onDeleteFreight={(id) => handleDelete('freights', setFreights, id)} onRefresh={persistEverything} />;
              case 'despesas': return <ExpenseByDriverManager drivers={drivers} trucks={trucks} financials={financials} onSave={(r) => handleSave('financials', setFinancials, r)} onDelete={(id) => handleDelete('financials', setFinancials, id)} />;
              case 'manutencoes': return <GenericListManager title="Manutenção" subtitle="Oficina e Reparos" category="manutencao" data={financials.filter(f => f.categoria === 'manutencao')} drivers={drivers} trucks={trucks} trailers={trailers} aparelhos={aparelhos} revisions={vehicleRevisions} onSaveRevision={(r) => handleSave('vehicleRevisions', setVehicleRevisions, r)} onSave={(r) => handleSave('financials', setFinancials, r)} onDelete={(id) => handleDelete('financials', setFinancials, id)} onRefresh={persistEverything} />;
              case 'abastecimentos': return <GenericListManager title="Abastecimentos" subtitle="Combustível e Arla" category="combustivel" data={financials.filter(f => f.categoria === 'combustivel')} drivers={drivers} trucks={trucks} onSave={(r) => handleSave('financials', setFinancials, r)} onDelete={(id) => handleDelete('financials', setFinancials, id)} onRefresh={persistEverything} />;
              case 'pedagio': return <GenericListManager title="Pedágio" subtitle="Passagens em Praças" category="pedagio" data={financials.filter(f => f.categoria === 'pedagio')} drivers={drivers} trucks={trucks} freights={freights} onSave={(r) => handleSave('financials', setFinancials, r)} onDelete={(id) => handleDelete('financials', setFinancials, id)} onRefresh={persistEverything} />;
              case 'multas': return <GenericListManager title="Multas" subtitle="Gestão de Infrações" category="multas" data={financials.filter(f => f.categoria === 'multas')} drivers={drivers} trucks={trucks} onSave={(r) => handleSave('financials', setFinancials, r)} onDelete={(id) => handleDelete('financials', setFinancials, id)} onRefresh={persistEverything} />;
              case 'cursos-aso': return <CourseManager title="ASO" category="aso" drivers={drivers} records={courseRecords.aso || {}} onSave={(id, date) => { const next = {...(courseRecords.aso || {}), [id]: date}; setCourseRecords(prev => ({...prev, aso: next})); persistChange('courseRecords', {...courseRecords, aso: next}); }} onDelete={(id) => { const next = {...(courseRecords.aso || {})}; delete next[id]; setCourseRecords(prev => ({...prev, aso: next})); persistChange('courseRecords', {...courseRecords, aso: next}); }} onRefresh={persistEverything} />;
              case 'cursos-toxicologico': return <CourseManager title="Tóxico" category="toxicologico" drivers={drivers} records={courseRecords.toxicologico || {}} onSave={(id, date) => { const next = {...(courseRecords.toxicologico || {}), [id]: date}; setCourseRecords(prev => ({...prev, toxicologico: next})); persistChange('courseRecords', {...courseRecords, toxicologico: next}); }} onDelete={(id) => { const next = {...(courseRecords.toxicologico || {})}; delete next[id]; setCourseRecords(prev => ({...prev, toxicologico: next})); persistChange('courseRecords', {...courseRecords, toxicologico: next}); }} onRefresh={persistEverything} />;
              case 'cursos-direcao': return <CourseManager title="Direção" category="direcao" drivers={drivers} records={courseRecords.direcao || {}} onSave={(id, date) => { const next = {...(courseRecords.direcao || {}), [id]: date}; setCourseRecords(prev => ({...prev, direcao: next})); persistChange('courseRecords', {...courseRecords, direcao: next}); }} onDelete={(id) => { const next = {...(courseRecords.direcao || {})}; delete next[id]; setCourseRecords(prev => ({...prev, direcao: next})); persistChange('courseRecords', {...courseRecords, direcao: next}); }} onRefresh={persistEverything} />;
              case 'pontuacao': return <ScoreManager scores={driverScores} drivers={drivers} onSave={(s) => handleSave('driverScores', setDriverScores, s)} onDelete={(id) => handleDelete('driverScores', setDriverScores, id)} />;
              case 'documentos-entregues': return <DeliveredDocumentManager documents={deliveredDocuments} drivers={drivers} trucks={trucks} onSave={(d) => handleSave('deliveredDocuments', setDeliveredDocuments, d)} onDelete={(id) => handleDelete('deliveredDocuments', setDeliveredDocuments, id)} />;
              case 'validade-documentos': return <DocumentValidityManager records={validityRecords} trucks={trucks} trailers={trailers} onSave={(r) => handleSave('validityRecords', setValidityRecords, r)} onDelete={(id) => handleDelete('validityRecords', setValidityRecords, id)} onRefresh={persistEverything} />;
              case 'logins': return <LoginManager records={loginRecords} onSave={(l) => handleSave('loginRecords', setLoginRecords, l)} onImport={(items) => handleSave('loginRecords', setLoginRecords, items)} onDelete={(id) => handleDelete('loginRecords', setLoginRecords, id)} onRefresh={persistEverything} />;
              case 'motoristas': return <DriverManager drivers={drivers} onSave={(d) => handleSave('drivers', setDrivers, d)} onImport={(items) => handleSave('drivers', setDrivers, items)} onDelete={(id) => handleDelete('drivers', setDrivers, id)} onRefresh={persistEverything} />;
              case 'cavalos': return <TruckManager trucks={trucks} onSave={(t) => handleSave('trucks', setTrucks, t)} onDelete={(id) => handleDelete('trucks', setTrucks, id)} onRefresh={persistEverything} />;
              case 'carretas': return <TrailerManager trailers={trailers} onSave={(t) => handleSave('trailers', setTrailers, t)} onDelete={(id) => handleDelete('trailers', setTrailers, id)} onRefresh={persistEverything} />;
              case 'aparelhos': return <ApplianceManager appliances={aparelhos} trailers={trailers} onSave={(a) => handleSave('aparelhos', setAparelhos, a)} onDelete={(id) => handleDelete('aparelhos', setAparelhos, id)} onSaveTrailer={(t) => handleSave('trailers', setTrailers, t)} onDeleteTrailer={(id) => handleDelete('trailers', setTrailers, id)} onRefresh={persistEverything} />;
              default: return <Dashboard freights={freights} financials={financials} driverCount={drivers.length} truckCount={trucks.length} trailerCount={trailers.length} onRefresh={persistEverything} isSyncing={isSyncing} isOnline={isCloudOnline} />;
            }
          })()}
        </main>
      </div>
      <FloatingSaveButton 
        onSave={persistEverything} 
        isSyncing={isSyncing} 
        isOnline={isCloudOnline} 
      />
    </div>
  );
};

export default App;
