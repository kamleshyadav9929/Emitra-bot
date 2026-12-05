import { useState, useEffect, useMemo } from "react"
import { motion, AnimatePresence } from "motion/react"
import { useNavigate, useParams, Navigate } from "react-router-dom"
import {
    User, CheckCircle2, Loader2, Award, ClipboardList, ChevronRight,
    ShieldCheck, Globe, Bell, LogOut, X, Send, MessageSquare,
    LayoutDashboard, RefreshCw, Settings, BookOpen, MoreHorizontal, Pin
} from "lucide-react"

import "../../portal.css"
import {
    DashboardSkeleton, ServicesSkeleton, ExamsSkeleton,
    StatusSkeleton, NotificationsSkeleton, ProfileSkeleton, AboutSkeleton
} from "../../components/common/Skeleton"
import LoginModal from "../../components/student/LoginModal"
import OnboardingModal from "../../components/student/OnboardingModal"
import { useLanguage } from "../../context/LanguageContext"
import { useAuth } from "../../context/AuthContext"
import * as api from "../../api"
import ExamFormWizard from "../../components/student/ExamFormWizard"
import DashboardTab from "../../components/student/DashboardTab"
import ServicesTab from "../../components/student/ServicesTab"
import ExamsTab from "../../components/student/ExamsTab"
import NeetCounsellingTab from "../../components/student/NeetCounsellingTab"
import ProfileTab from "../../components/student/ProfileTab"
import AboutUsTab from "../../components/student/AboutUsTab"
import Logo from "../../components/common/Logo"
import StatusTab from "../../components/student/StatusTab"
import NotificationsTab from "../../components/student/NotificationsTab"
import { DairyCard, OrganicBadge, ThemeToggle } from "../../components/common/OrganicUI"

