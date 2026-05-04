'use client'

import { useState, useId } from 'react'
import { Menu, MessageCircle, FileText } from 'lucide-react'
import Sidebar from '@/components/Sidebar'
import HeroSection from '@/components/HeroSection'
import ChatSection from '@/components/ChatSection'
import WebSupportForm from '@/components/WebSupportForm'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  intent?: string
  escalated?: boolean
  ticketPriority?: string
  error?: boolean
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        "Hello! I'm your Customer Support AI. I can help with billing, technical issues, complaints, and general questions. How can I assist you today?",
    },
  ])
  const [loading, setLoading] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'chat' | 'form'>('chat')
  const uid = useId()

  const sendMessage = async (text: string) => {
    const userMsg: Message = { id: `${uid}-u-${Date.now()}`, role: 'user', content: text }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    try {
      const res = await fetch(`${API_URL}/api/v1/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, name: 'Web User', email: 'user@chat.com' }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error((err as { detail?: string }).detail || `Server error ${res.status}`)
      }

      const data = await res.json()

      setMessages(prev => [
        ...prev,
        {
          id: `${uid}-a-${Date.now()}`,
          role: 'assistant',
          content: data.response,
          intent: data.intent,
          escalated: data.escalated,
          ticketPriority: data.ticket_priority,
        },
      ])
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      setMessages(prev => [
        ...prev,
        {
          id: `${uid}-e-${Date.now()}`,
          role: 'assistant',
          content: `Sorry, I couldn't connect to the server. ${message}`,
          error: true,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-full bg-slate-50">
      {/* Sidebar */}
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top navbar (mobile) */}
        <header className="flex items-center gap-3 px-4 sm:px-6 py-3.5 bg-white border-b border-slate-200 shrink-0 lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="w-9 h-9 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors"
            aria-label="Open sidebar"
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <span className="text-white text-xs font-bold">CS</span>
            </div>
            <span className="font-bold text-slate-800 text-sm">Customer Success FTE</span>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-medium text-emerald-600">Online</span>
          </div>
        </header>

        {/* Page scroll area */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
          <HeroSection />

          {/* Tab switcher */}
          <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl w-fit shadow-sm">
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'chat'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <MessageCircle size={15} />
              Live Chat
            </button>
            <button
              onClick={() => setActiveTab('form')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'form'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <FileText size={15} />
              Support Form
            </button>
          </div>

          {activeTab === 'chat' ? (
            <ChatSection messages={messages} loading={loading} onSend={sendMessage} />
          ) : (
            <WebSupportForm />
          )}

          {/* Bottom spacing */}
          <div className="h-4" />
        </main>
      </div>
    </div>
  )
}
