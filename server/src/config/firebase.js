import { getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

// projectId alone is enough to verify ID tokens (public Google certs) — no service account needed.
const app = getApps()[0] || initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID })

export const adminAuth = getAuth(app)
