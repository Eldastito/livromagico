import { initializeApp, getApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

// Initialize Firebase Admin if not already initialized
const apps = getApps();
let app;
let databaseId = undefined;
let projectId = undefined;

try {
    const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
        const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
        projectId = config.projectId;
        databaseId = config.firestoreDatabaseId;
    }
} catch (e) {
    console.warn('Could not load firebase-applet-config.json', e);
}

if (apps.length === 0) {
    app = initializeApp(projectId ? { projectId } : undefined);
} else {
    app = getApp();
}

const db = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
const auth = getAuth(app);

export { db, auth, app };
export default db;
