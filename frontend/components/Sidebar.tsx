'use client'

import { X, LayoutDashboard, Mail, MessageCircle, Globe, Lightbulb, Activity, Clock } from 'lucide-react'
import StatsCard from './StatsCard'

interface SidebarProps {
  open: boolean
  onClose: () => void
}

const recentActivity = [
  { icon: Mail, label: 'Email submitted', time: '2 min ago', color: 'text-indigo-500', bg: 'bg-indigo-50' },
  { icon: MessageCircle, label: 'WhatsApp message', time: '5 min ago', color: 'text-emerald-500', bg: 'bg-emerald-50' },
  { icon: Globe, label: 'Web form submitted', time: '10 min ago', color: 'text-violet-500', bg: 'bg-violet-50' },
  { icon: Mail, label: 'Email resolved', time: '18 min ago', color: 'text-indigo-500', bg: 'bg-indigo-50' },
]

const quickTips = [
  'Type your issue clearly for faster AI resolution.',
  'Escalation happens automatically for urgent cases.',
  'All conversations are encrypted end-to-end.',
]

export default function Sidebar({ open, onClose }: SidebarProps) {
  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-72 bg-white border-r border-slate-200 z-40 flex flex-col
          shadow-xl lg:shadow-none lg:static lg:translate-x-0 lg:z-auto
          transition-transform duration-300 ease-in-out
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-6 pb-5 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-sm">
              <LayoutDashboard size={17} className="text-white" />
            </div>
            <div>
              <h2 className="font-bold text-slate-800 text-sm leading-tight">Dashboard</h2>
              <p className="text-xs text-slate-400 font-medium leading-tight">Real-time support analytics</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600"
          >
            <X size={15} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">

          {/* Stats */}
          <section>
            <div className="flex items-center gap-1.5 mb-3">
              <Activity size={13} className="text-slate-400" />
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Overview</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <StatsCard
                label="Total Submissions"
                value="1,284"
                icon={Activity}
                iconColor="text-indigo-500"
                iconBg="bg-indigo-50"
                trend="+12%"
                trendUp
              />
              <StatsCard
                label="Email Count"
                value="487"
                icon={Mail}
                iconColor="text-sky-500"
                iconBg="bg-sky-50"
                trend="+8%"
                trendUp
              />
              <StatsCard
                label="WhatsApp"
                value="612"
                icon={MessageCircle}
                iconColor="text-emerald-500"
                iconBg="bg-emerald-50"
                trend="+21%"
                trendUp
              />
              <StatsCard
                label="Web Form"
                value="185"
                icon={Globe}
                iconColor="text-violet-500"
                iconBg="bg-violet-50"
                trend="-3%"
                trendUp={false}
              />
            </div>
          </section>

          {/* Recent Activity */}
          <section>
            <div className="flex items-center gap-1.5 mb-3">
              <Clock size={13} className="text-slate-400" />
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Recent Activity</span>
            </div>
            <div className="space-y-1">
              {recentActivity.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors cursor-default group"
                >
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${item.bg} group-hover:scale-105 transition-transform`}>
                    <item.icon size={13} className={item.color} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-700 truncate">{item.label}</p>
                    <p className="text-xs text-slate-400">{item.time}</p>
                  </div>
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-200 group-hover:bg-indigo-400 transition-colors shrink-0" />
                </div>
              ))}
            </div>
          </section>

          {/* Quick Tips */}
          <section>
            <div className="flex items-center gap-1.5 mb-3">
              <Lightbulb size={13} className="text-slate-400" />
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Quick Tips</span>
            </div>
            <div className="space-y-2">
              {quickTips.map((tip, i) => (
                <div key={i} className="flex items-start gap-2.5 p-3 bg-amber-50 border border-amber-100 rounded-xl">
                  <span className="w-4 h-4 rounded-full bg-amber-200 text-amber-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-xs text-amber-800 leading-relaxed">{tip}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="shrink-0 px-4 py-4 border-t border-slate-100">
          <div className="flex items-center gap-2 p-3 bg-gradient-to-r from-indigo-50 to-violet-50 rounded-xl border border-indigo-100/60">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <p className="text-xs font-medium text-slate-600">AI Engine running</p>
            <span className="ml-auto text-xs text-slate-400 font-medium">Gemini</span>
          </div>
        </div>
      </aside>
    </>
  )
}
