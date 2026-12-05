import { useState } from "react"
import { Search, Info, CheckCircle2, Clock, AlertCircle, ChevronDown, ChevronUp } from "lucide-react"
import { DairyCard, OrganicBadge } from "../common/OrganicUI"

export default function StatusTab({
    history,
    isLoggedIn,
    triggerSignIn,
    statsProgress,
    subscribedExams,
    setActiveTab
}) {
    const [expandedItemId, setExpandedItemId] = useState(null)

    if (!isLoggedIn) {
        return (
            <DairyCard className="flex flex-col items-center justify-center py-16 text-center px-6 space-y-4">
                <div className="w-16 h-16 bg-[var(--accent-soft)] text-[var(--accent-primary)] rounded-[22px] flex items-center justify-center">
                    <Search size={30} />
                </div>
                <div className="space-y-1.5 max-w-sm">
                    <h2 className="text-2xl font-extrabold font-display">Track Your Applications</h2>
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                        Sign in to view your detailed application history, status updates, and download receipts.
                    </p>
                </div>
                <button onClick={triggerSignIn} className="organic-btn-primary">
                    Sign In to Check Status
                </button>
            </DairyCard>
        )
    }

    const getStatusInfo = (status) => {
        switch (status) {
            case "completed":
                return { tone: "soft", icon: CheckCircle2, label: "Completed" }
            case "processing":
                return { tone: "info", icon: Clock, label: "Under Process" }
            case "pending":
                return { tone: "warm", icon: AlertCircle, label: "Pending" }
            default:
                return { tone: "recessed", icon: Info, label: status }
        }
    }

    return (
        <div className="space-y-6 pb-24 animate-organic-in">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <DairyCard className="text-center p-5 space-y-1">
                    <p className="text-xs font-bold text-[var(--text-muted)]">Active</p>
                    <p className="text-3xl font-metric font-bold text-[var(--info)]">{statsProgress?.active || 0}</p>
                </DairyCard>
                <DairyCard className="text-center p-5 space-y-1">
                    <p className="text-xs font-bold text-[var(--text-muted)]">Completed</p>
                    <p className="text-3xl font-metric font-bold text-[var(--accent-primary)]">{statsProgress?.completed || 0}</p>
                </DairyCard>
                <DairyCard
                    interactive
                    onClick={() => setActiveTab("exams")}
                    className="text-center p-5 space-y-1 col-span-2 md:col-span-1"
                >
                    <p className="text-xs font-bold text-[var(--text-muted)]">Saved Exams</p>
                    <p className="text-3xl font-metric font-bold text-[var(--accent-warm)]">{subscribedExams?.length || 0}</p>
                </DairyCard>
            </div>

            <div className="text-left space-y-1">
                <h3 className="text-xl font-extrabold font-display">Application Status</h3>
                <p className="text-sm text-[var(--text-muted)]">Track your exam forms and service requests</p>
            </div>

            {history.length === 0 ? (
                <DairyCard className="text-center py-12 space-y-2">
                    <p className="text-sm font-semibold text-[var(--text-muted)]">No applications found.</p>
                    <p className="font-hand text-xl text-[var(--accent-primary)]">Your submitted forms will appear here</p>
                </DairyCard>
            ) : (
                <div className="space-y-4">
                    {history.map((item, idx) => {
                        const statusInfo = getStatusInfo(item.status)
                        const Icon = statusInfo.icon
                        const isExpanded = expandedItemId === item.id

                        return (
                            <DairyCard key={item.id || idx} className="p-5 space-y-4">
                                <div className="flex justify-between items-start gap-3">
                                    <div className="text-left space-y-1">
                                        <span className="font-metric text-xs text-[var(--text-muted)] block">
                                            {item.id} • {item.type === "service" ? "Service" : "Exam Form"}
                                        </span>
                                        <h4 className="text-base font-extrabold font-display leading-snug">{item.service_name}</h4>
                                    </div>
                                    <OrganicBadge tone={statusInfo.tone}>
                                        <Icon size={14} />
                                        <span>{statusInfo.label}</span>
                                    </OrganicBadge>
                                </div>

                                <div className="flex items-center justify-between gap-3">
                                    <div className="font-metric text-xs text-[var(--text-muted)]">
                                        Submitted: {new Date(item.requested_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                    </div>
                                    <button
                                        onClick={() => setExpandedItemId(isExpanded ? null : item.id)}
                                        className="organic-btn-secondary min-h-[40px] px-4 text-xs"
                                    >
                                        <span>{isExpanded ? "Hide Timeline" : "View Timeline"}</span>
                                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                    </button>
                                </div>

                                {isExpanded && (
                                    <div className="p-4 rounded-[18px] bg-[var(--bg-recessed)] space-y-3 animate-organic-in text-left">
                                        <div className="flex items-center gap-3">
                                            <div className="w-7 h-7 rounded-full bg-[var(--accent-primary)] text-[var(--accent-cta-text)] flex items-center justify-center shrink-0">
                                                <CheckCircle2 size={14} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold">Request Submitted</p>
                                                <p className="font-metric text-xs text-[var(--text-muted)]">
                                                    {new Date(item.requested_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                                </p>
                                            </div>
                                        </div>

                                        {item.status !== "pending" && (
                                            <div className="flex items-center gap-3">
                                                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                                                    item.status === "completed"
                                                        ? "bg-[var(--accent-primary)] text-[var(--accent-cta-text)]"
                                                        : "bg-[var(--info)] text-white"
                                                }`}>
                                                    {item.status === "completed" ? <CheckCircle2 size={14} /> : <Clock size={14} />}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold">{item.status === "completed" ? "Processed" : "Under Process"}</p>
                                                    <p className="font-metric text-xs text-[var(--text-muted)]">
                                                        {new Date(item.updated_at || item.requested_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {item.remarks && (
                                            <div className="p-3 rounded-[14px] bg-[var(--accent-warm-soft)] text-[var(--accent-warm)] text-xs font-bold flex items-start gap-2">
                                                <Info size={16} className="shrink-0 mt-0.5" />
                                                <span>Operator Note: {item.remarks}</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </DairyCard>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
