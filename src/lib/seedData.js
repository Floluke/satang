import { collection, addDoc } from 'firebase/firestore'
import { db } from './firebase'

const EXPENSE_CATEGORIES = ['🍜 อาหาร', '🚗 เดินทาง', '🏠 ที่พัก', '🛍️ ช้อปปิ้ง', '💊 สุขภาพ', '📚 การศึกษา', '🎮 บันเทิง', '📦 อื่นๆ']
const INCOME_CATEGORIES = ['💼 เงินเดือน', '💰 โบนัส', '📈 ลงทุน', '🎁 ของขวัญ']
const EXPENSE_NOTES = ['ข้าวกลางวัน', 'กาแฟ', 'ค่าน้ำมัน', 'Grab', 'ค่าไฟ', 'Netflix', 'เสื้อผ้า', 'ยา', 'หนังสือ', 'ค่าอินเทอร์เน็ต']
const INCOME_NOTES = ['เงินเดือนประจำ', 'Freelance', 'ปันผล', 'โบนัสปีใหม่', 'ขายของ']

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
const pad = (n) => String(n).padStart(2, '0')

function buildMonth(year, month, maxDay = null) {
  const daysInMonth = new Date(year, month, 0).getDate()
  const lastDay = maxDay ? Math.min(maxDay, daysInMonth) : daysInMonth
  const transactions = []

  // Salary on 25th (only if 25 <= lastDay)
  if (25 <= lastDay) {
    transactions.push({
      type: 'income',
      amount: 35000,
      category: '💼 เงินเดือน',
      note: 'เงินเดือนประจำ',
      date: `${year}-${pad(month)}-25`,
    })
  }

  // Bonus months: Jan, Jun, Dec
  if ([1, 6, 12].includes(month)) {
    const bonusDay = rand(1, Math.min(5, lastDay))
    transactions.push({
      type: 'income',
      amount: rand(5000, 15000),
      category: '💰 โบนัส',
      note: month === 1 ? 'โบนัสปีใหม่' : month === 6 ? 'โบนัสกลางปี' : 'โบนัสปลายปี',
      date: `${year}-${pad(month)}-${pad(bonusDay)}`,
    })
  }

  // Random extra income
  if (Math.random() > 0.6) {
    transactions.push({
      type: 'income',
      amount: rand(500, 3000),
      category: pick(INCOME_CATEGORIES.slice(2)),
      note: pick(INCOME_NOTES.slice(2)),
      date: `${year}-${pad(month)}-${pad(rand(1, lastDay))}`,
    })
  }

  // Expenses
  const numExpenses = rand(Math.floor(15 * lastDay / daysInMonth), Math.floor(25 * lastDay / daysInMonth))
  const usedDays = new Set()
  for (let i = 0; i < numExpenses; i++) {
    let day
    let tries = 0
    do { day = rand(1, lastDay); tries++ } while (usedDays.has(day) && tries < 50)
    usedDays.add(day)

    const cat = pick(EXPENSE_CATEGORIES)
    let amount
    if (cat === '🏠 ที่พัก') amount = rand(6000, 9000)
    else if (cat === '🍜 อาหาร') amount = rand(50, 500)
    else if (cat === '🚗 เดินทาง') amount = rand(30, 800)
    else if (cat === '🛍️ ช้อปปิ้ง') amount = rand(200, 3000)
    else if (cat === '💊 สุขภาพ') amount = rand(100, 2000)
    else amount = rand(50, 1500)

    transactions.push({
      type: 'expense',
      amount,
      category: cat,
      note: pick(EXPENSE_NOTES),
      date: `${year}-${pad(month)}-${pad(day)}`,
    })
  }

  return transactions
}

// Seed from Jan 2025 to current date
export async function seedRange(uid) {
  const now = new Date()
  const endYear = now.getFullYear()
  const endMonth = now.getMonth() + 1
  const endDay = now.getDate()

  const startYear = 2025
  const startMonth = 1

  const transactions = []

  for (let y = startYear; y <= endYear; y++) {
    const mStart = y === startYear ? startMonth : 1
    const mEnd = y === endYear ? endMonth : 12

    for (let m = mStart; m <= mEnd; m++) {
      const isLastMonth = y === endYear && m === endMonth
      const maxDay = isLastMonth ? endDay : null
      transactions.push(...buildMonth(y, m, maxDay))
    }
  }

  const col = collection(db, 'transactions', uid, 'items')
  let count = 0
  for (const tx of transactions) {
    await addDoc(col, { ...tx, createdAt: new Date() })
    count++
  }
  return count
}
