import { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext'

const DataContext = createContext(null)
const STORAGE_KEY = 'expense_tracker_data'
const BUDGET_KEY = 'expense_tracker_budget'

const DEMO_TRANSACTIONS = [
  { id: '0', name: 'Salary', type: 'received', amount: 75000, date: new Date().toISOString(), icon: 'dollar' },
  { id: '1', name: 'Rahul', type: 'received', amount: 5000, date: new Date().toISOString(), icon: 'user' },
  { id: '2', name: 'Flipkart', type: 'paid', amount: -2499, date: new Date().toISOString(), icon: 'shopping', category: 'wants' },
  { id: '3', name: 'Swiggy', type: 'paid', amount: -450, date: new Date(Date.now() - 864e5).toISOString(), icon: 'shopping', category: 'wants' },
  { id: '4', name: 'Amazon Pay', type: 'paid', amount: -1200, date: new Date(Date.now() - 2 * 864e5).toISOString(), icon: 'wallet', category: 'wants' },
]

const DEFAULT_BUDGET_RULE = { needs: 50, wants: 30, savings: 20 }

function getCurrentMonthKey() {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth()}`
}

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
  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    if (!user) return
    const key = `${STORAGE_KEY}_${user.id}`
    const budgetKey = `${BUDGET_KEY}_${user.id}`
    const stored = localStorage.getItem(key)
    const budgetStored = localStorage.getItem(budgetKey)
    if (stored) {
      try {
        const data = JSON.parse(stored)
        setTransactions(data.transactions?.length ? data.transactions : DEMO_TRANSACTIONS)
      } catch {
        setTransactions(DEMO_TRANSACTIONS)
      }
    } else {
      setTransactions(DEMO_TRANSACTIONS)
    }
    if (budgetStored) {
      try {
        const b = JSON.parse(budgetStored)
        setMonthlyBudgetState(b.monthlyBudget ?? 0)
        if (b.budgetRule?.needs != null) setBudgetRuleState(b.budgetRule)
      } catch {}
    }
    setInitialized(true)
  }, [user?.id])

  useEffect(() => {
    if (!user || !initialized) return
    const key = `${STORAGE_KEY}_${user.id}`
    const budgetKey = `${BUDGET_KEY}_${user.id}`
    localStorage.setItem(key, JSON.stringify({ transactions }))
    localStorage.setItem(budgetKey, JSON.stringify({ monthlyBudget, budgetRule }))
  }, [user?.id, transactions, monthlyBudget, budgetRule, initialized])

  const setMonthlyBudget = (val) => setMonthlyBudgetState(Math.max(0, Number(val) || 0))
  const setBudgetRule = (rule) => setBudgetRuleState(rule)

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

  const addTransaction = (t, opts = {}) => {
    const icon = t.type === 'paid' ? 'wallet' : 'dollar'
    const category = t.type === 'paid' ? (t.category || 'wants') : null
    const newTx = { ...t, icon: t.icon || icon, category, id: crypto.randomUUID(), date: new Date().toISOString() }
    setTransactions(prev => {
      const next = [newTx, ...prev]
      if (t.type === 'paid' && monthlyBudget > 0 && category && opts.onOverBudget) {
        const afterSpending = getMonthSpending(next)
        const limit = budgetLimits[category]
        const spent = afterSpending[category]
        if (spent > limit) {
          setTimeout(() => opts.onOverBudget(category, spent, limit), 100)
        }
      }
      return next
    })
  }

  return (
    <DataContext.Provider value={{
      transactions,
      addTransaction,
      balance,
      dailyChange,
      monthlyBudget,
      setMonthlyBudget,
      monthSpending,
      budgetLimits,
      budgetRule,
      setBudgetRule,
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
