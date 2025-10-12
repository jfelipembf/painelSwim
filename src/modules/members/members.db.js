import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  limit,
  startAfter,
} from "firebase/firestore"
import { getDownloadURL, ref, uploadBytes } from "firebase/storage"

import { getFirebaseBackend } from "../../helpers/firebase_helper"
import { MEMBER_COLLECTION } from "./members.types"
import { compressImage, isValidImageFile } from "../../utils/imageCompression"

const getBackend = () => {
  const backend = getFirebaseBackend()
  if (!backend || !backend.firestore) {
    throw new Error("Firebase não foi inicializado")
  }
  return backend
}

const getMembersCollection = () => {
  const { firestore } = getBackend()
  return collection(firestore, MEMBER_COLLECTION)
}

export const fetchMembers = async (pageSize = 50, lastVisible = null) => {
  const membersCol = getMembersCollection()
  
  let membersQuery = query(
    membersCol,
    orderBy("createdAt", "desc"),
    limit(pageSize + 1) // +1 para verificar se tem mais
  )

  if (lastVisible) {
    membersQuery = query(
      membersCol,
      orderBy("createdAt", "desc"),
      startAfter(lastVisible),
      limit(pageSize + 1)
    )
  }

  const snapshot = await getDocs(membersQuery)

  if (snapshot.empty) {
    return {
      items: [],
      lastVisible: null,
      hasMore: false
    }
  }

  const docs = snapshot.docs
  const hasMore = docs.length > pageSize
  const items = hasMore ? docs.slice(0, pageSize) : docs

  return {
    items: items.map(docSnap => {
      const docData = docSnap.data()
      return {
        ...docData,
        id: docSnap.id,
      }
    }),
    lastVisible: items[items.length - 1],
    hasMore
  }
}

export const fetchMemberProfile = async memberId => {
  if (!memberId) {
    throw new Error("ID do membro é obrigatório")
  }

  const membersCol = getMembersCollection()
  const memberRef = doc(membersCol, memberId)
  const snapshot = await getDoc(memberRef)
  
  if (!snapshot.exists()) {
    return null
  }

  const docData = snapshot.data()
  return {
    ...docData,
    id: snapshot.id,
  }
}

export const createMemberRecord = async payload => {
  const membersCol = getMembersCollection()
  
  // Remove o campo 'id' do payload se existir (Firebase gera automaticamente)
  const { id, ...dataToSave } = payload
  
  const docRef = await addDoc(membersCol, {
    ...dataToSave,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return docRef.id
}

export const updateMemberRecord = async (memberId, payload) => {
  if (!memberId) {
    throw new Error("ID do membro é obrigatório")
  }

  const membersCol = getMembersCollection()
  const memberRef = doc(membersCol, memberId)

  // Remove o campo 'id' do payload se existir (Firebase não deve salvar isso)
  const { id, ...dataToSave } = payload

  await setDoc(
    memberRef,
    {
      ...dataToSave,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

export const uploadMemberPhoto = async (memberId, file) => {
  if (!memberId) {
    throw new Error("ID do membro é obrigatório")
  }
  if (!file) {
    throw new Error("Arquivo é obrigatório")
  }

  // Validar se é uma imagem
  if (!isValidImageFile(file)) {
    throw new Error("Arquivo deve ser uma imagem (JPEG, PNG ou WebP)")
  }

  const backend = getBackend()
  if (!backend.storage) {
    throw new Error("Firebase Storage não foi inicializado")
  }

  // Comprimir imagem antes do upload
  const compressedFile = await compressImage(file, {
    maxSizeMB: 1,
    maxWidthOrHeight: 800,
    quality: 0.8
  })

  const timestamp = Date.now()
  const fileName = `${memberId}_${timestamp}.${file.name.split(".").pop()}`
  const storageRef = ref(backend.storage, `members/${fileName}`)

  await uploadBytes(storageRef, compressedFile)
  const downloadURL = await getDownloadURL(storageRef)

  // Atualiza o documento do membro com a URL da foto
  await updateMemberRecord(memberId, { photoUrl: downloadURL })

  return downloadURL
}
