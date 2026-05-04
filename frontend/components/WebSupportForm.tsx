'use client'

import { useState } from 'react'
import { Send, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'

const CATEGORIES = [
  { value: 'general', label: 'General Inquiry' },
  { value: 'billing', label: 'Billing & Payments' },
  { value: 'technical', label: 'Technical Support' },
  { value: 'complaint', label: 'Complaint' },
]

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

interface FormState {
  name: string
  email: string
  subject: string
  category: string
  message: string
}

interface FormErrors {
  name?: string
  email?: string
  subject?: string
  category?: string
  message?: string
}

function inputCls(hasError: boolean) {
  return (
    'w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-900 placeholder-slate-400 ' +
    'outline-none transition-colors ' +
    (hasError
      ? 'border-red-300 bg-red-50 focus:border-red-400 focus:ring-2 focus:ring-red-100'
      : 'border-slate-200 bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100')
  )
}

function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}

export default function WebSupportForm() {
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    subject: '',
    category: 'general',
    message: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState<{ correlationId: string } | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const validate = (): boolean => {
    const errs: FormErrors = {}
    if (!form.name.trim()) errs.name = 'Name is required'
    if (!form.email.trim()) {
      errs.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errs.email = 'Enter a valid email address'
    }
    if (!form.subject.trim()) errs.subject = 'Subject is required'
    if (!form.category) errs.category = 'Please select a category'
    if (!form.message.trim()) {
      errs.message = 'Message is required'
    } else if (form.message.trim().length < 10) {
      errs.message = 'Message must be at least 10 characters'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    setSubmitError(null)

    try {
      const res = await fetch(`${API_URL}/api/v1/channels/web/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          subject: `[${form.category.toUpperCase()}] ${form.subject}`,
          message: form.message,
          priority: 'normal',
          metadata: { category: form.category },
        }),
      })

      const data = await res.json()

      if (!res.ok || data.status === 'error') {
        throw new Error(data.detail || data.message || `Server error ${res.status}`)
      }

      setSuccess({ correlationId: data.correlation_id })
      setForm({ name: '', email: '', subject: '', category: 'general', message: '' })
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Failed to submit. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 text-center">
        <div className="flex justify-center mb-4">
          <CheckCircle size={48} className="text-emerald-500" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">Request Submitted!</h3>
        <p className="text-slate-600 mb-4">
          Your support request has been received. Our AI agent is processing it now.
        </p>
        <div className="bg-slate-50 rounded-xl p-4 mb-6 inline-block min-w-0 max-w-full">
          <p className="text-xs text-slate-500 mb-1">Reference ID</p>
          <p className="font-mono text-sm font-bold text-indigo-700 break-all">
            {success.correlationId}
          </p>
        </div>
        <div>
          <button
            onClick={() => setSuccess(null)}
            className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 transition-colors"
          >
            Submit Another Request
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="h-1.5 w-full bg-gradient-to-r from-violet-500 via-indigo-500 to-sky-500" />
      <div className="px-6 pt-6 pb-6">
        <h2 className="text-lg font-bold text-slate-900 mb-1">Submit a Support Request</h2>
        <p className="text-sm text-slate-500 mb-6">
          Our AI responds instantly. You&apos;ll receive updates at the email you provide.
        </p>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Full Name" error={errors.name}>
              <input
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="Maria Mohsin"
                className={inputCls(!!errors.name)}
              />
            </Field>
            <Field label="Email Address" error={errors.email}>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className={inputCls(!!errors.email)}
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Subject" error={errors.subject}>
              <input
                name="subject"
                type="text"
                value={form.subject}
                onChange={handleChange}
                placeholder="Brief description of your issue"
                className={inputCls(!!errors.subject)}
              />
            </Field>
            <Field label="Category" error={errors.category}>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className={inputCls(!!errors.category)}
              >
                {CATEGORIES.map(c => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Message" error={errors.message}>
            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              rows={5}
              placeholder="Describe your issue in detail..."
              className={inputCls(!!errors.message) + ' resize-none'}
            />
          </Field>

          {submitError && (
            <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send size={16} />
                Submit Request
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
