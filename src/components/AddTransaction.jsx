import { useState } from 'react'

const CATEGORIES = {
  expense: ['🍜 อาหาร', '🚗 เดินทาง', '🏠 ที่พัก', '🛍️ ช้อปปิ้ง', '💊 สุขภาพ', '📚 การศึกษา', '🎮 บันเทิง', '📦 อื่นๆ'],
  income: ['💼 เงินเดือน', '💰 โบนัส', '📈 ลงทุน', '🎁 ของขวัญ', '📦 อื่นๆ'],
}

export default function AddTransaction({ onAdd, onClose }) {
  const [type, setType] = useState('expense')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(CATEGORIES.expense[0])
  const [note, setNote] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [loading, setLoading] = useState(false)

  const handleTypeChange = (t) => {
    setType(t)
    setCategory(CATEGORIES[t][0])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!amount || isNaN(amount) || Number(amount) <= 0) return
    setLoading(true)
    await onAdd({ type, amount: Number(amount), category, note, date })
    setLoading(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-end sm:items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md p-6" onClick={e => e.stopPropagation()}>
        <h2 className="text-lg font-bold text-gray-800 mb-4">เพิ่มรายการ</h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Type toggle */}
          <div className="flex rounded-xl bg-gray-100 p-1">
            {['expense', 'income'].map(t => (
              <button
                key={t}
                type="button"
                onClick={() => handleTypeChange(t)}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                  type === t
                    ? t === 'expense' ? 'bg-red-500 text-white shadow' : 'bg-emerald-500 text-white shadow'
                    : 'text-gray-500'
                }`}
              >
                {t === 'expense' ? '💸 รายจ่าย' : '💵 รายรับ'}
              </button>
            ))}
          </div>

          {/* Amount */}
          <div>
            <label className="text-sm text-gray-500 mb-1 block">จำนวนเงิน (บาท)</label>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="0"
              min="0"
              step="0.01"
              required
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>

          {/* Category */}
          <div>
            <label className="text-sm text-gray-500 mb-1 block">หมวดหมู่</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              {CATEGORIES[type].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="text-sm text-gray-500 mb-1 block">วันที่</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>

          {/* Note */}
          <div>
            <label className="text-sm text-gray-500 mb-1 block">หมายเหตุ (optional)</label>
            <input
              type="text"
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="เพิ่มโน้ต..."
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>

          <div className="flex gap-3 mt-2">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-200 rounded-xl py-3 text-gray-600 font-semibold hover:bg-gray-50 transition">
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-emerald-500 text-white rounded-xl py-3 font-semibold hover:bg-emerald-600 transition disabled:opacity-50"
            >
              {loading ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
