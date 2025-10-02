// src/services/firebaseBackend.js  (ou o caminho equivalente)

// Firebase v9+ (modular)
import { initializeApp, getApps, getApp } from "firebase/app"
import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
  updateEmail,
  updatePassword,
  getAdditionalUserInfo,
} from "firebase/auth"
import {
  getFirestore,
  doc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore"

class FirebaseAuthBackend {
  constructor(firebaseConfig) {
    if (firebaseConfig) {
      // Garante single-app
      this.app = getApps().length ? getApp() : initializeApp(firebaseConfig)

      // Módulos
      this.auth = getAuth(this.app)
      this.db = getFirestore(this.app)

      // Persistência simples em localStorage
      onAuthStateChanged(this.auth, (user) => {
        if (user) {
          localStorage.setItem("authUser", JSON.stringify(user))
        } else {
          localStorage.removeItem("authUser")
        }
      })
    }
  }

  /** Cria usuário por email/senha */
  registerUser = (email, password) =>
    createUserWithEmailAndPassword(this.auth, email, password)
      .then((cred) => cred.user)
      .catch((err) => Promise.reject(this._handleError(err)))

  /**
   * Atualiza o perfil do usuário autenticado
   * (mantido o nome editProfileAPI para compatibilidade)
   */
  editProfileAPI = (email, password) =>
    new Promise(async (resolve, reject) => {
      try {
        const user = this.auth.currentUser
        if (!user) return reject("Nenhum usuário autenticado.")

        const tasks = []
        if (email && email !== user.email) tasks.push(updateEmail(user, email))
        if (password) tasks.push(updatePassword(user, password))

        await Promise.all(tasks)
        resolve(this.auth.currentUser)
      } catch (err) {
        reject(this._handleError(err))
      }
    })

  /** Login email/senha */
  loginUser = (email, password) =>
    signInWithEmailAndPassword(this.auth, email, password)
      .then((cred) => cred.user)
      .catch((err) => Promise.reject(this._handleError(err)))

  /** Esqueci minha senha */
  forgetPassword = (email) =>
    new Promise((resolve, reject) => {
      const url = `${window?.location?.protocol}//${window?.location?.host}/login`
      sendPasswordResetEmail(this.auth, email, { url })
        .then(() => resolve(true))
        .catch((err) => reject(this._handleError(err)))
    })

  /** Logout */
  logout = () =>
    signOut(this.auth)
      .then(() => true)
      .catch((err) => Promise.reject(this._handleError(err)))

  /** Login social (Google/Facebook) */
  socialLoginUser = async (type) => {
    let provider
    if (type === "google") provider = new GoogleAuthProvider()
    else if (type === "facebook") provider = new FacebookAuthProvider()
    else throw new Error("Provedor não suportado.")

    try {
      const result = await signInWithPopup(this.auth, provider)
      return result.user // você ainda pode acessar result.additionalUserInfo se precisar
    } catch (error) {
      throw this._handleError(error)
    }
  }

  /** Cria/atualiza doc do usuário no Firestore (merge) */
  addNewUserToFirestore = async (userCredential) => {
    const uid = this.auth.currentUser?.uid
    if (!uid) throw new Error("Nenhum usuário autenticado.")

    const addInfo = getAdditionalUserInfo(userCredential)
    const profile = (addInfo && addInfo.profile) || {}

    const details = {
      firstName: profile.given_name ?? profile.first_name ?? "",
      lastName: profile.family_name ?? profile.last_name ?? "",
      fullName: profile.name ?? "",
      email: profile.email ?? this.auth.currentUser.email ?? "",
      picture: profile.picture ?? "",
      createdDtm: serverTimestamp(),
      lastLoginTime: serverTimestamp(),
    }

    await setDoc(doc(this.db, "users", uid), details, { merge: true })
    return { user: this.auth.currentUser, details }
  }

  /** Mantido para compatibilidade (typo incluído) */
  setLoggeedInUser = (user) => {
    localStorage.setItem("authUser", JSON.stringify(user))
  }

  /** Alias correto, caso você queira usar */
  setLoggedInUser = (user) => {
    localStorage.setItem("authUser", JSON.stringify(user))
  }

  /** Usuário autenticado da storage */
  getAuthenticatedUser = () => {
    const raw = localStorage.getItem("authUser")
    return raw ? JSON.parse(raw) : null
  }

  _handleError(error) {
    return error?.message || String(error)
  }
}

let _fireBaseBackend = null

/** Inicializa (singleton) */
export const initFirebaseBackend = (config) => {
  if (!_fireBaseBackend) {
    _fireBaseBackend = new FirebaseAuthBackend(config)
  }
  return _fireBaseBackend
}

/** Getter do backend */
export const getFirebaseBackend = () => _fireBaseBackend
