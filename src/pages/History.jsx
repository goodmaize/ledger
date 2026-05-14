import { useState, useEffect } from 'react'
import { useTransactions, useCategories } from '../hooks/useData'
import { initDB, default as db } from '../db'
import dayjs from 'dayjs'

const fmt = (n) => Number(n).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function History() {
  const [month, setMonth] = useState(dayjs().format('YYYY-MM-DD'))
  const [filter, setFilter] = useState('all')
  const { transactions, refresh } = useTransactions(month)
  const [catMap, setCatMap] = useState({})
  const [ready, setReady] = useState(false)

  useEffect(() => {
    initDB().then(async () => {
      const cats = await db.categories.toArray()
      const map = {}
      cats.forEach((c) => (map[c.id] = c))
      setCatMap(map)
      setReady(true)
    })
  }, [])

  const filtered = filter === 'all' ? transactions : transactions.filter((t) => t.type === filter)

  const changeMonth = (delta) => setMonth(dayjs(month).add(delta, 'month').format('YYYY-MM-DD'))

  const handleDelete = async (id) => {
    await db.transactions.delete(id)
    refresh()
  }

  if (!ready) return <div className="flex items-center justify-center h-screen text-slate-500">加载中...</div>

  return (
    <div className="max-w-lg mx-auto px-4 pt-6">
      {/* 月份选择 */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={() => changeMonth(-1)} className="text-slate-500 text-lg p-2">←</button>
        <h1 className="text-lg font-bold">{dayjs(month).format('YYYY年M月')}</h1>
        <button onClick={() => changeMonth(1)} className="text-slate-500 text-lg p-2">→</button>
      </div>

      {/* 筛选 */}
      <div className="flex gap-2 mb-4">
        {[
          { key: 'all', label: '全部' },
          { key: 'expense', label: '支出' },
          { key: 'income', label: '收入' },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
              filter === f.key
                ? 'bg-primary text-white'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* 当月汇总 */}
      <div className="flex gap-2 mb-6 text-xs text-slate-500">
        <span className="bg-slate-800 rounded-lg px-3 py-1">
          共 {filtered.length} 笔
        </span>
        <span className="bg-slate-800 rounded-lg px-3 py-1 text-income">
          收 ¥{fmt(filtered.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0))}
        </span>
        <span className="bg-slate-800 rounded-lg px-3 py-1 text-expense">
          支 ¥{fmt(filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0))}
        </span>
      </div>

      {/* 列表 */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <div className="text-4xl mb-3">📭</div>
          <div>没有记录</div>
        </div>
      ) : (
        <div className="space-y-0.5">
          {filtered.map((t) => {
            const cat = catMap[t.categoryId]
            return (
              <div
                key={t.id}
                className="flex items-center gap-3 py-3 px-2 rounded-xl hover:bg-slate-800/50 transition-colors group"
              >
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-lg flex-shrink-0">
                  {cat?.icon || '📌'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium">{cat?.name || '未知'}</div>
                  {t.note && <div className="text-xs text-slate-500 truncate">{t.note}</div>}
                </div>
                <div className="text-right flex-shrink-0">
                  <div className={`text-sm font-semibold ${t.type === 'income' ? 'text-income' : 'text-expense'}`}>
                    {t.type === 'income' ? '+' : '-'}¥{fmt(t.amount)}
                  </div>
                  <div className="text-xs text-slate-600">{dayjs(t.date).format('MM/DD')}</div>
                </div>
                <button
                  onClick={() => handleDelete(t.id)}
                  className="text-slate-600 hover:text-expense opacity-0 group-hover:opacity-100 transition-all p-1"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 002 2h8a2 2 0 002-2l1-12M9 7V4h6v3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
