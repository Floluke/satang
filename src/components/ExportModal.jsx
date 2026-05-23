import { useState, useRef } from 'react'
import * as XLSX from 'xlsx'
import { createPortal } from 'react-dom'
import PdfReport from './PdfReport'
import { exportToPdf } from '../lib/exportPdf'

const THAI_MONTHS = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม']

// Strip emojis and leading spaces
const stripEmoji = (str) =>
  (str || '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE00}-\u{FEFF}]/gu, '').trim()

const pad = (n) => String(n).padStart(2, '0')
const THAI_MONTHS_SHORT = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.']

function makeSheetTransactions(transactions) {
  const rows = transactions.map(t => ({
    วันที่: t.date,
    ประเภท: t.type === 'income' ? 'รายรับ' : 'รายจ่าย',
    หมวดหมู่: stripEmoji(t.category),
    หมายเหตุ: t.note || '',
    จำนวนเงิน: t.amount,
  }))
  const ws = XLSX.utils.json_to_sheet(rows)
  ws['!cols'] = [{ wch: 12 }, { wch: 10 }, { wch: 16 }, { wch: 22 }, { wch: 14 }]
  return ws
}

function makeSheetMonthlySummary(transactions) {
  const map = {}
  transactions.forEach(t => {
    const key = t.date?.slice(0, 7)
    if (!key) return
    if (!map[key]) map[key] = { income: 0, expense: 0 }
    if (t.type === 'income') map[key].income += t.amount
    else map[key].expense += t.amount
  })
  const rows = Object.entries(map)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, v]) => {
      const [y, m] = key.split('-')
      return {
        เดือน: `${THAI_MONTHS_SHORT[parseInt(m) - 1]} ${y}`,
        รายรับ: v.income,
        รายจ่าย: v.expense,
        คงเหลือ: v.income - v.expense,
      }
    })
  const ws = XLSX.utils.json_to_sheet(rows)
  ws['!cols'] = [{ wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 }]
  return ws
}

function makeSheetCategorySummary(transactions) {
  const map = {}
  transactions.filter(t => t.type === 'expense').forEach(t => {
    const cat = stripEmoji(t.category)
    map[cat] = (map[cat] || 0) + t.amount
  })
  const rows = Object.entries(map)
    .sort(([, a], [, b]) => b - a)
    .map(([cat, total]) => ({ หมวดหมู่: cat, ยอดรวม: total }))
  const ws = XLSX.utils.json_to_sheet(rows)
  ws['!cols'] = [{ wch: 18 }, { wch: 14 }]
  return ws
}

function downloadXLSX(transactions, filename) {
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, makeSheetTransactions(transactions), 'รายการ')
  XLSX.utils.book_append_sheet(wb, makeSheetMonthlySummary(transactions), 'สรุปรายเดือน')
  XLSX.utils.book_append_sheet(wb, makeSheetCategorySummary(transactions), 'สรุปหมวดหมู่')
  XLSX.writeFile(wb, filename)
}

