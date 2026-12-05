import { useState, useRef } from "react"
import { useNavigate } from "react-router-dom"
import { Search, X, Home, Send, Users, ClipboardList, History } from "lucide-react"

const commands = [
  { id: "dashboard", label: "Dashboard", path: "/admin", icon: Home },
  { id: "send", label: "Send Notification", path: "/admin/send", icon: Send },
  { id: "students", label: "Students", path: "/admin/students", icon: Users },
  { id: "requests", label: "Service Requests", path: "/admin/requests", icon: ClipboardList },
  { id: "logs", label: "Logs", path: "/admin/logs", icon: History },
]

export default function CommandPalette({ onClose }) {
  const [query, setQuery] = useState("")
  const navigate = useNavigate()
  const inputRef = useRef(null)

  const filtered = query.trim()
    ? commands.filter(c => c.label.toLowerCase().includes(query.toLowerCase()))
    : commands

  const go = (path) => { navigate(path); onClose() }

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[18vh] px-4 bg-black/45 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-lg bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-[28px] shadow-[var(--shadow-dock)] p-4 space-y-3"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center bg-[var(--bg-recessed)] rounded-[18px] px-4 py-2 gap-3">
          <Search size={18} className="text-[var(--text-muted)] shrink-0" />
          <input
            ref={inputRef}
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search admin pages..."
            className="flex-1 text-sm bg-transparent border-0 outline-none font-bold text-[var(--text-primary)] placeholder:text-[var(--text-muted)] min-h-[40px]"
          />
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[var(--bg-surface)] text-[var(--text-muted)] flex items-center justify-center border-0 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="max-h-72 overflow-y-auto space-y-1">
          {filtered.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-[var(--text-muted)]">No results.</p>
          ) : (
            filtered.map((cmd) => (
              <button
                key={cmd.id}
                onClick={() => go(cmd.path)}
                className="w-full min-h-[48px] flex items-center gap-3 px-4 rounded-[16px] text-sm text-left text-[var(--text-primary)] hover:bg-[var(--bg-recessed)] transition-colors font-bold bg-transparent border-0 cursor-pointer"
              >
                <cmd.icon size={18} className="shrink-0 text-[var(--accent-primary)]" />
                <span>{cmd.label}</span>
                <span className="ml-auto font-metric text-[11px] text-[var(--text-muted)] uppercase">Page</span>
              </button>
            ))
          )}
        </div>

        <div className="px-2 pt-1 flex gap-4 text-xs text-[var(--text-muted)] font-metric">
          <span>Enter to open</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  )
}
