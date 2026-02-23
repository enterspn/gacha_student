/**
 * Firebase config for Node seed scripts (reads from .env).
 * Ensures project is gacha-school so seed runs against the correct project.
 */
import 'dotenv/config'

const projectId = process.env.VITE_FIREBASE_PROJECT_ID
const apiKey = process.env.VITE_FIREBASE_API_KEY

if (!projectId || !apiKey) {
  console.error('Missing .env: VITE_FIREBASE_PROJECT_ID and VITE_FIREBASE_API_KEY are required.')
  console.error('Copy .env.example to .env and fill in values from Firebase Console → Project settings.')
  process.exit(1)
}

if (projectId !== 'gacha-school') {
  console.warn(`Warning: VITE_FIREBASE_PROJECT_ID is "${projectId}". Expected "gacha-school" for this project.`)
  console.warn('If you see PERMISSION_DENIED, ensure .env points to the gacha-school project.')
}

export const firebaseConfig = {
  apiKey: apiKey,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN || `${projectId}.firebaseapp.com`,
  projectId,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET || `${projectId}.appspot.com`,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.VITE_FIREBASE_APP_ID || '',
}
