import { useState, useEffect } from 'react'
import {
  collection, addDoc, deleteDoc, doc,
  query, orderBy, onSnapshot, serverTimestamp
} from 'firebase/firestore'
import { db } from '../lib/firebase'

const txCol = (uid) => collection(db, 'transactions', uid, 'items')

export function useTransactions(uid) {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!uid) return
    const q = query(txCol(uid), orderBy('date', 'desc'))
    const unsub = onSnapshot(q, (snap) => {
      setTransactions(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    })
    return unsub
  }, [uid])

  const addTransaction = (data) =>
    addDoc(txCol(uid), {
      ...data,
      createdAt: serverTimestamp(),
    })

  const deleteTransaction = (id) =>
    deleteDoc(doc(db, 'transactions', uid, 'items', id))

  return { transactions, loading, addTransaction, deleteTransaction }
}
