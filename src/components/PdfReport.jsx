import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
  AreaChart, Area, ReferenceLine,
} from 'recharts'

const THAI_MONTHS_SHORT = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.']
const PIE_COLORS = ['#10b981','#f87171','#60a5fa','#fbbf24','#a78bfa','#fb923c','#34d399','#f472b6']
const stripEmoji = (str) => (str || '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE00}-\u{FEFF}]/gu, '').trim()
const fmt = (n) => n.toLocaleString('th-TH', { minimumFractionDigits: 2 })

export default function PdfReport({ transactions, from, to }) {
  // Monthly summary
  const monthlyMap = {}
  transactions.forEach(t => {
    const key = t.date?.slice(0, 7)
    if (!key) return
    if (!monthlyMap[key]) monthlyMap[key] = { income: 0, expense: 0 }
    if (t.type === 'income') monthlyMap[key].income += t.amount
    else monthlyMap[key].expense += t.amount
  })
  const monthlyData = Object.entries(monthlyMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, v]) => {
      const [y, m] = key.split('-')
      return { name: `${THAI_MONTHS_SHORT[+m - 1]} ${y}`, รายรับ: v.income, รายจ่าย: v.expense }
    })

  // Category pie
  const catMap = {}
  transactions.filter(t => t.type === 'expense').forEach(t => {
    const cat = stripEmoji(t.category)
    catMap[cat] = (catMap[cat] || 0) + t.amount
  })
  const pieData = Object.entries(catMap)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 7)
    .map(([name, value]) => ({ name, value }))

  // Totals
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const balance = totalIncome - totalExpense

  // Category table
  const catTable = Object.entries(catMap).sort(([, a], [, b]) => b - a)

  return (
    <div id="pdf-report" style={{ width: 900, padding: 48, fontFamily: 'sans-serif', background: '#fff', color: '#111' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
        <div>
          <div style={{ fontSize: 26, fontWeight: 700, color: '#059669' }}>Satang</div>
          <div style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>รายงานการเงิน</div>
          <div style={{ fontSize: 13, color: '#6b7280' }}>{from} ถึง {to}</div>
        </div>
        <div style={{ textAlign: 'right', fontSize: 12, color: '#9ca3af' }}>
          สร้างเมื่อ {new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 36 }}>
        {[
          { label: 'รายรับรวม', value: totalIncome, color: '#059669' },
          { label: 'รายจ่ายรวม', value: totalExpense, color: '#dc2626' },
          { label: 'คงเหลือสุทธิ', value: balance, color: balance >= 0 ? '#059669' : '#dc2626' },
        ].map(c => (
          <div key={c.label} style={{ border: '1px solid #e5e7eb', borderRadius: 12, padding: '16px 20px' }}>
            <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 6 }}>{c.label}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: c.color }}>฿{fmt(c.value)}</div>
          </div>
        ))}
      </div>

      {/* Bar chart */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 12 }}>รายรับ-รายจ่ายรายเดือน</div>
        <BarChart width={804} height={220} data={monthlyData} barCategoryGap="30%">
          <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={55}
            tickFormatter={v => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v} />
          <Tooltip formatter={v => `฿${v.toLocaleString('th-TH')}`} />
          <Legend iconType="circle" iconSize={8} />
          <Bar dataKey="รายรับ" fill="#10b981" radius={[4, 4, 0, 0]} />
          <Bar dataKey="รายจ่าย" fill="#f87171" radius={[4, 4, 0, 0]} />
        </BarChart>
      </div>

      {/* Pie + table */}
      <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: 32, marginBottom: 36 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 12 }}>สัดส่วนรายจ่ายตาม Category</div>
          <PieChart width={340} height={220}>
            <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} dataKey="value"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              labelLine={false} fontSize={10}>
              {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
            </Pie>
            <Tooltip formatter={v => `฿${v.toLocaleString('th-TH')}`} />
          </PieChart>
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 12 }}>ยอดรายจ่ายแต่ละหมวด</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ background: '#f9fafb' }}>
                <th style={{ textAlign: 'left', padding: '6px 8px', color: '#6b7280', fontWeight: 600 }}>หมวดหมู่</th>
                <th style={{ textAlign: 'right', padding: '6px 8px', color: '#6b7280', fontWeight: 600 }}>ยอดรวม (บาท)</th>
              </tr>
            </thead>
            <tbody>
              {catTable.map(([cat, total], i) => (
                <tr key={cat} style={{ background: i % 2 === 0 ? '#fff' : '#f9fafb' }}>
                  <td style={{ padding: '5px 8px', color: '#374151' }}>{cat}</td>
                  <td style={{ padding: '5px 8px', textAlign: 'right', color: '#dc2626' }}>฿{fmt(total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Monthly table */}
      <div>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 12 }}>สรุปรายเดือน</div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ background: '#f0fdf4' }}>
              {['เดือน', 'รายรับ', 'รายจ่าย', 'คงเหลือ'].map(h => (
                <th key={h} style={{ padding: '8px 12px', textAlign: h === 'เดือน' ? 'left' : 'right', color: '#059669', fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(monthlyMap).sort(([a], [b]) => a.localeCompare(b)).map(([key, v], i) => {
              const [y, m] = key.split('-')
              const bal = v.income - v.expense
              return (
                <tr key={key} style={{ background: i % 2 === 0 ? '#fff' : '#f9fafb' }}>
                  <td style={{ padding: '6px 12px', color: '#374151' }}>{THAI_MONTHS_SHORT[+m - 1]} {y}</td>
                  <td style={{ padding: '6px 12px', textAlign: 'right', color: '#059669' }}>฿{fmt(v.income)}</td>
                  <td style={{ padding: '6px 12px', textAlign: 'right', color: '#dc2626' }}>฿{fmt(v.expense)}</td>
                  <td style={{ padding: '6px 12px', textAlign: 'right', color: bal >= 0 ? '#059669' : '#dc2626', fontWeight: 600 }}>฿{fmt(bal)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div style={{ marginTop: 40, borderTop: '1px solid #e5e7eb', paddingTop: 16, fontSize: 11, color: '#9ca3af', textAlign: 'center' }}>
        Satang — รายงานสร้างอัตโนมัติ · ข้อมูลทั้งหมด {transactions.length} รายการ
      </div>
    </div>
  )
}
