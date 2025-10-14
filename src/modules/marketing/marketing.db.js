// ========================================
// MARKETING DATABASE OPERATIONS
// ========================================

import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp
} from 'firebase/firestore'

import { getFirebaseBackend } from '../../helpers/firebase_helper'
import { MARKETING_COLLECTION } from './marketing.types'

const getBackend = () => {
  const backend = getFirebaseBackend()
  if (!backend || !backend.firestore) {
    throw new Error('Firebase não foi inicializado')
  }
  return backend
}

const getMarketingCollection = () => {
  const { firestore } = getBackend()
  return collection(firestore, MARKETING_COLLECTION)
}

// ========================================
// READ OPERATIONS
// ========================================

export const fetchAllCampaigns = async () => {
  try {
    const campaignsCol = getMarketingCollection()
    const q = query(campaignsCol, orderBy('createdAt', 'desc'))
    const snapshot = await getDocs(q)
    
    return snapshot.docs.map(docSnap => ({
      id: docSnap.id,
      ...docSnap.data()
    }))
  } catch (error) {
    console.error('Erro ao buscar campanhas:', error)
    throw error
  }
}

export const fetchCampaignById = async (id) => {
  try {
    const { firestore } = getBackend()
    const docRef = doc(firestore, MARKETING_COLLECTION, id)
    const docSnap = await getDoc(docRef)
    
    if (!docSnap.exists()) {
      throw new Error('Campanha não encontrada')
    }
    
    return {
      id: docSnap.id,
      ...docSnap.data()
    }
  } catch (error) {
    console.error('Erro ao buscar campanha:', error)
    throw error
  }
}

export const fetchActiveCampaigns = async () => {
  try {
    const campaignsCol = getMarketingCollection()
    const q = query(
      campaignsCol,
      where('status', '==', 'active'),
      orderBy('startDate', 'desc')
    )
    const snapshot = await getDocs(q)
    
    return snapshot.docs.map(docSnap => ({
      id: docSnap.id,
      ...docSnap.data()
    }))
  } catch (error) {
    console.error('Erro ao buscar campanhas ativas:', error)
    throw error
  }
}

// ========================================
// CREATE OPERATION
// ========================================

export const createCampaign = async (campaignData) => {
  try {
    const campaignsCol = getMarketingCollection()
    
    const newCampaign = {
      ...campaignData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }
    
    const docRef = await addDoc(campaignsCol, newCampaign)
    
    return {
      id: docRef.id,
      ...newCampaign
    }
  } catch (error) {
    console.error('Erro ao criar campanha:', error)
    throw error
  }
}

// ========================================
// UPDATE OPERATION
// ========================================

export const updateCampaign = async (id, campaignData) => {
  try {
    const { firestore } = getBackend()
    const docRef = doc(firestore, MARKETING_COLLECTION, id)
    
    const updatedData = {
      ...campaignData,
      updatedAt: serverTimestamp()
    }
    
    await updateDoc(docRef, updatedData)
    
    return {
      id,
      ...updatedData
    }
  } catch (error) {
    console.error('Erro ao atualizar campanha:', error)
    throw error
  }
}

// ========================================
// DELETE OPERATION
// ========================================

export const deleteCampaign = async (id) => {
  try {
    const { firestore } = getBackend()
    const docRef = doc(firestore, MARKETING_COLLECTION, id)
    
    await deleteDoc(docRef)
    
    return { id }
  } catch (error) {
    console.error('Erro ao deletar campanha:', error)
    throw error
  }
}

