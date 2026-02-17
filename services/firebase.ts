
import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, doc, onSnapshot, collection, writeBatch, 
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager 
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// Configuração fornecida pelo usuário
const firebaseConfig = {
  apiKey: "AIzaSyBb03sNqY7wkpYPNguzHFrdjxqO_vmR4kM",
  authDomain: "celcir2026.firebaseapp.com",
  projectId: "celcir2026",
  storageBucket: "celcir2026.firebasestorage.app",
  messagingSenderId: "423632202288",
  appId: "1:423632202288:web:7235161718e4a55839dbf5"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Inicialização do Firestore com cache persistente
const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
});

const auth = getAuth(app);

export { db, auth };

/**
 * Salva o estado do aplicativo no Firestore.
 * Organizado por UID do usuário para garantir privacidade e facilitar regras de segurança.
 */
export const saveToCloud = async (userId: string, stateToSave: any) => {
  if (!db || !userId) return false;
  
  try {
    const batch = writeBatch(db);
    // Caminho: /users/{uid}/app_state/{document_key}
    const userDocRef = doc(db, 'users', userId);
    const stateCollection = collection(userDocRef, 'app_state');
    const timestamp = new Date().toISOString();
    
    for (const key of Object.keys(stateToSave)) {
      // Evita salvar dados nulos ou funções
      if (stateToSave[key] === undefined || typeof stateToSave[key] === 'function') continue;
      
      const docRef = doc(stateCollection, key);
      batch.set(docRef, { 
        data: JSON.parse(JSON.stringify(stateToSave[key])), 
        updatedAt: timestamp
      }, { merge: true });
    }
    
    await batch.commit();
    return true;
  } catch (e) {
    console.error("Cloud save error:", e);
    return false;
  }
};

/**
 * Subscreve às atualizações em tempo real do Firestore para o usuário logado.
 */
export const subscribeToCloud = (userId: string, onUpdate: (data: any) => void) => {
  if (!db || !userId) {
    onUpdate(null);
    return () => {};
  }
  
  try {
    const userDocRef = doc(db, 'users', userId);
    const stateCollection = collection(userDocRef, 'app_state');
    
    return onSnapshot(stateCollection, (snapshot) => {
      const combined: any = {};
      snapshot.forEach(docSnap => {
        const docData = docSnap.data();
        if (docData && docData.data !== undefined) {
          combined[docSnap.id] = docData.data;
        }
      });
      
      if (Object.keys(combined).length > 0) {
        onUpdate(combined);
      }
    }, (error) => {
      console.warn("Firestore subscription error:", error);
      onUpdate(null);
    });
  } catch (e) {
    console.error("Subscription setup failed:", e);
    onUpdate(null);
    return () => {};
  }
};
