import { useState, useEffect, useCallback } from 'react'
import db from '../db'
import dayjs from 'dayjs'

export function useTransactions(month) {
  const [transactions, setTransactions] = useState([])

  const refresh = useCallback(async () => {
    const startOfMonth = dayjs(month).startOf('month').format('YYYY-MM-DD')
    const endOfMonth = dayjs(month).endOf('month').format('YYYY-MM-DD')
    const list = await db.transactions
      .where('date')
      .between(startOfMonth, endOfMonth, true, true)
      .reverse()
      .sortBy('date')
    setTransactions(list)
  }, [month])

  useEffect(() => { refresh() }, [refresh])

  return { transactions, refresh }
}

export function useCategories(type) {
  const [categories, setCategories] = useState([])

  useEffect(() => {
    db.categories.where('type').equals(type).toArray().then(setCategories)
  }, [type])

  return categories
}

export function useMonthSummary(month) {
  const [summary, setSummary] = useState({ income: 0, expense: 0 })

  useEffect(() => {
    const start = dayjs(month).startOf('month').format('YYYY-MM-DD')
    const end = dayjs(month).endOf('month').format('YYYY-MM-DD')
    db.transactions
      .where('date')
      .between(start, end, true, true)
      .toArray()
      .then((list) => {
        const income = list.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
        const expense = list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
        setSummary({ income, expense })
      })
  }, [month])

  return summary
}

export function useRecentTransactions(limit = 10) {
  const [list, setList] = useState([])

  useEffect(() => {
    db.transactions.orderBy('date').reverse().limit(limit).toArray().then(setList)
  }, [limit])

  return list
}

export function useStatsData(month) {
  const [categoryStats, setCategoryStats] = useState([])
  const [monthlyTrend, setMonthlyTrend] = useState([])

  useEffect(() => {
    (async () => {
      const start = dayjs(month).startOf('month').format('YYYY-MM-DD')
      const end = dayjs(month).endOf('month').format('YYYY-MM-DD')

      // 当月分类统计
      const list = await db.transactions
        .where('date')
        .between(start, end, true, true)
        .and((t) => t.type === 'expense')
        .toArray()

      const cats = await db.categories.toArray()
      const catMap = {}
      cats.forEach((c) => (catMap[c.id] = c))

      const grouped = {}
      list.forEach((t) => {
        const key = t.categoryId
        if (!grouped[key]) grouped[key] = 0
        grouped[key] += t.amount
      })

      const stats = Object.entries(grouped)
        .map(([cid, amount]) => ({
          name: catMap[Number(cid)]?.name || '未知',
          icon: catMap[Number(cid)]?.icon || '📌',
          color: catMap[Number(cid)]?.color || '#64748b',
          amount,
        }))
        .sort((a, b) => b.amount - a.amount)

      setCategoryStats(stats)

      // 近6个月趋势
      const trends = []
      for (let i = 5; i >= 0; i--) {
        const m = dayjs(month).subtract(i, 'month')
        const ms = m.startOf('month').format('YYYY-MM-DD')
        const me = m.endOf('month').format('YYYY-MM-DD')
        const ml = await db.transactions
          .where('date')
          .between(ms, me, true, true)
          .toArray()
        trends.push({
          month: m.format('M月'),
          income: ml.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
          expense: ml.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
        })
      }
      setMonthlyTrend(trends)
    })()
  }, [month])

  return { categoryStats, monthlyTrend }
}