export default function StudentPanel() {
    const navigate = useNavigate()
    const [showLoginModal, setShowLoginModal] = useState(false)
    const { tab: tabParam, category: catParam } = useParams()
    const { lang, toggleLanguage } = useLanguage()
    const { user, isLoggedIn, needsOnboarding, logout, isLoaded, isAdmin } = useAuth()

    const activeTab = catParam ? "services" : (tabParam || "dashboard")
    const setActiveTab = (newTab) => {
        navigate(`/${newTab}`)
    }

    const [activeExamForTimeline, setActiveExamForTimeline] = useState(null)
    const [activeServiceForForm, setActiveServiceForForm] = useState(null)
    const [isMoreSheetOpen, setIsMoreSheetOpen] = useState(false)

    const [services, setServices] = useState({})
    const [exams, setExams] = useState([])
    const [announcements, setAnnouncements] = useState([])
    const [broadcasts, setBroadcasts] = useState([])
    const [history, setHistory] = useState([])
    const [config, setConfig] = useState({})
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)

    const [appSearch, setAppSearch] = useState("")
    const [appFilter, setAppFilter] = useState("ALL")
    const [serviceSearch, setServiceSearch] = useState("")
    const [serviceCatFilter, setServiceCatFilter] = useState("ALL")
    const [examSearch, setExamSearch] = useState("")
    const [examCategoryFilter, setExamCategoryFilter] = useState("ALL")
    const [visibleCount, setVisibleCount] = useState(30)

    const storagePrefix = user?.phone || user?.email || "anonymous"
    const [subscribedExams, setSubscribedExams] = useState([])
    const [readNotifications, setReadNotifications] = useState([])
    const [notificationPrefs, setNotificationPrefs] = useState({ whatsapp: true, telegram: true })
    const [editableProfile, setEditableProfile] = useState({ name: "", phone: "", email: "" })
    const [profileSavedMessage, setProfileSavedMessage] = useState("")

    const [neetRank, setNeetRank] = useState("")
    const [neetCategory, setNeetCategory] = useState("GEN")
    const [neetPhone, setNeetPhone] = useState("")
    const [neetFormSubmitted, setNeetFormSubmitted] = useState(false)

    const [formSubmitting, setFormSubmitting] = useState(false)
    const [formSuccessId, setFormSuccessId] = useState("")
    const [customPhone, setCustomPhone] = useState("")

    const [isWizardOpen, setIsWizardOpen] = useState(false)
    const [wizardExamName, setWizardExamName] = useState("")

    const fetchAllData = async (isSilent = false) => {
        if (!isSilent) setLoading(true)
        else setRefreshing(true)

        try {
            const [servicesRes, examsRes, announcementsRes, configRes, newsRes] = await Promise.all([
                api.getPublicServices().catch(() => ({ services: {} })),
                api.getPublicExams().catch(() => ({ exams: [] })),
                api.getPublicAnnouncements().catch(() => ({ announcements: [] })),
                api.getPublicConfig().catch(() => ({})),
                api.getPublicNews().catch(() => ({ news: [] }))
            ])

            setServices(servicesRes.services || {})
            setExams(examsRes.exams || [])
            setAnnouncements(announcementsRes.announcements || [])
            setConfig(configRes || {})
            setBroadcasts(newsRes.news || [])

            const localPhone = localStorage.getItem(`phone_${storagePrefix}`) || ""
            const identifier = user?.phone || localPhone || user?.email
            if (isLoggedIn && identifier) {
                const [statusRes, applicationsRes] = await Promise.all([
                    api.publicCheckStatus(identifier).catch(() => ({ history: [] })),
                    api.getFormApplicationStatus(identifier).catch(() => ({ applications: [] }))
                ])

                const combined = [
                    ...(statusRes.history || []).map(item => ({
                        ...item,
                        type: "service",
                        id: `SR-${item.id}`
                    })),
                    ...(applicationsRes.applications || []).map(item => ({
                        ...item,
                        id: `EX-${item.id}`,
                        rawId: item.id,
                        service_name: item.exam_name,
                        category: "Exam Form Filing",
                        status: item.status,
                        remarks: item.remarks,
                        requested_at: item.submitted_at,
                        type: "exam_form",
                        documents: item.documents || []
                    }))
                ]
                combined.sort((a, b) => new Date(b.requested_at) - new Date(a.requested_at))
                setHistory(combined)
            }
        } catch (err) {
            console.error("Failed to load portal data", err)
        } finally {
            setLoading(false)
            setRefreshing(false)
        }
    }

    useEffect(() => {
        if (catParam) {
            setServiceCatFilter(catParam.toUpperCase())
        }
    }, [catParam])

    const userIdentifier = user?.email || user?.phone
    useEffect(() => {
        fetchAllData()
    }, [isLoggedIn, userIdentifier])

    const handleLogout = () => {
        logout()
        navigate("/")
    }

    useEffect(() => {
        if (user) {
            const subs = localStorage.getItem(`${storagePrefix}_subscribedExams`)
            const reads = localStorage.getItem(`${storagePrefix}_readNotifications`)
            const prefs = localStorage.getItem(`${storagePrefix}_notificationPrefs`)

            if (user.exam_preferences) {
                setSubscribedExams(user.exam_preferences)
                localStorage.setItem(`${storagePrefix}_subscribedExams`, JSON.stringify(user.exam_preferences))
            } else if (subs) {
                setSubscribedExams(JSON.parse(subs))
            } else {
                setSubscribedExams([])
            }

            if (reads) setReadNotifications(JSON.parse(reads))
            else setReadNotifications([])

            if (prefs) setNotificationPrefs(JSON.parse(prefs))

            setEditableProfile({
                name: user.name || "",
                phone: user.phone_number || user.phone || "",
                email: user.email || "",
                telegram_id: user.telegram_id || null,
                category: user.category || "General"
            })
        }
    }, [user, storagePrefix])

    const handleSaveExamSubscriptions = async (updatedList) => {
        setSubscribedExams(updatedList)
        localStorage.setItem(`${storagePrefix}_subscribedExams`, JSON.stringify(updatedList))
        if (isLoggedIn) {
            try {
                await api.updateStudentPreference(updatedList)
            } catch (err) {
                console.error("Failed to sync subscriptions to database", err)
            }
        }
    }

    const handleToggleExamSubscription = (examName) => {
        const list = subscribedExams.includes(examName)
            ? subscribedExams.filter(n => n !== examName)
            : [...subscribedExams, examName]
        handleSaveExamSubscriptions(list)
    }

    const handleMarkNotificationRead = (id) => {
        if (!readNotifications.includes(id)) {
            const list = [...readNotifications, id]
            setReadNotifications(list)
            localStorage.setItem(`${storagePrefix}_readNotifications`, JSON.stringify(list))
        }
    }

    const subNotifications = useMemo(() => {
        const combined = [
            ...announcements.map(ann => ({ ...ann, type: "announcement" })),
            ...broadcasts.map(b => ({
                id: `BC-${b.id}`,
                title: `Official Update: ${b.exam}`,
                content: b.message,
                created_at: b.sent_at,
                links: null,
                exam: b.exam,
                type: "broadcast"
            }))
        ]

        if (subscribedExams.length === 0) return []

        return combined.filter(ann => {
            if (ann.type === "broadcast") {
                return ann.exam === "ALL" || subscribedExams.some(e => e.toLowerCase() === ann.exam.toLowerCase())
            }
            return subscribedExams.some(exam => {
                const titleMatch = ann.title?.toLowerCase().includes(exam.toLowerCase())
                const contentMatch = ann.content?.toLowerCase().includes(exam.toLowerCase())
                return titleMatch || contentMatch
            })
        }).sort((a, b) => new Date(b.created_at || b.sent_at) - new Date(a.created_at || a.sent_at))
    }, [announcements, broadcasts, subscribedExams])

    const unreadCount = useMemo(() => {
        return subNotifications.filter(n => !readNotifications.includes(n.id)).length
    }, [subNotifications, readNotifications])

    const handleMarkAllNotificationsRead = () => {
        const allIds = subNotifications.map(ann => ann.id)
        setReadNotifications(allIds)
        localStorage.setItem(`${storagePrefix}_readNotifications`, JSON.stringify(allIds))
    }

    const formatTelegramMessage = (text) => {
        if (!text) return ""
        let formatted = text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")

        formatted = formatted.replace(/!\[(.*?)\]\((.*?)\)/g, "<div class='mt-2 mb-2 w-full max-w-sm'><img src='$2' alt='$1' class='w-full rounded-[16px] object-cover' /></div>")
        formatted = formatted.replace(/\[Image\]\((.*?)\)/gi, "<div class='mt-2 mb-2 w-full max-w-sm'><img src='$1' alt='Notification Image' class='w-full rounded-[16px] object-cover' /></div>")
        formatted = formatted.replace(/\[Image\]\s*(https?:\/\/[^\s<]+)/gi, "<div class='mt-2 mb-2 w-full max-w-sm'><img src='$1' alt='Notification Image' class='w-full rounded-[16px] object-cover' /></div>")
        formatted = formatted.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "<a href='$2' target='_blank' rel='noopener noreferrer' class='text-[var(--accent-primary)] hover:underline font-bold'>$1</a>")

        const parts = formatted.split(/(<[^>]+>)/g)
        for (let i = 0; i < parts.length; i++) {
            if (i % 2 === 0) {
                parts[i] = parts[i].replace(/(https?:\/\/[^\s<]+)/g, "<a href='$1' target='_blank' rel='noopener noreferrer' class='text-[var(--accent-primary)] hover:underline font-bold'>$1</a>")
            }
        }
        formatted = parts.join("")
        formatted = formatted.replace(/\*(.*?)\*/g, "<strong>$1</strong>")
        formatted = formatted.replace(/_(.*?)_/g, "<em>$1</em>")
        formatted = formatted.replace(/`(.*?)`/g, "<code class='bg-[var(--bg-recessed)] text-[var(--accent-primary)] px-1.5 py-0.5 rounded-md text-xs font-metric'>$1</code>")

        return <span dangerouslySetInnerHTML={{ __html: formatted }} />
    }

    const renderNotificationsPanel = () => {
        const visibleNotifications = subNotifications.slice(0, visibleCount)

        return (
            <DairyCard className="flex flex-col h-full p-5">
                <div className="flex items-center justify-between gap-3 pb-4">
                    <div className="flex items-center gap-2.5">
                        <Bell size={20} className="text-[var(--accent-primary)]" />
                        <h3 className="text-lg font-extrabold font-display">
                            {lang === "EN" ? "Notifications" : "सूचनाएँ"}
                        </h3>
                    </div>
                    <OrganicBadge tone="soft">{subNotifications.length}</OrganicBadge>
                </div>

                {subNotifications.length === 0 ? (
                    <div className="py-10 px-4 text-center space-y-2 my-auto">
                        <h4 className="text-sm font-bold text-[var(--text-primary)]">
                            {lang === "EN" ? "No Notifications" : "कोई सूचना नहीं"}
                        </h4>
                        <p className="font-hand text-lg text-[var(--accent-primary)]">
                            {lang === "EN" ? "You are all caught up!" : "आप सभी अपडेट हैं!"}
                        </p>
                    </div>
                ) : (
                    <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-hide">
                        {visibleNotifications.map((ann, idx) => (
                            <div
                                key={ann.id || idx}
                                onClick={() => handleMarkNotificationRead(ann.id)}
                                className="p-3.5 rounded-[18px] bg-[var(--bg-recessed)]/70 hover:bg-[var(--bg-recessed)] flex items-start gap-3 text-left cursor-pointer transition-colors"
                            >
                                <Pin size={16} className="text-[var(--accent-warm)] mt-0.5 shrink-0" />
                                <div className="text-xs font-semibold text-[var(--text-primary)] leading-relaxed w-full break-words whitespace-pre-wrap overflow-hidden">
                                    {formatTelegramMessage(ann.content)}
                                    {ann.links && (
                                        <div className="mt-1.5">
                                            <a
                                                href={ann.links}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1 font-bold"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                View Document
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}

                        {subNotifications.length > visibleCount && (
                            <div className="pt-2 flex justify-center">
                                <button
                                    onClick={() => setVisibleCount(prev => prev + 30)}
                                    className="organic-btn-secondary text-xs w-full"
                                >
                                    {lang === "EN" ? "Load More" : "और लोड करें"}
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </DairyCard>
        )
    }

    const handleSaveProfile = (e) => {
        e.preventDefault()
        localStorage.setItem(`${storagePrefix}_notificationPrefs`, JSON.stringify(notificationPrefs))
        const phone = user?.phone_number || user?.phone || ""
        if (phone) {
            localStorage.setItem(`category_${phone}`, editableProfile.category)
        }
        if (user) {
            user.category = editableProfile.category
            user.name = editableProfile.name
        }
        setProfileSavedMessage("Preferences and Profile settings updated successfully!")
        setTimeout(() => setProfileSavedMessage(""), 3000)
    }

    const handleAutoServiceRequest = (svc) => {
        setActiveServiceForForm(svc)
        setFormSuccessId("")
        setFormSubmitting(false)
        setCustomPhone(user?.phone || "")
    }

    const submitServiceRequestWithPhone = async (phoneVal) => {
        setFormSubmitting(true)
        try {
            let finalPhone = phoneVal.trim()
            if (!finalPhone) finalPhone = "WEB_ANONYMOUS"

            await api.publicLogIntent(
                activeServiceForForm.name,
                activeServiceForForm.categoryLabel || "Service Request",
                finalPhone
            )

            const reqId = `REQ-${Math.floor(100000 + Math.random() * 900000)}`
            setFormSuccessId(reqId)

            const textMsg = `Hello Krishna Emitra! I have requested the service: *${activeServiceForForm.name}* (Category: *${activeServiceForForm.categoryLabel || "Service Request"}*) via the web portal. Prefilled Contact: ${finalPhone !== "WEB_ANONYMOUS" ? finalPhone : "Not Provided"}.`
            const waUrl = `https://wa.me/${config.whatsapp_number || "916377964293"}?text=${encodeURIComponent(textMsg)}`

            setTimeout(() => {
                window.open(waUrl, "_blank")
            }, 1500)

            fetchAllData(true)
        } catch (err) {
            alert("Error logging filing request: " + err.message)
            setActiveServiceForForm(null)
        } finally {
            setFormSubmitting(false)
        }
    }

    const handleNeetCounsellingSubmit = async (e) => {
        e.preventDefault()
        if (!neetRank.trim()) return alert("Please enter your NEET rank")
        if (!neetPhone.trim() || !/^[6-9]\d{9}$/.test(neetPhone)) return alert("Please enter a valid 10-digit number")

        setNeetFormSubmitted(true)
        try {
            await api.publicLogIntent(
                `NEET Choice-Filling Counselling (Rank: ${neetRank}, Cat: ${neetCategory})`,
                "Counselling Hub",
                neetPhone
            )
            setTimeout(() => {
                const textMsg = `Hello! I requested Rajasthan NEET choice filling guidance. Details:\nRank: ${neetRank}\nCategory: ${neetCategory}`
                window.open(`https://wa.me/${config.whatsapp_number || "916377964293"}?text=${encodeURIComponent(textMsg)}`, "_blank")
            }, 1000)
            fetchAllData(true)
        } catch {}
    }

    const triggerSignIn = () => setShowLoginModal(true)

    const statsProgress = useMemo(() => {
        const total = history.length
        const active = history.filter(item => ["pending", "processing"].includes(item.status)).length
        const completed = history.filter(item => item.status === "completed").length
        const actionRequired = history.filter(item => item.remarks && item.status !== "completed").length
        return { total, active, completed, actionRequired }
    }, [history])

    const filteredExamsList = useMemo(() => {
        return exams.filter(ex => {
            const matchesSearch = ex.name.toLowerCase().includes(examSearch.toLowerCase())
            if (examCategoryFilter === "ALL") return matchesSearch
            return matchesSearch && (ex.category || "UG").toUpperCase() === examCategoryFilter.toUpperCase()
        })
    }, [exams, examSearch, examCategoryFilter])

    const flatServicesList = useMemo(() => {
        const list = []
        Object.entries(services).forEach(([catKey, cat]) => {
            cat.services?.forEach(s => {
                if (serviceCatFilter === "ALL" || catKey === serviceCatFilter) {
                    list.push({ ...s, categoryKey: catKey, categoryLabel: cat.label })
                }
            })
        })
        return list.filter(s => s.name.toLowerCase().includes(serviceSearch.toLowerCase()))
    }, [services, serviceCatFilter, serviceSearch])

    const navigationItems = [
        { id: "dashboard", label: "Dashboard", labelHi: "डैशबोर्ड", icon: LayoutDashboard },
        { id: "services", label: "Browse Services", labelHi: "सरकारी सेवाएँ", icon: ClipboardList },
        { id: "exams", label: "Exam Alerts", labelHi: "परीक्षा अलर्ट", icon: Award },
        { id: "status", label: "Application Status", labelHi: "आवेदन स्थिति", icon: CheckCircle2 },
        { id: "notifications", label: "Notifications", labelHi: "सूचनाएँ", icon: Bell },
        { id: "neet", label: "NEET Counselling", labelHi: "नीट काउंसलिंग", icon: BookOpen },
        { id: "profile", label: "Profile Settings", labelHi: "प्रोफ़ाइल", icon: Settings },
        { id: "about", label: "About Us", labelHi: "हमारे बारे में", icon: ShieldCheck }
    ]

    return (
        <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)] relative w-full pb-28 lg:pb-0 overflow-x-clip">
            <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
            <OnboardingModal isOpen={needsOnboarding} exams={exams} />

            {/* ── DESKTOP TONAL SIDEBAR ── */}
            <aside className="w-[276px] hidden lg:flex flex-col sticky top-0 h-screen shrink-0 z-20 p-4 gap-4">
                <DairyCard className="flex flex-col h-full p-4 gap-4">
                    <div className="flex items-center gap-3 px-2 py-1 cursor-pointer" onClick={() => setActiveTab("dashboard")}>
                        <Logo className="w-10 h-10 rounded-full" />
                        <div className="leading-tight text-left">
                            <span className="font-extrabold text-base tracking-tight block font-display">Krishna Emitra</span>
                            <span className="font-hand text-base text-[var(--accent-primary)] block">
                                {lang === "EN" ? "student portal" : "कृष्णा ई-मित्र"}
                            </span>
                        </div>
                    </div>

                    {isLoggedIn && (
                        <div className="bg-[var(--bg-recessed)] rounded-[20px] p-4 text-center space-y-1.5">
                            <div className="w-12 h-12 mx-auto rounded-full bg-[var(--accent-primary)] text-[var(--accent-cta-text)] flex items-center justify-center text-lg font-extrabold overflow-hidden">
                                {user?.imageUrl ? (
                                    <img src={user.imageUrl} alt={user.name} className="w-full h-full object-cover" />
                                ) : (
                                    <span>{user?.name?.charAt(0).toUpperCase()}</span>
                                )}
                            </div>
                            <h4 className="text-sm font-extrabold font-display leading-tight">{user?.name}</h4>
                            <p className="text-xs font-metric text-[var(--text-muted)] select-all">
                                ID: {user?.telegram_id || "N/A"}
                            </p>
                        </div>
                    )}

                    <nav className="flex-1 space-y-1.5 overflow-y-auto scrollbar-hide">
                        {navigationItems.map((item) => {
                            const Icon = item.icon
                            const isActive = activeTab === item.id
                            if (!isLoggedIn && ["profile"].includes(item.id)) return null

                            return (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        setActiveTab(item.id)
                                        setActiveExamForTimeline(null)
                                    }}
                                    className={`w-full min-h-[48px] flex items-center gap-3 px-4 rounded-[18px] text-sm font-bold transition-all cursor-pointer border-0 ${
                                        isActive
                                            ? "bg-[var(--accent-primary)] text-[var(--accent-cta-text)]"
                                            : "bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-recessed)]"
                                    }`}
                                >
                                    <Icon size={20} strokeWidth={isActive ? 2.4 : 2} />
                                    <span className="flex-1 text-left">
                                        {lang === "EN" ? item.label : item.labelHi}
                                    </span>
                                    {!isActive && <ChevronRight size={16} className="opacity-40" />}
                                </button>
                            )
                        })}
                    </nav>

                    <div className="pt-2">
                        {isLoggedIn ? (
                            <button
                                onClick={handleLogout}
                                className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-[18px] bg-[var(--danger-soft)] text-[var(--danger)] text-sm font-bold border-0 cursor-pointer transition-transform active:scale-98"
                            >
                                <LogOut size={18} />
                                <span>{lang === "EN" ? "Sign Out" : "लॉगआउट"}</span>
                            </button>
                        ) : (
                            <button onClick={triggerSignIn} className="organic-btn-primary w-full text-sm">
                                <User size={18} />
                                <span>{lang === "EN" ? "Student Login" : "छात्र लॉगिन"}</span>
                            </button>
                        )}
                    </div>
                </DairyCard>
            </aside>

            {/* ── MAIN PORTAL CANVAS ── */}
            <div className="flex-1 min-w-0 flex flex-col relative z-10">
                {/* Floating Pill Top Header */}
                <div className="sticky top-3 z-30 px-4 sm:px-6 pt-3">
                    <header className="floating-dock h-[68px] px-4 sm:px-6 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <Logo className="w-9 h-9 rounded-full lg:hidden cursor-pointer" onClick={() => setActiveTab("dashboard")} />
                            <h2 className="text-lg sm:text-xl font-extrabold font-display tracking-tight">
                                {lang === "EN"
                                    ? navigationItems.find(i => i.id === activeTab)?.label
                                    : navigationItems.find(i => i.id === activeTab)?.labelHi}
                            </h2>
                        </div>

                        <div className="flex items-center gap-2">
                            {isLoggedIn && (
                                <button
                                    onClick={() => setActiveTab("notifications")}
                                    className="w-12 h-12 rounded-full bg-[var(--bg-recessed)] text-[var(--text-primary)] flex items-center justify-center relative border-0 cursor-pointer"
                                    aria-label="Notifications"
                                >
                                    <Bell size={20} />
                                    {unreadCount > 0 && (
                                        <span className="absolute top-1.5 right-1.5 w-5 h-5 bg-[var(--danger)] text-white rounded-full text-[10px] font-bold font-metric flex items-center justify-center">
                                            {unreadCount}
                                        </span>
                                    )}
                                </button>
                            )}

                            <button
                                onClick={() => fetchAllData(true)}
                                disabled={refreshing}
                                className="w-12 h-12 rounded-full bg-[var(--bg-recessed)] text-[var(--text-primary)] flex items-center justify-center border-0 cursor-pointer"
                                aria-label="Refresh"
                            >
                                <RefreshCw size={18} className={refreshing ? "animate-spin text-[var(--accent-primary)]" : ""} />
                            </button>

                            <ThemeToggle />

                            <button
                                onClick={toggleLanguage}
                                className="organic-pill bg-[var(--bg-recessed)] text-[var(--text-primary)] px-4 text-xs font-bold"
                            >
                                <Globe size={18} className="text-[var(--accent-primary)]" />
                                <span className="hidden sm:inline">{lang === "EN" ? "हिन्दी" : "English"}</span>
                                <span className="sm:hidden">{lang === "EN" ? "HI" : "EN"}</span>
                            </button>
                        </div>
                    </header>
                </div>

                {/* ── MOBILE FLOATING PILL NAVIGATION DOCK ── */}
                <nav className="lg:hidden fixed bottom-4 left-4 right-4 z-50 floating-dock px-2 py-2 flex items-center justify-around">
                    {[
                        { id: "dashboard", icon: LayoutDashboard, label: lang === "EN" ? "Home" : "होम" },
                        { id: "services", icon: ClipboardList, label: lang === "EN" ? "Services" : "सेवाएँ" },
                        { id: "exams", icon: Award, label: lang === "EN" ? "Exams" : "परीक्षा" },
                        { id: "status", icon: CheckCircle2, label: lang === "EN" ? "Status" : "स्थिति" }
                    ].map(item => {
                        const Icon = item.icon
                        const isActive = activeTab === item.id
                        return (
                            <button
                                key={item.id}
                                onClick={() => {
                                    setActiveTab(item.id)
                                    setActiveExamForTimeline(null)
                                    setIsMoreSheetOpen(false)
                                }}
                                className={`flex flex-col items-center justify-center flex-1 min-h-[48px] py-1 rounded-full border-0 bg-transparent cursor-pointer transition-all ${
                                    isActive ? "text-[var(--accent-primary)]" : "text-[var(--text-muted)]"
                                }`}
                            >
                                <div className={`px-3.5 py-1.5 rounded-full transition-colors ${isActive ? "bg-[var(--accent-primary)]/14" : "bg-transparent"}`}>
                                    <Icon size={20} strokeWidth={isActive ? 2.4 : 1.9} />
                                </div>
                                <span className="text-[10px] font-bold mt-0.5">{item.label}</span>
                            </button>
                        )
                    })}

                    <button
                        onClick={() => setIsMoreSheetOpen(!isMoreSheetOpen)}
                        className={`flex flex-col items-center justify-center flex-1 min-h-[48px] py-1 rounded-full border-0 bg-transparent cursor-pointer transition-all ${
                            ["notifications", "neet", "about", "profile"].includes(activeTab)
                                ? "text-[var(--accent-primary)]"
                                : "text-[var(--text-muted)]"
                        }`}
                    >
                        <div className={`px-3.5 py-1.5 rounded-full transition-colors ${
                            ["notifications", "neet", "about", "profile"].includes(activeTab) ? "bg-[var(--accent-primary)]/14" : "bg-transparent"
                        }`}>
                            <MoreHorizontal size={20} />
                        </div>
                        <span className="text-[10px] font-bold mt-0.5">{lang === "EN" ? "More" : "और"}</span>
                    </button>
                </nav>

                {/* ── MORE SHEET OVERLAY ── */}
                <AnimatePresence>
                    {isMoreSheetOpen && (
                        <>
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="lg:hidden fixed inset-0 bg-black/45 backdrop-blur-sm z-[55]"
                                onClick={() => setIsMoreSheetOpen(false)}
                            />
                            <motion.div
                                initial={{ y: "100%" }}
                                animate={{ y: 0 }}
                                exit={{ y: "100%" }}
                                transition={{ type: "spring", damping: 28, stiffness: 350 }}
                                className="lg:hidden fixed bottom-0 left-0 right-0 z-[60] bg-[var(--bg-surface)] rounded-t-[28px] shadow-[var(--shadow-dock)] p-6 pb-8 space-y-5"
                            >
                                <div className="w-12 h-1.5 bg-[var(--bg-recessed)] rounded-full mx-auto" />

                                <div className="grid grid-cols-4 gap-3">
                                    {[
                                        { id: "profile", icon: User, label: lang === "EN" ? "Profile" : "प्रोफ़ाइल" },
                                        { id: "notifications", icon: Bell, label: lang === "EN" ? "Alerts" : "सूचनाएँ" },
                                        { id: "neet", icon: BookOpen, label: lang === "EN" ? "NEET" : "नीट" },
                                        { id: "about", icon: ShieldCheck, label: lang === "EN" ? "About" : "हमारे बारे में" }
                                    ].map(item => {
                                        const Icon = item.icon
                                        const isActive = activeTab === item.id
                                        return (
                                            <button
                                                key={item.id}
                                                onClick={() => {
                                                    setActiveTab(item.id)
                                                    setActiveExamForTimeline(null)
                                                    setIsMoreSheetOpen(false)
                                                }}
                                                className={`flex flex-col items-center justify-center gap-2 min-h-[76px] rounded-[20px] border-0 cursor-pointer transition-all ${
                                                    isActive
                                                        ? "bg-[var(--accent-primary)] text-[var(--accent-cta-text)]"
                                                        : "bg-[var(--bg-recessed)] text-[var(--text-primary)]"
                                                }`}
                                            >
                                                <Icon size={22} />
                                                <span className="text-xs font-bold">{item.label}</span>
                                            </button>
                                        )
                                    })}
                                </div>

                                <div className="flex items-center justify-between gap-3">
                                    {isLoggedIn ? (
                                        <button
                                            onClick={() => { handleLogout(); setIsMoreSheetOpen(false) }}
                                            className="organic-btn-secondary flex-1 text-[var(--danger)] bg-[var(--danger-soft)]"
                                        >
                                            <LogOut size={18} />
                                            <span>{lang === "EN" ? "Sign Out" : "लॉगआउट"}</span>
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => { triggerSignIn(); setIsMoreSheetOpen(false) }}
                                            className="organic-btn-primary flex-1"
                                        >
                                            <User size={18} />
                                            <span>{lang === "EN" ? "Sign In" : "लॉगिन"}</span>
                                        </button>
                                    )}
                                    <button
                                        onClick={() => setIsMoreSheetOpen(false)}
                                        className="w-12 h-12 rounded-full bg-[var(--bg-recessed)] text-[var(--text-primary)] flex items-center justify-center border-0 cursor-pointer"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>

                {/* ── CONTENT + RIGHT PANEL ── */}
                <div className="flex flex-1 w-full items-start gap-5 px-4 sm:px-6 py-5">
                    <main className="flex-1 min-w-0 max-w-[1060px] mx-auto w-full">
                        {loading ? (
                            activeTab === "services" ? <ServicesSkeleton /> :
                            activeTab === "exams" ? <ExamsSkeleton /> :
                            activeTab === "status" ? <StatusSkeleton /> :
                            activeTab === "notifications" ? <NotificationsSkeleton /> :
                            activeTab === "profile" ? <ProfileSkeleton /> :
                            activeTab === "about" ? <AboutSkeleton /> :
                            <DashboardSkeleton />
                        ) : (
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeTab}
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                                    className="space-y-6"
                                >
                                    {activeTab === "dashboard" && (
                                        !isLoaded ? (
                                            <DashboardSkeleton />
                                        ) : !isLoggedIn ? (
                                            isAdmin ? <Navigate to="/admin" replace /> : <Navigate to="/" replace />
                                        ) : (
                                            <DashboardTab
                                                user={user}
                                                statsProgress={statsProgress}
                                                setActiveTab={setActiveTab}
                                                subscribedExams={subscribedExams}
                                                exams={exams}
                                                config={config}
                                                setActiveExamForTimeline={setActiveExamForTimeline}
                                                setWizardExamName={setWizardExamName}
                                                setIsWizardOpen={setIsWizardOpen}
                                                triggerSignIn={triggerSignIn}
                                                lang={lang}
                                                subNotifications={subNotifications}
                                                history={history}
                                            />
                                        )
                                    )}

                                    {activeTab === "services" && (
                                        <ServicesTab
                                            lang={lang}
                                            services={services}
                                            flatServicesList={flatServicesList}
                                            serviceSearch={serviceSearch}
                                            setServiceSearch={setServiceSearch}
                                            handleAutoServiceRequest={handleAutoServiceRequest}
                                        />
                                    )}

                                    {activeTab === "exams" && (
                                        <ExamsTab
                                            activeExamForTimeline={activeExamForTimeline}
                                            setActiveExamForTimeline={setActiveExamForTimeline}
                                            subscribedExams={subscribedExams}
                                            handleToggleExamSubscription={handleToggleExamSubscription}
                                            examSearch={examSearch}
                                            setExamSearch={setExamSearch}
                                            examCategoryFilter={examCategoryFilter}
                                            setExamCategoryFilter={setExamCategoryFilter}
                                            filteredExamsList={filteredExamsList}
                                            isLoggedIn={isLoggedIn}
                                            triggerSignIn={triggerSignIn}
                                            setWizardExamName={setWizardExamName}
                                            setIsWizardOpen={setIsWizardOpen}
                                            config={config}
                                            handleSaveExamSubscriptions={handleSaveExamSubscriptions}
                                            exams={exams}
                                        />
                                    )}

                                    {activeTab === "neet" && (
                                        <NeetCounsellingTab
                                            lang={lang}
                                            neetFormSubmitted={neetFormSubmitted}
                                            setNeetFormSubmitted={setNeetFormSubmitted}
                                            neetRank={neetRank}
                                            setNeetRank={setNeetRank}
                                            neetCategory={neetCategory}
                                            setNeetCategory={setNeetCategory}
                                            neetPhone={neetPhone}
                                            setNeetPhone={setNeetPhone}
                                            handleNeetCounsellingSubmit={handleNeetCounsellingSubmit}
                                        />
                                    )}

                                    {activeTab === "profile" && isLoggedIn && (
                                        <ProfileTab
                                            lang={lang}
                                            profileSavedMessage={profileSavedMessage}
                                            editableProfile={editableProfile}
                                            setEditableProfile={setEditableProfile}
                                            notificationPrefs={notificationPrefs}
                                            setNotificationPrefs={setNotificationPrefs}
                                            handleSaveProfile={handleSaveProfile}
                                            onLinkTelegram={() => setShowLoginModal(true)}
                                        />
                                    )}

                                    {activeTab === "about" && <AboutUsTab lang={lang} config={config} />}

                                    {activeTab === "status" && (
                                        <StatusTab
                                            history={history}
                                            isLoggedIn={isLoggedIn}
                                            triggerSignIn={triggerSignIn}
                                            lang={lang}
                                            statsProgress={statsProgress}
                                            subscribedExams={subscribedExams}
                                            setActiveTab={setActiveTab}
                                        />
                                    )}

                                    {activeTab === "notifications" && (
                                        <NotificationsTab
                                            notifications={subNotifications}
                                            formatMessage={formatTelegramMessage}
                                            onMarkRead={handleMarkNotificationRead}
                                            readIds={readNotifications}
                                            onMarkAllRead={handleMarkAllNotificationsRead}
                                            lang={lang}
                                        />
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        )}
                    </main>

                    {!loading && (
                        <aside className="hidden xl:block w-[320px] shrink-0 sticky top-[96px] max-h-[calc(100vh-116px)]">
                            {renderNotificationsPanel()}
                        </aside>
                    )}
                </div>
            </div>

            {/* ── EXAM WIZARD MODAL ── */}
            <ExamFormWizard
                isOpen={isWizardOpen}
                onClose={() => {
                    setIsWizardOpen(false)
                    fetchAllData(true)
                }}
                examName={wizardExamName}
                config={config}
                exams={exams}
            />

            {/* ── SERVICE REQUEST SUBMISSION MODAL ── */}
            <AnimatePresence>
                {activeServiceForForm && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/45 backdrop-blur-sm"
                            onClick={() => setActiveServiceForForm(null)}
                        />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.97, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.97, y: 10 }}
                            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                            className="bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-[28px] max-w-md w-full shadow-[var(--shadow-dock)] p-6 sm:p-8 space-y-5 z-10"
                        >
                            <div className="flex justify-between items-start gap-3">
                                <div className="space-y-1.5">
                                    <OrganicBadge tone="soft">{activeServiceForForm.categoryLabel}</OrganicBadge>
                                    <h3 className="text-xl font-extrabold font-display">{activeServiceForForm.name}</h3>
                                </div>
                                <button
                                    onClick={() => setActiveServiceForForm(null)}
                                    className="w-12 h-12 rounded-full bg-[var(--bg-recessed)] text-[var(--text-muted)] flex items-center justify-center border-0 cursor-pointer shrink-0"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {formSubmitting ? (
                                <div className="p-6 text-center space-y-3">
                                    <Loader2 size={32} className="mx-auto text-[var(--accent-primary)] animate-spin" />
                                    <h4 className="text-base font-extrabold font-display">Logging Your Request...</h4>
                                </div>
                            ) : formSuccessId ? (
                                <div className="py-4 text-center space-y-5">
                                    <div className="w-16 h-16 bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center rounded-[22px] mx-auto">
                                        <CheckCircle2 size={32} />
                                    </div>
                                    <h4 className="text-lg font-extrabold text-[var(--accent-primary)] font-display">Request Logged!</h4>
                                    <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                                        Your request for <span className="font-bold text-[var(--text-primary)]">{activeServiceForForm.name}</span> is logged. Redirecting to WhatsApp...
                                    </p>

                                    <div className="space-y-2.5">
                                        <a
                                            href={`https://wa.me/${config.whatsapp_number || "916377964293"}?text=${encodeURIComponent(`Hello Krishna Emitra! I have requested the service: *${activeServiceForForm.name}* (Category: *${activeServiceForForm.categoryLabel || "Service Request"}*) via the web portal. Prefilled Contact: ${customPhone.trim() || "Not Provided"}.`)}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="organic-btn-primary w-full no-underline"
                                        >
                                            <MessageSquare size={18} />
                                            <span>Open WhatsApp Chat</span>
                                        </a>
                                        <button onClick={() => setActiveServiceForForm(null)} className="organic-btn-secondary w-full">
                                            Close Window
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4 text-left">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-[var(--text-muted)]">Contact Number (Optional)</label>
                                        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                                            Provide your mobile number if you want the operator to contact you directly regarding this request.
                                        </p>
                                    </div>

                                    <input
                                        type="text"
                                        value={customPhone}
                                        onChange={e => setCustomPhone(e.target.value)}
                                        placeholder="Enter mobile number (optional)"
                                        className="organic-input w-full text-sm font-metric"
                                    />

                                    <div className="flex gap-2.5 pt-1">
                                        <button
                                            onClick={() => submitServiceRequestWithPhone(customPhone)}
                                            className="organic-btn-primary flex-1"
                                        >
                                            Proceed to WhatsApp
                                        </button>
                                        <button
                                            onClick={() => setActiveServiceForForm(null)}
                                            className="organic-btn-secondary"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    )
}
