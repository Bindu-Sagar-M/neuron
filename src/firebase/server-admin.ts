import { initializeApp, getApps, getApp, App } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { firebaseConfig } from './config';

interface ServerAdminSDKs {
    app: App;
    firestore: Firestore;
}

export function initializeServerAdmin(): ServerAdminSDKs {
  if (getApps().length > 0) {
    const app = getApp();
    return {
        app,
        firestore: getFirestore(app)
    }
  }

  const app = initializeApp({
    projectId: firebaseConfig.projectId
  });
  
  return {
    app,
    firestore: getFirestore(app)
  };
}
