import Dexie from 'dexie'

const db = new Dexie('ledger')

db.version(1).stores({
  transactions: '++id, type, categoryId, date',
  categories: '++id, name, type',
})

// 预设分类
export const DEFAULT_CATEGORIES = {
  expense: [
    { name: '餐饮', icon: '🍽️', color: '#ef4444' },
    { name: '交通', icon: '🚗', color: '#f97316' },
    { name: '购物', icon: '🛍️', color: '#eab308' },
    { name: '娱乐', icon: '🎮', color: '#22c55e' },
    { name: '居住', icon: '🏠', color: '#3b82f6' },
    { name: '通讯', icon: '📱', color: '#8b5cf6' },
    { name: '医疗', icon: '💊', color: '#ec4899' },
    { name: '教育', icon: '📚', color: '#06b6d4' },
    { name: '人情', icon: '🎁', color: '#f43f5e' },
    { name: '日用', icon: '🧴', color: '#84cc16' },
    { name: '其他', icon: '📌', color: '#64748b' },
  ],
  income: [
    { name: '工资', icon: '💼', color: '#22c55e' },
    { name: '兼职', icon: '💻', color: '#3b82f6' },
    { name: '理财', icon: '📈', color: '#8b5cf6' },
    { name: '退款', icon: '↩️', color: '#06b6d4' },
    { name: '其他', icon: '📌', color: '#64748b' },
  ],
}

export async function initDB() {
  const count = await db.categories.count()
  if (count === 0) {
    const cats = [
      ...DEFAULT_CATEGORIES.expense.map((c) => ({ ...c, type: 'expense' })),
      ...DEFAULT_CATEGORIES.income.map((c) => ({ ...c, type: 'income' })),
    ]
    await db.categories.bulkAdd(cats)
  }
}

export default db
