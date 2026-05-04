import { Mail, MessageCircle, Globe, Zap, ShieldCheck } from 'lucide-react'

const channels = [
  {
    icon: Mail,
    label: 'Email',
    desc: 'mariamohsinchanna@gmail.com',
    color: 'text-sky-600',
    bg: 'bg-sky-50',
    border: 'border-sky-100',
    dot: 'bg-sky-400',
  },
  {
    icon: MessageCircle,
    label: 'WhatsApp',
    desc: '+92 333 3141777',
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    border: 'border-emerald-100',
    dot: 'bg-emerald-400',
  },
  {
    icon: Globe,
    label: 'Web Form',
    desc: 'Structured intake form',
    color: 'text-violet-600',
    bg: 'bg-violet-50',
    border: 'border-violet-100',
    dot: 'bg-violet-400',
  },
]

export default function HeroSection() {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Gradient bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-500" />

      <div className="px-6 pt-6 pb-5">
        {/* Title row */}
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Customer Success{' '}
              <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                FTE
              </span>
            </h1>
            <p className="text-sm text-slate-500 mt-1.5 font-medium">
              24/7 AI-powered support across Email, WhatsApp, and Web.
            </p>
          </div>

          {/* Status badges */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              AI Assistant Online
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1.5 rounded-full">
              <Zap size={11} className="fill-indigo-500 text-indigo-500" />
              Instant Response
            </span>
          </div>
        </div>

        {/* Channel cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {channels.map((ch) => (
            <div
              key={ch.label}
              className={`flex items-center gap-3.5 p-4 rounded-xl border ${ch.border} ${ch.bg} hover:shadow-sm hover:scale-[1.02] transition-all duration-200 cursor-default group`}
            >
              <div className={`w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center shrink-0 group-hover:shadow-md transition-shadow`}>
                <ch.icon size={20} className={ch.color} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="font-bold text-slate-800 text-sm">{ch.label}</span>
                  <span className={`w-1.5 h-1.5 rounded-full ${ch.dot} animate-pulse`} />
                </div>
                <p className="text-xs text-slate-500 truncate">{ch.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom info bar */}
        <div className="flex flex-wrap items-center gap-4 mt-5 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck size={13} className="text-emerald-500" />
            End-to-end encrypted
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Zap size={13} className="text-indigo-400" />
            Powered by Gemini AI + FastAPI
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            99.9% uptime
          </div>
        </div>
      </div>
    </div>
  )
}
