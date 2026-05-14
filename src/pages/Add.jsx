import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import db, { initDB } from '../db'
import { useCategories } from '../hooks/useData'
import dayjs from 'dayjs'

export default function Add() {
  const navigate = useNavigate()
  const [type, setType] = useState('expense')
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [date, setDate] = useState(dayjs().format('YYYY-MM-DD'))
  const [note, setNote] = useState('')
  const [ready, setReady] = useState(false)

  const categories = useCategories(type)

  useEffect(() => { initDB().then(() => setReady(true)) }, [])

  useEffect(() => {
    setCategoryId('')
  }, [type])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!amount || !categoryId) return

    await db.transactions.add({
      type,
      amount: Number(amount),
      categoryId: Number(categoryId),
      date,
      note,
    })
    setAmount('')
    setNote('')
    setCategoryId('')
    navigate('/')
  }

  if (!ready) return <div className="flex items-center justify-center h-screen text-slate-500">加载中...</div>

  return (
    <div className="max-w-lg mx-auto px-4 pt-6">
      <h1 className="text-xl font-bold mb-6">记一笔</h1>

      {/* 类型切换 */}
      <div className="flex bg-slate-800 rounded-2xl p-1 mb-6">
        <button
          onClick={() => setType('expense')}
          className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${
            type === 'expense'
              ? 'bg-expense text-white shadow-lg'
              : 'text-slate-400'
          }`}
        >
          支出
        </button>
        <button
          onClick={() => setType('income')}
          className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${
            type === 'income'
              ? 'bg-income text-white shadow-lg'
              : 'text-slate-400'
          }`}
        >
          收入
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {/* 金额 */}
        <div className="mb-6">
          <label className="text-xs text-slate-400 mb-2 block">金额</label>
          <div className="flex items-center gap-1 text-3xl font-bold">
            <span className={type === 'income' ? 'text-income' : 'text-expense'}>¥</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              step="0.01"
              className="flex-1 bg-transparent text-3xl font-bold placeholder-slate-600 w-full"
              autoFocus
            />
          </div>
        </div>

        {/* 分类 */}
        <div className="mb-6">
          <label className="text-xs text-slate-400 mb-2 block">分类</label>
          <div className="grid grid-cols-4 gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryId(String(cat.id))}
                className={`flex flex-col items-center gap-1 py-3 rounded-xl transition-all ${
                  String(cat.id) === categoryId
                    ? 'bg-primary/20 ring-1 ring-primary'
                    : 'bg-slate-800 hover:bg-slate-700'
                }`}
              >
                <span className="text-xl">{cat.icon}</span>
                <span className="text-xs text-slate-400">{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 日期 */}
        <div className="mb-6">
          <label className="text-xs text-slate-400 mb-2 block">日期</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200"
          />
        </div>

        {/* 备注 */}
        <div className="mb-8">
          <label className="text-xs text-slate-400 mb-2 block">备注（选填）</label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="写点什么..."
            className="w-full bg-slate-800 rounded-xl px-4 py-3 text-sm placeholder-slate-600 text-slate-200"
          />
        </div>

        <button
          type="submit"
          disabled={!amount || !categoryId}
          className={`w-full py-4 rounded-2xl text-sm font-bold transition-all ${
            amount && categoryId
              ? type === 'expense'
                ? 'bg-expense text-white'
                : 'bg-income text-white'
              : 'bg-slate-800 text-slate-600'
          }`}
        >
          保存
        </button>
      </form>
    </div>
  )
}
