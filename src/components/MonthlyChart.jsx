import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const THAI_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']

export default function MonthlyChart({ transactions }) {
  const data = Array.from({ length: 6 }, (_, i) => {
    const d = new Date()
    d.setMonth(d.getMonth() - (5 - i))
    const year = d.getFullYear()
    const month = d.getMonth()
    const key = `${year}-${String(month + 1).padStart(2, '0')}`
    const filtered = transactions.filter(t => t.date?.startsWith(key))
    return {
      name: THAI_MONTHS[month],
      รายรับ: filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0),
      รายจ่าย: filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    }
  })

  return (
    <div className="bg-white rounded-2xl shadow-sm p-4">
      <h3 className="text-sm font-semibold text-gray-600 mb-4">6 เดือนล่าสุด</h3>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} barCategoryGap="30%">
          <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={50}
            tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
          <Tooltip formatter={(v) => `฿${v.toLocaleString('th-TH')}`} />
          <Legend iconType="circle" iconSize={8} />
          <Bar dataKey="รายรับ" fill="#10b981" radius={[4, 4, 0, 0]} />
          <Bar dataKey="รายจ่าย" fill="#f87171" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
