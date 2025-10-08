import { listenStaff, createStaffDoc, updateStaffDoc, deleteStaffDoc, getStaffDoc } from "./staff.firebase"
import { DEFAULT_STAFF_PASSWORD, ensureStaffPassword, getStaffFullName } from "./staff.domain"
import { getFirebaseBackend } from "../../helpers/firebase_helper"
import { deleteUser, signOut } from "firebase/auth"

export const subscribeStaff = (params) => listenStaff(params)

export const createStaff = async ({ academyId, data }) => {
  if (!data?.email) {
    throw new Error("Informe o e-mail do funcionário para habilitar o acesso.")
  }

  const backend = getFirebaseBackend()
  if (!backend) {
    throw new Error("Firebase backend não inicializado. Execute initFirebaseBackend(config).")
  }

  const { password: rawPassword, ...docData } = data || {}
  const password = ensureStaffPassword(rawPassword ?? DEFAULT_STAFF_PASSWORD)
  const displayName = getStaffFullName(docData)

  const { user, auth } = await backend.createAuthUser({
    email: docData.email,
    password,
    displayName,
  })

  try {
    const id = await createStaffDoc({
      academyId,
      data: {
        ...docData,
        authUid: user?.uid || null,
      },
      id: user?.uid || undefined,
    })

    await signOut(auth).catch(() => null)

    return {
      id,
      authUid: user?.uid || null,
    }
  } catch (error) {
    await deleteUser(user).catch(() => null)
    await signOut(auth).catch(() => null)
    throw error
  }
}

export const updateStaff = ({ id, data }) => {
  if (!id) throw new Error("É necessário informar o ID do funcionário.")
  const { password: _password, ...docData } = data || {}
  return updateStaffDoc({ id, data: docData })
}

export const updateStaffPassword = async ({ email, newPassword, currentPassword = DEFAULT_STAFF_PASSWORD }) => {
  if (!email) {
    throw new Error("Informe o e-mail do funcionário para alterar a senha.")
  }

  const backend = getFirebaseBackend()
  if (!backend) {
    throw new Error("Firebase backend não inicializado. Execute initFirebaseBackend(config).")
  }

  const password = ensureStaffPassword(newPassword)
  const current = typeof currentPassword === "string" && currentPassword.trim()
    ? currentPassword.trim()
    : DEFAULT_STAFF_PASSWORD

  await backend.updateAuthUserPassword({
    email,
    currentPassword: current,
    newPassword: password,
  })

  return true
}

export const deleteStaff = (id) => deleteStaffDoc(id)

export const getStaffById = async (id) => {
  if (!id) return null
  return getStaffDoc(id)
}

