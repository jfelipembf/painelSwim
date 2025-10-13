import { initializeApp, getApp, getApps } from "firebase/app"
import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
  updateProfile,
} from "firebase/auth"
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore"
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage"

class FirebaseAuthBackend {
  constructor(firebaseConfig) {
    if (firebaseConfig) {
      const app = getApps().length ? getApp() : initializeApp(firebaseConfig)

      this.app = app // Armazenar a instância do app
      this.auth = getAuth(app)
      this.firestore = getFirestore(app)
      this.storage = getStorage(app)

      onAuthStateChanged(this.auth, async user => {
        if (user) {
          // Buscar dados do funcionário no Firestore para pegar o role e permissões
          try {
            const employeeRef = doc(this.firestore, "employees", user.uid)
            const employeeSnap = await getDoc(employeeRef)
            
            let userData = {
              uid: user.uid,
              email: user.email,
              displayName: user.displayName,
              photoURL: user.photoURL,
              role: null,
              isSuperAdmin: false
            }
            
            // Se encontrou o funcionário, adicionar o role e permissões
            if (employeeSnap.exists()) {
              const employeeData = employeeSnap.data()
              
              // ✅ Buscar role completo se roleId existir
              let roleData = employeeData.role || null
              
              // Se role for apenas um ID (string), buscar o objeto completo
              if (employeeData.roleId && typeof employeeData.roleId === 'string') {
                try {
                  const roleRef = doc(this.firestore, "roles", employeeData.roleId)
                  const roleSnap = await getDoc(roleRef)
                  if (roleSnap.exists()) {
                    roleData = {
                      id: roleSnap.id,
                      ...roleSnap.data()
                    }
                  }
                } catch (roleError) {
                  console.error("⚠️ Erro ao buscar role:", roleError)
                }
              }
              // Se role já for um objeto, usar diretamente
              else if (employeeData.role && typeof employeeData.role === 'object') {
                roleData = employeeData.role
              }
              
              userData = {
                ...userData,
                ...employeeData, // Inclui todos os dados do employee
                role: roleData,
                isSuperAdmin: employeeData.isSuperAdmin || roleData?.isSuperAdmin || false
              }
            }
            
            localStorage.setItem("authUser", JSON.stringify(userData))
          } catch (error) {
            console.error("Erro ao buscar dados do funcionário:", error)
            // Salvar sem role em caso de erro
            localStorage.setItem("authUser", JSON.stringify({
              uid: user.uid,
              email: user.email,
              displayName: user.displayName,
              photoURL: user.photoURL,
              role: null,
              isSuperAdmin: false
            }))
          }
        } else {
          localStorage.removeItem("authUser")
        }
      })
    }
  }

