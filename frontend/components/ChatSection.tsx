'use client'

import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Send, Bot, User, AlertTriangle, Tag, ArrowUpCircle, MessageSquare, Sparkles } from 'lucide-react'
import type { Message } from '@/app/page'

// ─── Intent badge colours ──────────────────────────────────────────────────
const INTENT_MAP: Record<string, { label: string; class: string }> = {
  billing: { label: 'Billing', class: 'bg-amber-50 text-amber-700 border-amber-200' },
  technical: { label: 'Technical', class: 'bg-sky-50 text-sky-700 border-sky-200' },
  complaint: { label: 'Complaint', class: 'bg-rose-50 text-rose-700 border-rose-200' },
  general: { label: 'General', class: 'bg-slate-100 text-slate-600 border-slate-200' },
}

// ─── Typing indicator ──────────────────────────────────────────────────────
function TypingIndicator() {
  return (
    <div className="flex items-end gap-2.5">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shrink-0 shadow-sm">
        <Bot size={14} className="text-white" />
      </div>
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5">
        {[0, 150, 300].map(delay => (
          <span
            key={delay}
            className="w-2 h-2 bg-indigo-300 rounded-full animate-bounce"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    </div>
  )
}

// ─── Single message bubble ─────────────────────────────────────────────────
function Bubble({ message }: { message: Message }) {
  const isUser = message.role === 'user'
  const intentInfo = message.intent ? INTENT_MAP[message.intent] ?? { label: message.intent, class: 'bg-slate-100 text-slate-600 border-slate-200' } : null

  return (
    <div className={`flex items-end gap-2.5 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
          isUser
            ? 'bg-gradient-to-br from-indigo-500 to-indigo-700'
            : message.error
            ? 'bg-rose-100 border border-rose-200'
            : 'bg-gradient-to-br from-indigo-500 to-violet-600'
        }`}
      >
        {isUser ? (
          <User size={14} className="text-white" />
        ) : message.error ? (
          <AlertTriangle size={14} className="text-rose-500" />
        ) : (
          <Bot size={14} className="text-white" />
        )}
      </div>

      {/* Bubble + metadata */}
      <div className={`flex flex-col gap-1.5 max-w-[75%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words shadow-sm ${
            isUser
              ? 'bg-gradient-to-br from-indigo-600 to-indigo-700 text-white rounded-2xl rounded-br-sm'
              : message.error
              ? 'bg-rose-50 text-rose-800 border border-rose-200 rounded-2xl rounded-bl-sm'
              : 'bg-white text-slate-800 border border-slate-200 rounded-2xl rounded-bl-sm'
          }`}
        >
          {message.content}
        </div>

        {/* AI metadata chips */}
        {!isUser && !message.error && (intentInfo || message.escalated || message.ticketPriority) && (
          <div className="flex flex-wrap items-center gap-1.5 px-1">
            {intentInfo && (
              <span className={`inline-flex items-center gap-1 text-xs font-medium border px-2 py-0.5 rounded-full ${intentInfo.class}`}>
                <Tag size={9} />
                {intentInfo.label}
              </span>
            )}
            {message.escalated && (
              <span className="inline-flex items-center gap-1 text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full">
                <ArrowUpCircle size={9} />
                Escalated
              </span>
            )}
            {message.ticketPriority && message.ticketPriority !== 'normal' && (
              <span className="text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full capitalize">
                {message.ticketPriority} priority
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Chat input ────────────────────────────────────────────────────────────
interface InputProps {
  onSend: (text: string) => void
  disabled: boolean
}

function ChatInputBar({ onSend, disabled }: InputProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }, [value])

  const handleSend = () => {
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setValue('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  const handleKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const canSend = value.trim().length > 0 && !disabled

  return (
    <div className="shrink-0 border-t border-slate-100 bg-white px-5 py-4 rounded-b-2xl">
      <div className={`flex items-end gap-3 bg-slate-50 border rounded-xl px-4 py-3 transition-all duration-200 ${
        canSend ? 'border-indigo-300 shadow-sm shadow-indigo-100' : 'border-slate-200'
      }`}>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Describe your issue — our AI responds instantly…"
          disabled={disabled}
          rows={1}
          className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 resize-none focus:outline-none leading-6 max-h-40 disabled:opacity-50"
        />
        <button
          onClick={handleSend}
          disabled={!canSend}
          aria-label="Send message"
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200 ${
            canSend
              ? 'bg-gradient-to-br from-indigo-500 to-indigo-700 hover:from-indigo-600 hover:to-indigo-800 shadow-md shadow-indigo-200 hover:shadow-lg hover:scale-105 text-white'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          <Send size={15} className={canSend ? 'translate-x-px' : ''} />
        </button>
      </div>
      <p className="text-center text-xs text-slate-400 mt-2 select-none">
        Enter to send &middot; Shift+Enter for new line
      </p>
    </div>
  )
}

// ─── Main ChatSection export ───────────────────────────────────────────────
interface ChatSectionProps {
  messages: Message[]
  loading: boolean
  onSend: (text: string) => void
}

export default function ChatSection({ messages, loading, onSend }: ChatSectionProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col" style={{ minHeight: 520 }}>
      {/* Card header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-sm">
            <MessageSquare size={16} className="text-white" />
          </div>
          <div>
            <h2 className="font-bold text-slate-800 text-sm leading-tight">Contact Our AI Assistant</h2>
            <p className="text-xs text-slate-400">Powered by Gemini · responses in seconds</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
          <Sparkles size={11} className="text-emerald-500" />
          AI Active
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center text-slate-400 py-12">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-3">
              <MessageSquare size={24} className="text-slate-300" />
            </div>
            <p className="text-sm font-medium text-slate-500">No messages yet</p>
            <p className="text-xs text-slate-400 mt-1">Start the conversation below</p>
          </div>
        )}
        {messages.map(msg => (
          <Bubble key={msg.id} message={msg} />
        ))}
        {loading && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <ChatInputBar onSend={onSend} disabled={loading} />
    </div>
  )
}
