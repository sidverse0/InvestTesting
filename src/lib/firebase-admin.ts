
import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

let app: App;

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
    ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
    : undefined;

if (getApps().length === 0 && serviceAccount) {
    app = initializeApp({
        credential: cert(serviceAccount),
    });
} else if (getApps().length > 0) {
    app = getApps()[0];
}

// Check if app is initialized before getting auth and db
const auth = app! ? getAuth(app) : ({} as any);
const db = app! ? getFirestore(app) : ({} as any);

export { auth, db };
