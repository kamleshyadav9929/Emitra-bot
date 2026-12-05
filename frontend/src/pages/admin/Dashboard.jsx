import { useEffect, useState, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { TrendingUp, ArrowRight, FileText, Users, Send, RefreshCw } from "lucide-react"
import { getStats, getStudents, getLogs, getServiceRequests } from "../../api"
import { AdminDashboardSkeleton } from "../../components/common/Skeleton"
import { DairyCard, StackedHeroCard, OrganicBadge } from "../../components/common/OrganicUI"

export default function Dashboard() {
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [totalSent, setTotalSent] = useState(0)
  const [pendingCount, setPending] = useState(0)
  const [recentStudents, setRecent] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [error, setError] = useState("")

  const fetchAll = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    else setLoading(true)
    setError("")
    try {
      const [st, stList, logData, reqData] = await Promise.all([
        getStats(),
        getStudents(),
        getLogs(),
        getServiceRequests("pending"),
      ])
      setStats(st)
      const sorted = (stList.students || []).sort((a, b) => new Date(b.joined_at) - new Date(a.joined_at))
      setRecent(sorted.slice(0, 5))
      setTotalSent((logData.logs || []).reduce((acc, l) => acc + (l.total_recipients || 0), 0))
      setPending(reqData.pending || 0)
      setLastUpdated(new Date())
    } catch (err) {
      setError(err?.message || "Failed to load admin data")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  if (loading) return <AdminDashboardSkeleton />

  if (error) {
    return (
      <DairyCard className="bg-[var(--danger-soft)] text-[var(--danger)] p-6">
        <p className="font-bold text-base">Admin data could not be loaded.</p>
        <p className="text-sm mt-1">{error}</p>
      </DairyCard>
    )
  }

  const total = stats?.total_students || 0
  const examEntries = Object.entries(stats?.by_exam || {}).filter(([k, v]) => k !== "ALL" && k !== "NONE" && v > 0)

  const lastUpdatedStr = lastUpdated
    ? (new Date() - lastUpdated < 10000 ? "Just now" : `Last check: ${lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`)
    : null

  return (
    <div className="w-full space-y-7 animate-organic-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="font-hand text-2xl text-[var(--accent-primary)] font-bold">
            Bureau Command Center
          </span>
          <h1 className="text-3xl font-extrabold font-display tracking-tight">Bot Overview</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1 max-w-2xl">
            Monitor student onboarding metrics, broadcast volumes, and service requests.
          </p>
        </div>
        <button
          onClick={() => fetchAll(true)}
          disabled={refreshing}
          className="organic-btn-secondary text-sm"
        >
          <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} />
          <span>{refreshing ? "Refreshing..." : "Refresh Data"}</span>
        </button>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <StackedHeroCard
          onClick={() => navigate("/admin/students")}
          className="cursor-pointer flex flex-col justify-between min-h-[176px]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider opacity-90">Total Students</span>
            <Users size={22} className="opacity-90" />
          </div>
          <p className="font-metric text-5xl font-bold tabular-nums my-2">{total}</p>
          <div className="flex items-center gap-2 text-xs font-bold opacity-90">
            <TrendingUp size={16} />
            <span>Active Registrations</span>
          </div>
        </StackedHeroCard>

        <DairyCard
          interactive
          onClick={() => navigate("/admin/logs")}
          className="flex flex-col justify-between min-h-[176px]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Messages Sent</span>
            <div className="w-10 h-10 rounded-[14px] bg-[var(--info-soft)] text-[var(--info)] flex items-center justify-center">
              <Send size={18} />
            </div>
          </div>
          <p className="font-metric text-4xl font-bold tabular-nums">{totalSent}</p>
          <span className="text-xs font-semibold text-[var(--text-muted)]">Total Delivered Broadcasts</span>
        </DairyCard>

        <DairyCard
          interactive
          onClick={() => navigate("/admin/requests")}
          className="flex flex-col justify-between min-h-[176px]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Pending Requests</span>
            {pendingCount > 0 ? (
              <OrganicBadge tone="warm">{pendingCount} New</OrganicBadge>
            ) : (
              <div className="w-10 h-10 rounded-[14px] bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center">
                <FileText size={18} />
              </div>
            )}
          </div>
          <p className="font-metric text-4xl font-bold tabular-nums">{pendingCount}</p>
          <span className="text-xs font-bold text-[var(--accent-primary)] inline-flex items-center gap-1">
            <span>View All Requests</span>
            <ArrowRight size={14} />
          </span>
        </DairyCard>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <DairyCard className="lg:col-span-2 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold font-display">Recent Student Registrations</h2>
            <button
              onClick={() => navigate("/admin/students")}
              className="text-xs font-bold text-[var(--accent-primary)] bg-transparent border-0 cursor-pointer hover:underline"
            >
              View Full Database
            </button>
          </div>

          {recentStudents.length === 0 ? (
            <div className="text-center py-8 text-sm text-[var(--text-muted)]">No students found.</div>
          ) : (
            <div className="space-y-3">
              {recentStudents.map((s, idx) => {
                const dateObj = new Date(s.joined_at)
                const dateStr = !isNaN(dateObj) ? dateObj.toLocaleDateString("en-IN") : "Unknown"
                return (
                  <div
                    key={s.phone_number || idx}
                    className="p-4 rounded-[18px] bg-[var(--bg-recessed)]/65 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-extrabold text-sm font-display">{s.name || "Unknown"}</p>
                      <p className="font-metric text-xs text-[var(--text-muted)]">
                        {s.phone_number || "Not Shared"} • Exam: {s.exam_preference || "NONE"}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <OrganicBadge tone="soft">Active</OrganicBadge>
                      <span className="font-metric text-xs text-[var(--text-muted)]">{dateStr}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Exam Distribution */}
          <div className="pt-2 space-y-4">
            <h3 className="text-sm font-extrabold font-display">Exam Distribution</h3>
            {examEntries.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No data available.</p>
            ) : (
              <div className="space-y-3.5">
                {examEntries.map(([exam, count]) => {
                  const pct = total === 0 ? 0 : Math.round((count / total) * 100)
                  return (
                    <div key={exam} className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs font-bold">
                        <span>{exam}</span>
                        <span className="font-metric text-[var(--text-muted)]">{count} Students · {pct}%</span>
                      </div>
                      <div className="w-full bg-[var(--bg-recessed)] h-2.5 overflow-hidden rounded-full">
                        <div
                          className="h-full bg-[var(--accent-primary)] transition-all duration-700 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </DairyCard>

        <div className="flex flex-col gap-5">
          <DairyCard interactive onClick={() => navigate("/admin/requests")} className="space-y-4">
            <div className="w-12 h-12 rounded-[18px] bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center">
              <FileText size={22} />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg font-extrabold font-display">Service Requests</h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                Process integration requests for Krishna Emitra Digital services and track statuses.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-primary)]">
              <span>Manage Requests</span>
              <ArrowRight size={14} />
            </span>
          </DairyCard>

          <DairyCard className="bg-[var(--accent-soft)]/55 flex items-center gap-4 p-5">
            <div className="w-11 h-11 rounded-full bg-[var(--accent-primary)]/20 flex items-center justify-center shrink-0">
              <div className="w-3.5 h-3.5 bg-[var(--accent-primary)] rounded-full live-dot" />
            </div>
            <div>
              <p className="text-sm font-extrabold font-display">Systems Operational</p>
              <p className="font-metric text-xs text-[var(--text-muted)] mt-0.5">
                {lastUpdatedStr || "Last check: unknown"}
              </p>
            </div>
          </DairyCard>
        </div>
      </div>
    </div>
  )
}
