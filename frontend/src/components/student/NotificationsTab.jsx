import { useState } from "react"
import { Bell, CheckCircle2, ExternalLink } from "lucide-react"
import { DairyCard } from "../common/OrganicUI"

export default function NotificationsTab({ notifications, formatMessage, onMarkRead, readIds, onMarkAllRead }) {
    const [filter, setFilter] = useState("all")

    const filtered = notifications.filter(n => {
        if (filter === "all") return true
        if (filter === "exams") return n.type === "broadcast" || n.title?.toLowerCase().includes("exam")
        if (filter === "services") return n.type === "announcement" && !n.title?.toLowerCase().includes("exam")
        return true
    })

    return (
        <div className="space-y-5 pb-24 animate-organic-in text-left">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h3 className="text-xl font-extrabold font-display">Notifications</h3>
                    <p className="text-sm text-[var(--text-muted)]">Updates and alerts for your subscribed exams</p>
                </div>
                <button onClick={onMarkAllRead} className="organic-btn-secondary min-h-[44px] px-4 text-xs">
                    <CheckCircle2 size={16} />
                    <span>Mark all read</span>
                </button>
            </div>

            <div className="flex flex-wrap gap-2">
                {["all", "exams", "services"].map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`organic-pill capitalize text-xs px-4 ${
                            filter === f
                                ? "bg-[var(--accent-primary)] text-[var(--accent-cta-text)]"
                                : "bg-[var(--bg-recessed)] text-[var(--text-muted)]"
                        }`}
                    >
                        {f}
                    </button>
                ))}
            </div>

            {filtered.length === 0 ? (
                <DairyCard className="text-center py-14 space-y-3">
                    <div className="w-12 h-12 bg-[var(--bg-recessed)] rounded-full flex items-center justify-center mx-auto text-[var(--text-muted)]">
                        <Bell size={22} />
                    </div>
                    <p className="text-sm font-semibold text-[var(--text-muted)]">No notifications found.</p>
                </DairyCard>
            ) : (
                <div className="space-y-3.5">
                    {filtered.map(ann => {
                        const isRead = readIds.includes(ann.id)
                        return (
                            <DairyCard
                                key={ann.id}
                                interactive
                                onClick={() => onMarkRead(ann.id)}
                                className={`p-5 ${isRead ? "opacity-75" : "bg-[var(--accent-soft)]/35"}`}
                            >
                                <div className="flex gap-3.5 items-start">
                                    <div className={`w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0 ${
                                        isRead
                                            ? "bg-[var(--bg-recessed)] text-[var(--text-muted)]"
                                            : "bg-[var(--accent-primary)] text-[var(--accent-cta-text)]"
                                    }`}>
                                        <Bell size={18} />
                                    </div>
                                    <div className="flex-1 min-w-0 space-y-2">
                                        <div className="text-sm leading-relaxed text-[var(--text-primary)]">
                                            {formatMessage(ann.content)}
                                        </div>
                                        <div className="flex items-center justify-between pt-1">
                                            <span className="font-metric text-xs text-[var(--text-muted)]">
                                                {new Date(ann.created_at || ann.sent_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                                            </span>
                                            {ann.links && (
                                                <a
                                                    href={ann.links}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="text-xs font-bold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
                                                >
                                                    <span>View Link</span>
                                                    <ExternalLink size={14} />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </DairyCard>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
