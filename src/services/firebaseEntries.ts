import { db } from '../firebase'
import { doc, setDoc, updateDoc, deleteDoc, collection } from 'firebase/firestore'

export const firebaseEntries = {
  async saveEntry(userId: string, journalId: string, entryId: string, entry: any) {
    const ref = doc(collection(db, 'users', userId, 'journals', journalId, 'entries'), entryId)
    await setDoc(ref, entry)
  },
  async updateEntry(userId: string, journalId: string, entryId: string, updates: any) {
    const ref = doc(collection(db, 'users', userId, 'journals', journalId, 'entries'), entryId)
    await updateDoc(ref, updates)
  },
  async deleteEntry(userId: string, journalId: string, entryId: string) {
    const ref = doc(collection(db, 'users', userId, 'journals', journalId, 'entries'), entryId)
    await deleteDoc(ref)
  }
}