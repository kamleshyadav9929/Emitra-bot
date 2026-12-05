import { Link, useLocation, useNavigate } from "react-router-dom"
import { Home, Send, Users, ClipboardList, Bot, HelpCircle, LogOut, Wrench, FileText, GraduationCap, X } from "lucide-react"
import { useEffect, useState } from "react"
import { useAuth } from "../../context/AuthContext"
import { getServiceRequests } from "../../api"
import Logo from "../common/Logo"
import { DairyCard, ThemeToggle } from "../common/OrganicUI"

const navItems = [
  { name: "Dashboard", path: "/admin", icon: Home },
  { name: "Broadcast", path: "/admin/send", icon: Send },
  { name: "Students", path: "/admin/students", icon: Users },
  { name: "Requests", path: "/admin/requests", icon: ClipboardList },
  { name: "Exam Forms", path: "/admin/exam-forms", icon: FileText },
  { name: "Exams Manager", path: "/admin/exam-manager", icon: GraduationCap },
  { name: "Services", path: "/admin/services", icon: Wrench },
  { name: "Bot Settings", path: "/admin/bot-manager", icon: Bot },
]

function usePendingCount() {
  const [count, setCount] = useState(0)
  useEffect(() => {
    getServiceRequests("pending")
      .then(d => setCount(d.pending || 0))
      .catch(() => {})
  }, [])
  return count
}

export function AdminSidebar({ isOpen, onClose }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { logout } = useAuth()
  const pendingCount = usePendingCount()

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-sm lg:hidden transition-opacity duration-200"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-screen w-[284px] p-4 z-50 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } lg:flex flex-col`}
      >
        <DairyCard className="flex flex-col h-full p-4 gap-4">
          <div className="px-2 py-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <Logo className="w-10 h-10 rounded-full shrink-0" />
              <div>
                <h1 className="text-base font-extrabold tracking-tight text-[var(--text-primary)] font-display">
                  Krishna Emitra
                </h1>
                <p className="font-hand text-base text-[var(--accent-primary)]">
                  Bot Administration
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <div className="hidden lg:block">
                <ThemeToggle />
              </div>
              <button
                onClick={onClose}
                className="lg:hidden w-10 h-10 rounded-full bg-[var(--bg-recessed)] text-[var(--text-primary)] flex items-center justify-center border-0 cursor-pointer"
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <nav className="flex-1 space-y-1.5 overflow-y-auto scrollbar-hide">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path
              const showBadge = item.path === "/admin/requests" && pendingCount > 0
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => { if (window.innerWidth < 1024) onClose() }}
                  className={`min-h-[48px] flex items-center gap-3 px-4 rounded-[18px] text-sm font-bold transition-all no-underline ${
                    isActive
                      ? "bg-[var(--accent-primary)] text-[var(--accent-cta-text)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-recessed)]"
                  }`}
                >
                  <item.icon size={20} strokeWidth={isActive ? 2.4 : 2} />
                  <span className="flex-1">{item.name}</span>
                  {showBadge && (
                    <span className="min-w-[22px] h-[22px] bg-[var(--danger)] text-white text-[11px] font-bold font-metric flex items-center justify-center px-1.5 rounded-full">
                      {pendingCount > 99 ? "99+" : pendingCount}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>

          <div className="space-y-2 pt-2">
            <Link
              to="/admin/logs"
              className="min-h-[44px] px-4 rounded-[18px] bg-[var(--bg-recessed)]/60 flex items-center gap-3 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors text-xs font-bold no-underline"
            >
              <HelpCircle size={18} />
              <span>Activity Logs</span>
            </Link>
            <button
              onClick={async () => {
                await logout()
                navigate("/")
              }}
              className="w-full min-h-[48px] px-4 rounded-[18px] bg-[var(--danger-soft)] text-[var(--danger)] flex items-center justify-center gap-2 text-sm font-bold border-0 cursor-pointer transition-transform active:scale-98"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </DairyCard>
      </aside>
    </>
  )
}

export default AdminSidebar
