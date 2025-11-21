import { db } from '../firebase'
import { doc, setDoc, updateDoc, deleteDoc, collection, getDocs, query, orderBy } from 'firebase/firestore'

export const firebaseJournals = {
  async list(userId: string) {
    const ref = collection(db, 'users', userId, 'journals')
    const snap = await getDocs(ref)
    return snap.docs.map(d => ({ id: d.id, ...(d.data() as any) }))
  },
  async getEntries(userId: string, journalId: string) {
    const ref = collection(db, 'users', userId, 'journals', journalId, 'entries')
    const q = query(ref, orderBy('fecha', 'asc'))
    const snap = await getDocs(q)
    return snap.docs.map(d => ({ id: d.id, ...(d.data() as any) }))
  },
  async save(userId: string, journalId: string, data: any) {
    const ref = doc(collection(db, 'users', userId, 'journals'), journalId)
    await setDoc(ref, data)
  },
  async update(userId: string, journalId: string, updates: any) {
    const ref = doc(collection(db, 'users', userId, 'journals'), journalId)
    await updateDoc(ref, updates)
  },
  async remove(userId: string, journalId: string) {
    const ref = doc(collection(db, 'users', userId, 'journals'), journalId)
    await deleteDoc(ref)
  }
}