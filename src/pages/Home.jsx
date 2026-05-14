import { useNavigate } from 'react-router-dom'
import { useMonthSummary, useRecentTransactions } from '../hooks/useData'
import { useEffect, useState } from 'react'
import { initDB, default as db } from '../db'
import dayjs from 'dayjs'

const fmt = (n) => Number(n).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function Home() {
  const navigate = useNavigate()
  const [ready, setReady] = useState(false)
  const now = dayjs().format('YYYY-MM-DD')
  const summary = useMonthSummary(now)
  const recent = useRecentTransactions(10)

  useEffect(() => { initDB().then(() => setReady(true)) }, [])

  if (!ready) return <div className="flex items-center justify-center h-screen text-slate-500">加载中...</div>

  return (
    <div className="max-w-lg mx-auto px-4 pt-6">
      {/* 头部 */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold">{dayjs().format('YYYY年M月')}</h1>
        <button
          onClick={() => navigate('/history')}
          className="text-sm text-slate-500 hover:text-slate-300"
        >
          全部账单 →
        </button>
      </div>

      {/* 月度汇总卡片 */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-800/60 rounded-3xl p-6 mb-6 border border-slate-700/50">
        <div className="text-center mb-4">
          <div className="text-sm text-slate-400 mb-1">本月结余</div>
          <div className={`text-3xl font-bold ${summary.income - summary.expense >= 0 ? 'text-income' : 'text-expense'}`}>
            ¥{fmt(summary.income - summary.expense)}
          </div>
        </div>
        <div className="flex gap-4">
          <div className="flex-1 bg-slate-900/50 rounded-xl p-3 text-center">
            <div className="text-xs text-slate-400 mb-1">收入</div>
            <div className="text-lg font-semibold text-income">+¥{fmt(summary.income)}</div>
          </div>
          <div className="flex-1 bg-slate-900/50 rounded-xl p-3 text-center">
            <div className="text-xs text-slate-400 mb-1">支出</div>
            <div className="text-lg font-semibold text-expense">-¥{fmt(summary.expense)}</div>
          </div>
        </div>
      </div>

      {/* 最近交易 */}
      <h2 className="text-sm font-medium text-slate-400 mb-3">最近交易</h2>
      {recent.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          <div className="text-4xl mb-3">📝</div>
          <div className="text-sm">还没有记账记录</div>
          <button
            onClick={() => navigate('/add')}
            className="mt-3 text-primary text-sm"
          >
            去记一笔 →
          </button>
        </div>
      ) : (
        <div className="space-y-1">
          {recent.map((t) => (
            <TransactionRow key={t.id} tx={t} />
          ))}
        </div>
      )}
    </div>
  )
}

function TransactionRow({ tx }) {
  const [cat, setCat] = useState(null)
  useEffect(() => {
    db.categories.get(tx.categoryId).then(setCat)
  }, [tx.categoryId])

  return (
    <div className="flex items-center gap-3 py-3 px-2 rounded-xl hover:bg-slate-800/50 transition-colors">
      <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-lg flex-shrink-0">
        {cat?.icon || '📌'}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium truncate">{cat?.name || '未知'}</div>
        {tx.note && <div className="text-xs text-slate-500 truncate">{tx.note}</div>}
      </div>
      <div className="text-right flex-shrink-0">
        <div className={`text-sm font-semibold ${tx.type === 'income' ? 'text-income' : 'text-expense'}`}>
          {tx.type === 'income' ? '+' : '-'}¥{fmt(tx.amount)}
        </div>
        <div className="text-xs text-slate-600">{dayjs(tx.date).format('MM/DD')}</div>
      </div>
    </div>
  )
}
