import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'
import { api } from '../api/client'

const DataContext = createContext(null)
const DEFAULT_BUDGET_RULE = { needs: 50, wants: 30, savings: 20 }

function getMonthSpending(transactions) {
  const now = new Date()
  const expenses = transactions.filter(t => t.amount < 0 && new Date(t.date).getMonth() === now.getMonth() && new Date(t.date).getFullYear() === now.getFullYear())
  const needs = expenses.filter(t => t.category === 'needs').reduce((s, t) => s + Math.abs(t.amount), 0)
  const wants = expenses.filter(t => t.category === 'wants').reduce((s, t) => s + Math.abs(t.amount), 0)
  const savings = expenses.filter(t => t.category === 'savings').reduce((s, t) => s + Math.abs(t.amount), 0)
  const uncategorized = expenses.filter(t => !t.category || !['needs', 'wants', 'savings'].includes(t.category)).reduce((s, t) => s + Math.abs(t.amount), 0)
  return { needs, wants: wants + uncategorized, savings }
}

export function DataProvider({ children }) {
  const { user } = useAuth()
  const [transactions, setTransactions] = useState([])
  const [monthlyBudget, setMonthlyBudgetState] = useState(0)
  const [budgetRule, setBudgetRuleState] = useState(DEFAULT_BUDGET_RULE)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError(null)
    try {
      const [txRes, budgetRes] = await Promise.all([
        api.getTransactions(),
        api.getBudget(),
      ])
      setTransactions(txRes)
      if (budgetRes) {
        setMonthlyBudgetState(budgetRes.monthlyBudget ?? 0)
        if (budgetRes.budgetRule?.needs != null) setBudgetRuleState(budgetRes.budgetRule)
      }
    } catch (err) {
      setError(err.message)
      setTransactions([])
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    if (!user) {
      setTransactions([])
      setMonthlyBudgetState(0)
      setBudgetRuleState(DEFAULT_BUDGET_RULE)
      setLoading(false)
      return
    }
    fetchData()
  }, [user?.id, fetchData])

  const setMonthlyBudget = useCallback(async (val) => {
    const n = Math.max(0, Number(val) || 0)
    const prev = monthlyBudget
    setMonthlyBudgetState(n)
    if (!user) return
    try {
      await api.putBudget({ monthlyBudget: n, budgetRule })
    } catch {
      setMonthlyBudgetState(prev)
    }
  }, [user?.id, budgetRule, monthlyBudget])

  const setBudgetRule = useCallback(async (rule) => {
    const prev = { ...budgetRule }
    setBudgetRuleState(rule)
    if (!user) return
    try {
      await api.putBudget({ monthlyBudget, budgetRule: rule })
    } catch {
      setBudgetRuleState(prev)
    }
  }, [user?.id, monthlyBudget, budgetRule])

  const balance = transactions.reduce((s, t) => s + t.amount, 0)
  const dailyChange = transactions
    .filter(t => {
      const d = new Date(t.date)
      const today = new Date()
      return d.toDateString() === today.toDateString() && t.amount > 0
    })
    .reduce((s, t) => s + t.amount, 0)

  const monthSpending = getMonthSpending(transactions)
  const budgetLimits = {
    needs: monthlyBudget * (budgetRule.needs / 100),
    wants: monthlyBudget * (budgetRule.wants / 100),
    savings: monthlyBudget * (budgetRule.savings / 100),
  }

  const addTransaction = useCallback(async (t, opts = {}) => {
    const icon = t.type === 'paid' ? 'wallet' : 'dollar'
    const category = t.type === 'paid' ? (t.category || 'wants') : null
    const body = {
      name: t.name,
      type: t.type,
      amount: Math.abs(t.amount),
      icon: t.icon || icon,
      category,
    }
    try {
      const newTx = await api.addTransaction(body)
      setTransactions(prev => {
        const next = [newTx, ...prev]
        if (t.type === 'paid' && monthlyBudget > 0 && category && opts.onOverBudget) {
          const afterSpending = getMonthSpending(next)
          const limit = monthlyBudget * (budgetRule[category] || 0) / 100
          const spent = afterSpending[category]
          if (spent > limit) setTimeout(() => opts.onOverBudget(category, spent, limit), 100)
        }
        return next
      })
    } catch (err) {
      if (opts.onError) opts.onError(err)
      throw err
    }
  }, [monthlyBudget, budgetRule])

  const updateTransaction = useCallback(async (id, t, opts = {}) => {
    const icon = t.type === 'paid' ? 'wallet' : 'dollar'
    const category = t.type === 'paid' ? (t.category || 'wants') : null
    const body = {
      name: t.name,
      type: t.type,
      amount: Math.abs(t.amount),
      icon: t.icon || icon,
      category,
    }
    try {
      const updated = await api.updateTransaction(id, body)
      setTransactions(prev => prev.map(x => (x.id === id ? updated : x)))
    } catch (err) {
      if (opts.onError) opts.onError(err)
      throw err
    }
  }, [])

  const deleteTransaction = useCallback(async (id) => {
    await api.deleteTransaction(id)
    setTransactions(prev => prev.filter(x => x.id !== id))
  }, [])

  return (
    <DataContext.Provider value={{
      transactions,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      balance,
      dailyChange,
      monthlyBudget,
      setMonthlyBudget,
      monthSpending,
      budgetLimits,
      budgetRule,
      setBudgetRule,
      loading,
      error,
      refetch: fetchData,
    }}>
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}