function downloadCSV(transactions, filename) {
  const rows = transactions.map(t => ({
    วันที่: t.date,
    ประเภท: t.type === 'income' ? 'รายรับ' : 'รายจ่าย',
    หมวดหมู่: stripEmoji(t.category),
    หมายเหตุ: t.note || '',
    จำนวนเงิน: t.amount,
  }))
  const headers = Object.keys(rows[0])
  const csv = [headers, ...rows.map(r => Object.values(r))]
    .map(r => r.map(c => `"${c}"`).join(','))
    .join('\n')
  const BOM = '﻿'
  const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function ExportModal({ transactions, onClose }) {
  const now = new Date()
  const [fromYear, setFromYear] = useState(2025)
  const [fromMonth, setFromMonth] = useState(1)
  const [toYear, setToYear] = useState(now.getFullYear())
  const [toMonth, setToMonth] = useState(now.getMonth() + 1)
  const [format, setFormat] = useState('pdf')
  const [exporting, setExporting] = useState(false)
  const [showReport, setShowReport] = useState(false)

  const years = [2023, 2024, 2025, 2026]

  const from = `${fromYear}-${String(fromMonth).padStart(2, '0')}`
  const to = `${toYear}-${String(toMonth).padStart(2, '0')}`

  const filtered = transactions
    .filter(t => { const m = t.date?.slice(0, 7); return m >= from && m <= to })
    .sort((a, b) => a.date.localeCompare(b.date))

  const handleExport = async () => {
    if (filtered.length === 0) { alert('ไม่มีข้อมูลในช่วงที่เลือก'); return }
    const basename = `satang-${from}-to-${to}`
    if (format === 'pdf') {
      setExporting(true)
      setShowReport(true)
      // wait for DOM to render
      await new Promise(r => setTimeout(r, 300))
      await exportToPdf('pdf-report', `${basename}.pdf`)
      setShowReport(false)
      setExporting(false)
      onClose()
    } else if (format === 'xlsx') {
      downloadXLSX(filtered, `${basename}.xlsx`)
      onClose()
    } else {
      downloadCSV(filtered, `${basename}.csv`)
      onClose()
    }
  }

  const SelectRow = ({ label, year, month, onYear, onMonth }) => (
    <div>
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <div className="flex gap-2">
        <select value={month} onChange={e => onMonth(Number(e.target.value))}
          className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
          {THAI_MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
        </select>
        <select value={year} onChange={e => onYear(Number(e.target.value))}
          className="w-28 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
    </div>
  )

  return (
    <div className="fixed inset-0 bg-black/40 flex items-end sm:items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-sm p-6" onClick={e => e.stopPropagation()}>
        <h2 className="text-lg font-bold text-gray-800 mb-1">Export ข้อมูล</h2>
        <p className="text-xs text-gray-400 mb-5">เลือกช่วงเวลาและรูปแบบไฟล์</p>

        <div className="flex flex-col gap-4">
          <SelectRow label="ตั้งแต่" year={fromYear} month={fromMonth} onYear={setFromYear} onMonth={setFromMonth} />
          <SelectRow label="ถึง" year={toYear} month={toMonth} onYear={setToYear} onMonth={setToMonth} />

          {/* Format selector */}
          <div>
            <p className="text-xs text-gray-400 mb-1">รูปแบบไฟล์</p>
            <div className="flex rounded-xl bg-gray-100 p-1 gap-1">
              {[
                { key: 'pdf', label: '📑 PDF (มี chart)' },
                { key: 'xlsx', label: '📊 Excel' },
                { key: 'csv', label: '📄 CSV' },
              ].map(f => (
                <button key={f.key} type="button" onClick={() => setFormat(f.key)}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${format === f.key ? 'bg-white shadow text-gray-800' : 'text-gray-500'}`}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-600">
          {from > to
            ? <span className="text-red-500">⚠️ วันเริ่มต้นต้องน้อยกว่าวันสิ้นสุด</span>
            : <span>พบ <strong>{filtered.length}</strong> รายการ</span>
          }
        </div>

        <div className="flex gap-3 mt-5">
          <button onClick={onClose}
            className="flex-1 border border-gray-200 rounded-xl py-3 text-gray-600 font-semibold hover:bg-gray-50 transition">
            ยกเลิก
          </button>
          <button onClick={handleExport} disabled={from > to || filtered.length === 0 || exporting}
            className="flex-1 bg-emerald-500 text-white rounded-xl py-3 font-semibold hover:bg-emerald-600 transition disabled:opacity-40 flex items-center justify-center gap-2">
            {exporting ? 'กำลัง export...' : '⬇️ Export'}
          </button>
        </div>
      </div>

      {/* Hidden PDF render area */}
      {showReport && createPortal(
        <div style={{ position: 'fixed', left: -9999, top: 0, zIndex: -1 }}>
          <PdfReport transactions={filtered} from={from} to={to} />
        </div>,
        document.body
      )}
    </div>
  )
}
