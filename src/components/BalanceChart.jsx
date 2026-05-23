import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'

export default function BalanceChart({ transactions, monthKey }) {
  const [year, month] = monthKey.split('-').map(Number)
  const daysInMonth = new Date(year, month, 0).getDate()

  // Build cumulative balance day by day
  const dailyMap = {}
  transactions.forEach(t => {
    const day = parseInt(t.date.split('-')[2])
    if (!dailyMap[day]) dailyMap[day] = 0
    dailyMap[day] += t.type === 'income' ? t.amount : -t.amount
  })

  let cumulative = 0
  const data = Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1
    cumulative += dailyMap[day] || 0
    return { day: `${day}`, balance: cumulative }
  })

  const formatY = (v) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v

  return (
    <div className="bg-white rounded-2xl shadow-sm p-4">
      <h3 className="text-sm font-semibold text-gray-600 mb-2">Balance รายวัน</h3>
      <ResponsiveContainer width="100%" height={160}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false}
            interval={Math.floor(daysInMonth / 6)} />
          <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={45} tickFormatter={formatY} />
          <Tooltip
            formatter={(v) => [`฿${v.toLocaleString('th-TH', { minimumFractionDigits: 2 })}`, 'Balance']}
            labelFormatter={(l) => `วันที่ ${l}`}
          />
          <ReferenceLine y={0} stroke="#e5e7eb" strokeDasharray="3 3" />
          <Area
            type="monotone"
            dataKey="balance"
            stroke="#10b981"
            strokeWidth={2}
            fill="url(#balGrad)"
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
