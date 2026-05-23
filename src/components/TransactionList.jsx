export default function TransactionList({ transactions, onDelete }) {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <div className="text-4xl mb-2">📭</div>
        <p>ยังไม่มีรายการ</p>
      </div>
    )
  }

  const grouped = transactions.reduce((acc, t) => {
    const key = t.date
    if (!acc[key]) acc[key] = []
    acc[key].push(t)
    return acc
  }, {})

  const formatDate = (dateStr) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
  }

  const formatAmount = (n) => n.toLocaleString('th-TH', { minimumFractionDigits: 2 })

  return (
    <div className="flex flex-col gap-4">
      {Object.entries(grouped)
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([date, items]) => (
          <div key={date}>
            <p className="text-xs text-gray-400 font-semibold uppercase mb-2 px-1">{formatDate(date)}</p>
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              {items.map((t, i) => (
                <div
                  key={t.id}
                  className={`flex items-center justify-between px-4 py-3 group ${
                    i !== items.length - 1 ? 'border-b border-gray-50' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{t.category.split(' ')[0]}</span>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{t.category.split(' ').slice(1).join(' ')}</p>
                      {t.note && <p className="text-xs text-gray-400">{t.note}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`font-semibold ${t.type === 'income' ? 'text-emerald-600' : 'text-red-500'}`}>
                      {t.type === 'income' ? '+' : '-'}฿{formatAmount(t.amount)}
                    </span>
                    <button
                      onClick={() => onDelete(t.id)}
                      className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition text-lg"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
    </div>
  )
}
