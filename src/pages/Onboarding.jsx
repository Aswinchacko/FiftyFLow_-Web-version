import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { api } from '../api/client'
import './Onboarding.css'

export default function Onboarding() {
  const { user, updateUser } = useAuth()
  const { monthlyBudget, setMonthlyBudget } = useData()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [name, setName] = useState(user?.name || '')
  const [budget, setBudget] = useState(monthlyBudget ? String(monthlyBudget) : '')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user?.name && monthlyBudget > 0) {
      navigate('/', { replace: true })
      return
    }
    setName(user?.name || '')
    setBudget(monthlyBudget ? String(monthlyBudget) : '')
    if (user?.name) setStep(2)
  }, [user?.name, monthlyBudget, navigate])

  const handleNameNext = async () => {
    if (!name.trim()) return
    setLoading(true)
    try {
      const updated = await api.putProfile({ name: name.trim() })
      if (updated) updateUser(updated)
    } catch {}
    setLoading(false)
    setStep(2)
  }

  const handleBudgetSubmit = async () => {
    const val = Math.max(0, Number(budget) || 0)
    if (val <= 0) return
    setLoading(true)
    try {
      await setMonthlyBudget(val)
      navigate('/', { replace: true })
    } catch (err) {
      setLoading(false)
    }
  }

  if (!user) return null

  return (
    <div className="onboarding-page">
      <div className="onboarding-card">
        {step === 1 && (
          <>
            <h1>Hey there! 👋</h1>
            <p className="onboarding-prompt">What should we call you?</p>
            <input
              type="text"
              className="onboarding-input"
              placeholder="Your name"
              value={name}
              onChange={e => setName(e.target.value)}
              autoFocus
            />
            <button
              className="onboarding-btn"
              onClick={handleNameNext}
              disabled={!name.trim() || loading}
            >
              Next
            </button>
          </>
        )}
        {step === 2 && (
          <>
            <h1>Almost done, {name || 'there'}!</h1>
            <p className="onboarding-prompt">What&apos;s your monthly salary or budget? (₹)</p>
            <input
              type="number"
              className="onboarding-input"
              placeholder="e.g. 50,000"
              value={budget}
              onChange={e => setBudget(e.target.value)}
              min={1}
              autoFocus
            />
            <button
              className="onboarding-btn"
              onClick={handleBudgetSubmit}
              disabled={!budget || Number(budget) <= 0 || loading}
            >
              {loading ? 'Saving…' : "Let's go"}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