  /**
   * Registers the user with given details
   */
  registerUser = async (email, password, profileData = {}) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        this.auth,
        email,
        password
      )
      const { user } = userCredential

      if (profileData?.displayName) {
        await updateProfile(user, { displayName: profileData.displayName })
      }

      const extra = profileData.extra || {}

      // Buscar a role padrão para novos usuários
      const defaultRoleRef = doc(this.firestore, "roles", "default-user")
      const defaultRoleSnap = await getDoc(defaultRoleRef)
      
      let roleData = null
      if (defaultRoleSnap.exists()) {
        const roleDoc = defaultRoleSnap.data()
        roleData = {
          id: defaultRoleSnap.id,
          name: roleDoc.name || "Usuário Padrão",
          permissions: roleDoc.permissions || [],
          isSuperAdmin: roleDoc.isSuperAdmin || false
        }
      }

      const employeeRef = doc(this.firestore, "employees", user.uid)
      const employeeData = {
        name: extra.firstName || profileData.displayName || "",
        lastName: extra.lastName || "",
        document: extra.document || "",
        documentId: extra.documentId || "",
        cellphone: extra.cellphone || "",
        email: user.email,
        gender: extra.gender || "",
        birthday: extra.birthday || "",
        country: extra.country || "",
        address: extra.address || "",
        state: extra.state || "",
        city: extra.city || "",
        passport: extra.passport || null,
        zipCode: extra.zipCode || "",
        complement: extra.complement || "",
        neighborhood: extra.neighborhood || "",
        number: extra.number || "",
        photoUrl: extra.photoUrl || "",
        active: typeof extra.active === "boolean" ? extra.active : true,
        roleId: roleData ? "default-user" : "",
        role: roleData,
        isSuperAdmin: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }

      await setDoc(employeeRef, employeeData, { merge: true })

      console.log('✅ Usuário registrado com role padrão:', {
        uid: user.uid,
        email: user.email,
        roleId: employeeData.roleId,
        roleName: roleData?.name
      })

      return user
    } catch (error) {
      throw this._handleError(error)
    }
  }

  /**
   * Registers the user with given details
   */
  editProfileAPI = (email, password) => {
    return createUserWithEmailAndPassword(this.auth, email, password)
      .then(userCredential => userCredential.user)
      .catch(error => {
        throw this._handleError(error)
      })
  }

  /**
   * Login user with given details
   */
  loginUser = (email, password) => {
    return signInWithEmailAndPassword(this.auth, email, password)
      .then(userCredential => userCredential.user)
      .catch(error => {
        throw this._handleError(error)
      })
  }

  /**
   * forget Password user with given details
   */
  forgetPassword = email => {
    return sendPasswordResetEmail(this.auth, email, {
      url: `${window.location.protocol}//${window.location.host}/login`,
    })
      .then(() => true)
      .catch(error => {
        throw this._handleError(error)
      })
  }

  /**
   * Logout the user
   */
  logout = () => {
    return signOut(this.auth)
      .then(() => true)
      .catch(error => {
        throw this._handleError(error)
      })
  }

  /**
  * Social Login user with given details
  */

  socialLoginUser = async type => {
    let provider
    if (type === "google") {
      provider = new GoogleAuthProvider()
    } else if (type === "facebook") {
      provider = new FacebookAuthProvider()
    }

    if (!provider) {
      throw this._handleError(new Error("Unsupported social login provider"))
    }

    try {
      const result = await signInWithPopup(this.auth, provider)
      return result.user
    } catch (error) {
      throw this._handleError(error)
    }
  }

  addNewUserToFirestore = (user) => {
    const currentUser = this.auth.currentUser
    if (!currentUser) {
      throw new Error("Firebase user not available")
    }

    const collectionRef = doc(this.firestore, "employees", currentUser.uid)

    const profile = user?.additionalUserInfo?.profile || {}
    const details = {
      name: profile.given_name || profile.first_name || user?.user?.displayName || "",
      lastName: profile.family_name || profile.last_name || "",
      fullName: profile.name || user?.user?.displayName || "",
      email: profile.email || user?.user?.email || currentUser.email,
      cellphone: profile.phone_number || "",
      gender: profile.gender || "",
      birthday: profile.birthday || "",
      country: profile.locale || "",
      address: profile.address || "",
      state: profile.region || "",
      city: profile.city || "",
      passport: profile.passport || null,
      zipCode: profile.zip || "",
      complement: profile.complement || "",
      neighborhood: profile.neighborhood || "",
      number: profile.number || "",
      active: true,
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      picture: profile.picture || user?.user?.photoURL || "",
      photoUrl: profile.picture || user?.user?.photoURL || "",
    }

    return setDoc(collectionRef, details, { merge: true }).then(() => ({
      user,
      details,
    }))
  }

  setLoggeedInUser = user => {
    localStorage.setItem("authUser", JSON.stringify(user));
  };

  /**
   * Returns the authenticated user
   */
  getAuthenticatedUser = () => {
    if (!localStorage.getItem("authUser")) return null;
    return JSON.parse(localStorage.getItem("authUser"));
  };

  /**
   * Força atualização do usuário logado (busca dados atualizados do Firestore)
   */
  refreshAuthenticatedUser = async () => {
    try {
      const currentUser = this.auth.currentUser;
      if (!currentUser) return null;

      const employeeRef = doc(this.firestore, "employees", currentUser.uid);
      const employeeSnap = await getDoc(employeeRef);

      if (!employeeSnap.exists()) return null;

      const employeeData = employeeSnap.data();
      
      // Buscar role completo se roleId existir
      let roleData = employeeData.role || null;
      
      if (employeeData.roleId && typeof employeeData.roleId === 'string') {
        const roleRef = doc(this.firestore, "roles", employeeData.roleId);
        const roleSnap = await getDoc(roleRef);
        if (roleSnap.exists()) {
          roleData = {
            id: roleSnap.id,
            ...roleSnap.data()
          };
        }
      } else if (employeeData.role && typeof employeeData.role === 'object') {
        roleData = employeeData.role;
      }

      const userData = {
        uid: currentUser.uid,
        email: currentUser.email,
        displayName: currentUser.displayName,
        photoURL: currentUser.photoURL,
        ...employeeData,
        role: roleData,
        isSuperAdmin: employeeData.isSuperAdmin || roleData?.isSuperAdmin || false
      };

      localStorage.setItem("authUser", JSON.stringify(userData));
      return userData;
    } catch (error) {
      console.error("❌ Erro ao atualizar usuário:", error);
      return null;
    }
  };

  /**
   * Handle the error
   * @param {*} error
   */
  _handleError(error) {
    // var errorCode = error.code;
    const errorMessage = error?.message || "Firebase error";
    return errorMessage;
  }

  uploadEmployeePhoto = async (employeeId, file) => {
    if (!this.storage) {
      throw new Error("Firebase storage not initialized")
    }

    // Importar dinamicamente a função de compressão
    const { compressImage, isValidImageFile } = await import("../utils/imageCompression")
    
    // Validar se é uma imagem
    if (!isValidImageFile(file)) {
      throw new Error("Arquivo deve ser uma imagem (JPEG, PNG ou WebP)")
    }

    // Comprimir imagem antes do upload
    const compressedFile = await compressImage(file, {
      maxSizeMB: 1,
      maxWidthOrHeight: 800,
      quality: 0.8
    })

    const storageRef = ref(this.storage, `employees/${employeeId}/${file.name}`)
    await uploadBytes(storageRef, compressedFile)
    const downloadUrl = await getDownloadURL(storageRef)

    await setDoc(
      doc(this.firestore, "employees", employeeId),
      {
        photoUrl: downloadUrl,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    )

    return downloadUrl
  }

  updateEmployeePhotoUrl = async (employeeId, photoUrl) => {
    await updateDoc(doc(this.firestore, "employees", employeeId), {
      photoUrl,
      updatedAt: serverTimestamp(),
    })
    return photoUrl
  }
}

let _fireBaseBackend = null;

/**
 * Initilize the backend
 * @param {*} config
 */
const initFirebaseBackend = config => {
  if (!_fireBaseBackend) {
    _fireBaseBackend = new FirebaseAuthBackend(config);
  }
  return _fireBaseBackend;
};

/**
 * Returns the firebase backend
 */
const getFirebaseBackend = () => {
  return _fireBaseBackend;
};

export { initFirebaseBackend, getFirebaseBackend };
