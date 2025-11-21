import { db } from '../firebase'
import { collection, doc, getDoc, setDoc } from 'firebase/firestore'
import { ColumnDefinition } from '../types/trading'

export const firebaseColumns = {
  async get(userId: string, tableType: 'diary' | 'backtesting'): Promise<ColumnDefinition[] | null> {
    const ref = doc(collection(db, 'users', userId, 'settings'), `columns_${tableType}`)
    const snap = await getDoc(ref)
    return snap.exists() ? (snap.data().columns as ColumnDefinition[]) : null
  },
  async save(userId: string, tableType: 'diary' | 'backtesting', columns: ColumnDefinition[]): Promise<void> {
    const ref = doc(collection(db, 'users', userId, 'settings'), `columns_${tableType}`)
    await setDoc(ref, { columns })
  }
}