import { getApp, getApps, initializeApp } from 'firebase/app'
import { enableIndexedDbPersistence, getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyDzddzstV9iSRQeSnAFav_fYdctsp_oOvY',
  authDomain: 'to-do-fzr.firebaseapp.com',
  projectId: 'to-do-fzr',
  storageBucket: 'to-do-fzr.firebasestorage.app',
  messagingSenderId: '538201426871',
  appId: '1:538201426871:web:c05651de2f1638b046f632'
}

export const TASKS_COLLECTION = 'tasks'

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig)
const db = getFirestore(app)

enableIndexedDbPersistence(db).catch((err: { code?: string }) => {
  if (err.code === 'failed-precondition') {
    console.warn('Оффлайн-режим не включен: открыто несколько вкладок/окон.')
  } else if (err.code === 'unimplemented') {
    console.warn('Оффлайн-режим не поддерживается этим браузером/средой.')
  }
})

export { db }
