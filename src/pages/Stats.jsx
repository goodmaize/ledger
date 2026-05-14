import { useState } from 'react'
import { useStatsData } from '../hooks/useData'
import dayjs from 'dayjs'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const fmt = (n) => Number(n).toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })

export default function Stats() {
  const [month, setMonth] = useState(dayjs().format('YYYY-MM-DD'))
  const { categoryStats, monthlyTrend } = useStatsData(month)

  const totalExpense = categoryStats.reduce((s, c) => s + c.amount, 0)

  const changeMonth = (delta) => setMonth(dayjs(month).add(delta, 'month').format('YYYY-MM-DD'))

  return (
    <div className="max-w-lg mx-auto px-4 pt-6">
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => changeMonth(-1)} className="text-slate-500 text-lg p-2">←</button>
        <h1 className="text-lg font-bold">{dayjs(month).format('YYYY年M月')}</h1>
        <button onClick={() => changeMonth(1)} className="text-slate-500 text-lg p-2">→</button>
      </div>

      {totalExpense === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <div className="text-4xl mb-3">📊</div>
          <div>这个月还没有支出数据</div>
        </div>
      ) : (
        <>
          {/* 饼图 */}
          <div className="card mb-6">
            <h2 className="text-sm font-medium text-slate-400 mb-4">支出分类占比</h2>
            <div className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={categoryStats}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
                    paddingAngle={2}
                    dataKey="amount"
                  >
                    {categoryStats.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v) => `¥${fmt(v)}`}
                    contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 12, color: '#e2e8f0' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* 图例 */}
            <div className="flex flex-wrap gap-3 mt-2">
              {categoryStats.map((c, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                  <span className="text-xs text-slate-400">
                    {c.icon} {c.name} {((c.amount / totalExpense) * 100).toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 排行榜 */}
          <div className="card mb-6">
            <h2 className="text-sm font-medium text-slate-400 mb-4">支出排行榜</h2>
            {categoryStats.map((c, i) => (
              <div key={i} className="flex items-center gap-3 py-2.5">
                <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-sm flex-shrink-0">
                  {c.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium">{c.name}</div>
                  <div className="h-1.5 bg-slate-700 rounded-full mt-1 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${(c.amount / (categoryStats[0]?.amount || 1)) * 100}%`,
                        backgroundColor: c.color,
                      }}
                    />
                  </div>
                </div>
                <div className="text-sm font-semibold text-right">
                  <div>¥{fmt(c.amount)}</div>
                  <div className="text-xs text-slate-500">{((c.amount / totalExpense) * 100).toFixed(0)}%</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* 月度趋势 */}
      <div className="card mb-6">
        <h2 className="text-sm font-medium text-slate-400 mb-4">近6个月趋势</h2>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={monthlyTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
            <Tooltip
              formatter={(v) => `¥${fmt(v)}`}
              contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 12, color: '#e2e8f0' }}
            />
            <Bar dataKey="income" name="收入" fill="#22c55e" radius={[4, 4, 0, 0]} />
            <Bar dataKey="expense" name="支出" fill="#ef4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
