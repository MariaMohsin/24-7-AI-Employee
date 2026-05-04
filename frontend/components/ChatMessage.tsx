import type { Message } from '@/app/page'

const INTENT_COLORS: Record<string, string> = {
  billing: 'text-yellow-400',
  technical: 'text-blue-400',
  complaint: 'text-red-400',
  general: 'text-gray-400',
}

export default function ChatMessage({ message }: { message: Message }) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div
        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 select-none mt-0.5 ${
          isUser ? 'bg-blue-600' : message.error ? 'bg-red-700' : 'bg-emerald-600'
        }`}
      >
        {isUser ? 'U' : 'AI'}
      </div>

      {/* Bubble */}
      <div className={`flex flex-col gap-1.5 max-w-[78%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${
            isUser
              ? 'bg-blue-600 text-white rounded-tr-sm'
              : message.error
              ? 'bg-red-950 text-red-300 border border-red-800 rounded-tl-sm'
              : 'bg-gray-800 text-gray-100 rounded-tl-sm'
          }`}
        >
          {message.content}
        </div>

        {/* Metadata chips — only for AI messages */}
        {!isUser && !message.error && message.intent && (
          <div className="flex flex-wrap items-center gap-1.5 px-1">
            <span className={`text-xs font-medium ${INTENT_COLORS[message.intent] ?? 'text-gray-400'}`}>
              #{message.intent}
            </span>
            {message.escalated && (
              <span className="text-xs bg-yellow-900/60 text-yellow-400 border border-yellow-700/50 px-2 py-0.5 rounded-full">
                Escalated
              </span>
            )}
            {message.ticketPriority && message.ticketPriority !== 'normal' && (
              <span className="text-xs bg-gray-800 text-gray-400 border border-gray-700 px-2 py-0.5 rounded-full">
                Priority: {message.ticketPriority}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
