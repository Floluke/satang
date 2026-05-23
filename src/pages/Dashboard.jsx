import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useTransactions } from '../hooks/useTransactions'
import AddTransaction from '../components/AddTransaction'
import TransactionList from '../components/TransactionList'
import MonthlyChart from '../components/MonthlyChart'
import CategoryChart from '../components/CategoryChart'
import BalanceChart from '../components/BalanceChart'
import ExportModal from '../components/ExportModal'
import { seedRange } from '../lib/seedData'

const TABS = ['ภาพรวม', 'รายการ']

export default function Dashboard() {
  const { user, logout } = useAuth()
  const { transactions, loading, addTransaction, deleteTransaction } = useTransactions(user?.uid)
  const [seeding, setSeeding] = useState(false)
  const [showAdd, setShowAdd] = useState(false)
  const [showExport, setShowExport] = useState(false)
  const [monthOffset, setMonthOffset] = useState(0)
  const [tab, setTab] = useState('ภาพรวม')

  const now = new Date()
  const targetDate = new Date(now.getFullYear(), now.getMonth() - monthOffset, 1)
  const currentMonthKey = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}`

  const monthlyTx = transactions.filter(t => t.date?.startsWith(currentMonthKey))
  const totalIncome = monthlyTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const totalExpense = monthlyTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const balance = totalIncome - totalExpense

  const formatAmount = (n) => n.toLocaleString('th-TH', { minimumFractionDigits: 2 })
  const monthLabel = targetDate.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' })

  const handleSeed = async () => {
    if (!confirm('เพิ่ม mock data ทั้งปี 2025 ใช่ไหม?')) return
    setSeeding(true)
    const count = await seedRange(user.uid)
    setSeeding(false)
    alert(`เพิ่มแล้ว ${count} รายการ ✅`)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">💰</span>
            <span className="font-bold text-gray-800 text-lg">Satang</span>
          </div>
          <div className="flex items-center gap-2">
            {import.meta.env.DEV && (
              <button onClick={handleSeed} disabled={seeding}
                className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-lg hover:bg-amber-200 transition disabled:opacity-50">
                {seeding ? 'กำลังเพิ่ม...' : '🌱 Seed'}
              </button>
            )}
            <button onClick={() => setShowExport(true)}
              className="text-xs bg-gray-100 text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-200 transition flex items-center gap-1">
              ⬇️ Export
            </button>
            <img src={user?.photoURL} alt="" className="w-8 h-8 rounded-full ml-1" />
            <button onClick={logout} className="text-sm text-gray-400 hover:text-gray-600 transition">ออก</button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-5 flex flex-col gap-4">
        {/* Month selector */}
        <div className="flex items-center justify-between">
          <button onClick={() => setMonthOffset(o => o + 1)} className="p-2 text-gray-400 hover:text-gray-700 transition text-xl leading-none">‹</button>
          <h2 className="font-semibold text-gray-700">{monthLabel}</h2>
          <button
            onClick={() => setMonthOffset(o => Math.max(0, o - 1))}
            className={`p-2 transition text-xl leading-none ${monthOffset === 0 ? 'text-gray-200' : 'text-gray-400 hover:text-gray-700'}`}
            disabled={monthOffset === 0}
          >›</button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
            <p className="text-xs text-gray-400 mb-1">รายรับ</p>
            <p className="text-emerald-600 font-bold text-sm">฿{formatAmount(totalIncome)}</p>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
            <p className="text-xs text-gray-400 mb-1">รายจ่าย</p>
            <p className="text-red-500 font-bold text-sm">฿{formatAmount(totalExpense)}</p>
          </div>
          <div className={`rounded-2xl p-4 shadow-sm text-center ${balance >= 0 ? 'bg-emerald-500' : 'bg-red-500'}`}>
            <p className="text-xs text-white/80 mb-1">คงเหลือ</p>
            <p className="text-white font-bold text-sm">฿{formatAmount(Math.abs(balance))}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${tab === t ? 'bg-white shadow text-gray-800' : 'text-gray-500'}`}>
              {t}
            </button>
          ))}
        </div>

        {tab === 'ภาพรวม' && (
          <>
            <MonthlyChart transactions={transactions} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <CategoryChart transactions={monthlyTx} />
              <BalanceChart transactions={monthlyTx} monthKey={currentMonthKey} />
            </div>
          </>
        )}

        {tab === 'รายการ' && (
          loading ? (
            <div className="text-center py-12 text-gray-400">กำลังโหลด...</div>
          ) : (
            <TransactionList transactions={monthlyTx} onDelete={deleteTransaction} />
          )
        )}
      </main>

      {/* FAB */}
      <button
        onClick={() => setShowAdd(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full shadow-lg text-3xl flex items-center justify-center transition-all hover:scale-110 active:scale-95"
      >
        +
      </button>

      {showAdd && <AddTransaction onAdd={addTransaction} onClose={() => setShowAdd(false)} />}
      {showExport && <ExportModal transactions={transactions} onClose={() => setShowExport(false)} />}
    </div>
  )
}
