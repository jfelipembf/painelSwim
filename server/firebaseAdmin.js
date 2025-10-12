import admin from "firebase-admin"

/**
 * Inicializa o Firebase Admin SDK
 * IMPORTANTE: Este módulo deve ser usado APENAS em ambiente Node.js (backend/server)
 * NUNCA importe este arquivo em código que roda no browser (src/)
 */

if (!admin.apps.length) {
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY
    ? process.env.FIREBASE_ADMIN_PRIVATE_KEY.replace(/\\n/g, "\n")
    : undefined

  if (!privateKey || !process.env.FIREBASE_ADMIN_PROJECT_ID || !process.env.FIREBASE_ADMIN_CLIENT_EMAIL) {
    throw new Error(
      "Firebase Admin credentials not found. Please set FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, and FIREBASE_ADMIN_PRIVATE_KEY in your environment variables."
    )
  }

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
      privateKey: privateKey,
    }),
  })
}

export const firestoreAdmin = admin.firestore()
export const authAdmin = admin.auth()
export const storageAdmin = admin.storage()

export default admin
