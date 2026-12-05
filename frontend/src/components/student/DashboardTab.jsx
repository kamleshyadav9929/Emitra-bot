import {
    ClipboardList, Award, MessageSquare, Calendar,
    CheckCircle2, Clock, AlertCircle, Info, ArrowRight, Bell
} from "lucide-react"
import { DairyCard, StackedHeroCard, SquigglyArrow, OrganicBadge } from "../common/OrganicUI"

export default function DashboardTab({
    user,
    statsProgress,
    setActiveTab,
    subscribedExams,
    exams,
    setWizardExamName,
    setIsWizardOpen,
    triggerSignIn,
    lang,
    subNotifications,
    history = []
}) {
    const latestNotification = subNotifications && subNotifications.length > 0 ? subNotifications[0] : null
    const upcoming = (exams || []).filter(ex => ex.end_date && new Date(ex.end_date) >= new Date())

    const fastNav = [
        { id: "services", icon: ClipboardList, label: lang === "EN" ? "Apply for Service" : "सेवा के लिए आवेदन", tone: "bg-[var(--accent-soft)] text-[var(--accent-primary)]" },
        { id: "exams", icon: Award, label: lang === "EN" ? "Fill Exam Form" : "परीक्षा फॉर्म भरें", tone: "bg-[var(--info-soft)] text-[var(--info)]" },
        { id: "status", icon: CheckCircle2, label: lang === "EN" ? "Check Status" : "आवेदन स्थिति देखें", tone: "bg-[var(--accent-warm-soft)] text-[var(--accent-warm)]" },
        { id: "about", icon: MessageSquare, label: lang === "EN" ? "Contact Help" : "सहायता डेस्क", tone: "bg-[var(--bg-recessed)] text-[var(--text-primary)]" },
    ]

    const getStatusInfo = (status) => {
        switch (status) {
            case "completed":
                return { tone: "soft", icon: CheckCircle2, label: lang === "EN" ? "Completed" : "पूर्ण हुआ", width: "100%", bar: "bg-[var(--accent-primary)]" }
            case "processing":
                return { tone: "info", icon: Clock, label: lang === "EN" ? "Under Process" : "प्रक्रिया में", width: "66%", bar: "bg-[var(--info)]" }
            case "pending":
                return { tone: "warm", icon: AlertCircle, label: lang === "EN" ? "Pending" : "लंबित", width: "33%", bar: "bg-[var(--accent-warm)]" }
            default:
                return { tone: "recessed", icon: Info, label: status, width: "25%", bar: "bg-[var(--text-muted)]" }
        }
    }

    return (
        <div className="space-y-6 text-left animate-organic-in pb-24">
            {/* Stacked Hero Welcome Card */}
            <StackedHeroCard withWave className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <span className="font-hand text-2xl font-bold opacity-95 block">
                            {lang === "EN" ? "Namaste" : "नमस्ते"}, {user ? user.name.split(" ")[0] : (lang === "EN" ? "Student" : "विद्यार्थी")}!
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
                            {lang === "EN" ? "Your Student Workspace" : "आपका स्टूडेंट डैशबोर्ड"}
                        </h2>
                        <p className="text-sm opacity-90">
                            {lang === "EN" ? "Track forms, deadlines, and e-Mitra requests in one place." : "अपने फॉर्म, अंतिम तिथियां और सेवाएं एक जगह देखें।"}
                        </p>
                    </div>
                    <button
                        onClick={() => setActiveTab("services")}
                        className="min-h-[48px] px-5 rounded-[18px] bg-white/20 hover:bg-white/25 text-current font-display font-bold text-sm inline-flex items-center gap-2 border-0 cursor-pointer shrink-0 transition-all"
                    >
                        <span>{lang === "EN" ? "New Request" : "नया आवेदन"}</span>
                        <ArrowRight size={18} />
                    </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                        { label: lang === "EN" ? "Total Forms" : "कुल आवेदन", val: statsProgress?.total || 0 },
                        { label: lang === "EN" ? "In Progress" : "प्रक्रिया में", val: statsProgress?.active || 0 },
                        { label: lang === "EN" ? "Completed" : "पूर्ण", val: statsProgress?.completed || 0 },
                        { label: lang === "EN" ? "Tracked Exams" : "ट्रैक की गई परीक्षाएं", val: subscribedExams?.length || 0 },
                    ].map((m, i) => (
                        <div key={i} className="rounded-[20px] bg-white/15 p-3.5">
                            <div className="font-metric text-2xl sm:text-3xl font-bold tabular-nums">{m.val}</div>
                            <div className="text-xs font-semibold opacity-90 mt-0.5">{m.label}</div>
                        </div>
                    ))}
                </div>
            </StackedHeroCard>

            {/* Fast Navigation Grid */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold font-display">
                        {lang === "EN" ? "Quick Actions" : "त्वरित कार्य"}
                    </h3>
                    <SquigglyArrow label={lang === "EN" ? "tap to start" : "यहाँ शुरू करें"} className="hidden sm:inline-flex" />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {fastNav.map((nav) => {
                        const Icon = nav.icon
                        return (
                            <DairyCard
                                key={nav.id}
                                interactive
                                onClick={() => setActiveTab(nav.id)}
                                className="flex flex-col items-center justify-center gap-3.5 text-center p-5"
                            >
                                <div className={`w-12 h-12 rounded-[18px] flex items-center justify-center ${nav.tone}`}>
                                    <Icon size={22} />
                                </div>
                                <span className="text-sm font-extrabold font-display">{nav.label}</span>
                            </DairyCard>
                        )
                    })}
                </div>
            </div>

            {/* Latest Notification Banner */}
            {latestNotification && (
                <DairyCard
                    interactive
                    onClick={() => setActiveTab("notifications")}
                    className="flex items-center justify-between gap-4 p-5 bg-[var(--accent-soft)]/50"
                >
                    <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-11 h-11 rounded-[16px] bg-[var(--accent-primary)] text-[var(--accent-cta-text)] flex items-center justify-center shrink-0">
                            <Bell size={20} />
                        </div>
                        <div className="min-w-0">
                            <div className="text-xs font-bold text-[var(--accent-primary)]">
                                {lang === "EN" ? "Latest Alert" : "ताज़ा सूचना"}
                            </div>
                            <div className="text-sm font-extrabold font-display truncate">
                                {latestNotification.title || latestNotification.content}
                            </div>
                        </div>
                    </div>
                    <ArrowRight size={18} className="text-[var(--accent-primary)] shrink-0" />
                </DairyCard>
            )}

            {/* Upcoming Deadlines */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold font-display">
                        {lang === "EN" ? "Upcoming Deadlines" : "आगामी समय सीमा"}
                    </h3>
                    <button
                        onClick={() => setActiveTab("exams")}
                        className="text-xs font-bold text-[var(--accent-primary)] bg-transparent border-0 cursor-pointer hover:underline"
                    >
                        {lang === "EN" ? "View All" : "सभी देखें"}
                    </button>
                </div>

                {upcoming.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {upcoming.slice(0, 4).map((ex, idx) => (
                            <DairyCard key={idx} className="flex items-center justify-between gap-4 p-5">
                                <div className="flex items-center gap-3.5 min-w-0">
                                    <div className="w-11 h-11 rounded-[16px] bg-[var(--accent-warm-soft)] text-[var(--accent-warm)] flex items-center justify-center shrink-0">
                                        <Calendar size={20} />
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className="text-sm font-extrabold font-display truncate">{ex.name}</h4>
                                        <p className="text-xs font-metric font-bold text-[var(--accent-warm)] mt-0.5">
                                            Closes: {new Date(ex.end_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => {
                                        if (!user) triggerSignIn()
                                        else {
                                            setWizardExamName(ex.name)
                                            setIsWizardOpen(true)
                                        }
                                    }}
                                    className="organic-btn-primary min-h-[44px] px-4 text-xs shrink-0"
                                >
                                    {lang === "EN" ? "Apply" : "आवेदन"}
                                </button>
                            </DairyCard>
                        ))}
                    </div>
                ) : (
                    <DairyCard className="text-center py-8 space-y-3">
                        <p className="text-sm text-[var(--text-muted)] font-semibold">
                            {lang === "EN" ? "No upcoming exam deadlines right now" : "कोई आगामी परीक्षा समय सीमा नहीं है"}
                        </p>
                        <button onClick={() => setActiveTab("exams")} className="organic-btn-secondary text-xs">
                            {lang === "EN" ? "View Exam Catalog" : "परीक्षा सूची देखें"}
                        </button>
                    </DairyCard>
                )}
            </div>

            {/* Recent Applications */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold font-display">
                        {lang === "EN" ? "Recent Applications" : "हाल के आवेदन"}
                    </h3>
                    <button
                        onClick={() => setActiveTab("status")}
                        className="text-xs font-bold text-[var(--accent-primary)] bg-transparent border-0 cursor-pointer hover:underline"
                    >
                        {lang === "EN" ? "Full History" : "पूरा इतिहास"}
                    </button>
                </div>

                {history.length > 0 ? (
                    <div className="space-y-3">
                        {history.slice(0, 4).map((item, idx) => {
                            const info = getStatusInfo(item.status)
                            const StatusIcon = info.icon
                            return (
                                <DairyCard key={item.id || idx} className="p-5 space-y-3">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="font-metric text-xs text-[var(--text-muted)]">{item.id}</div>
                                            <h4 className="text-base font-extrabold font-display truncate">{item.service_name}</h4>
                                        </div>
                                        <OrganicBadge tone={info.tone}>
                                            <StatusIcon size={14} />
                                            <span>{info.label}</span>
                                        </OrganicBadge>
                                    </div>
                                    <div className="w-full h-2 rounded-full bg-[var(--bg-recessed)] overflow-hidden">
                                        <div className={`h-full rounded-full ${info.bar}`} style={{ width: info.width }} />
                                    </div>
                                </DairyCard>
                            )
                        })}
                    </div>
                ) : (
                    <DairyCard className="text-center py-8 space-y-2">
                        <p className="text-sm text-[var(--text-muted)] font-semibold">
                            {lang === "EN" ? "No applications submitted yet" : "अभी तक कोई आवेदन जमा नहीं किया गया है"}
                        </p>
                        <p className="font-hand text-xl text-[var(--accent-primary)]">
                            {lang === "EN" ? "Start with any e-Mitra service above!" : "ऊपर किसी भी ई-मित्र सेवा से शुरुआत करें!"}
                        </p>
                    </DairyCard>
                )}
            </div>
        </div>
    )
}
