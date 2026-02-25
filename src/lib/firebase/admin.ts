/**
 * Firebase Admin — COP Webit
 * Singleton côté serveur, credentials via variables d’environnement.
 * TypeScript strict, exports nommés.
 */

import {
  initializeApp,
  getApps,
  getApp,
  cert,
  type App,
} from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getStorage, type Storage } from 'firebase-admin/storage';

const env = process.env;

function getAdminOptions(): { credential: ReturnType<typeof cert>; projectId?: string } {
  const projectId = env.FIREBASE_PROJECT_ID;
  const clientEmail = env.FIREBASE_CLIENT_EMAIL;
  const privateKeyRaw = env.FIREBASE_PRIVATE_KEY;

  if (!projectId || !clientEmail || !privateKeyRaw) {
    throw new Error(
      'Variables FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL et FIREBASE_PRIVATE_KEY requises.'
    );
  }

  const privateKey = privateKeyRaw.replace(/\\n/g, '\n');

  return {
    credential: cert({ projectId, clientEmail, privateKey }),
    projectId,
  };
}

function getOrCreateAdminApp(): App {
  if (getApps().length > 0) {
    return getApp() as App;
  }
  return initializeApp(getAdminOptions()) as App;
}

const adminApp = getOrCreateAdminApp();

export const adminAuth: Auth = getAuth(adminApp);
export const adminDb: Firestore = getFirestore(adminApp);
export const adminStorage: Storage = getStorage(adminApp);

export { adminApp };
