import { useState, useMemo, useEffect, useRef } from "react"
import { Search, CheckCircle2, Calendar, Bell, ArrowRight } from "lucide-react"
import Fuse from "fuse.js"
import { DairyCard, OrganicBadge } from "../common/OrganicUI"

export default function ExamsTab({
    subscribedExams,
    handleToggleExamSubscription,
    examSearch,
    setExamSearch,
    filteredExamsList,
    triggerSignIn,
    setWizardExamName,
    setIsWizardOpen,
    isLoggedIn
}) {
    const [activeFilter, setActiveFilter] = useState("ALL")
    const [tabMode, setTabMode] = useState("upcoming")
    const inputRef = useRef(null)

    const filterChips = ["ALL", "UG", "GOVT JOB", "MEDICAL", "ENGINEERING"]

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "/" && document.activeElement !== inputRef.current) {
                const activeTag = document.activeElement?.tagName
                if (!["INPUT", "TEXTAREA", "SELECT"].includes(activeTag)) {
                    e.preventDefault()
                    inputRef.current?.focus()
                }
            }
        }
        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [])

    const fuse = useMemo(() => {
        return new Fuse(filteredExamsList, {
            keys: ["name", "category"],
            threshold: 0.35,
        })
    }, [filteredExamsList])

    const displayedExams = useMemo(() => {
        let list = filteredExamsList
        if (examSearch.trim()) {
            list = fuse.search(examSearch).map(res => res.item)
        }
        return list.filter(ex => {
            const cat = (ex.category || "UG").toUpperCase()
            if (activeFilter === "ALL") return true
            if (activeFilter === "GOVT JOB" && cat.includes("GOVT")) return true
            return cat === activeFilter
        })
    }, [filteredExamsList, examSearch, activeFilter, fuse])

    const upcomingExams = useMemo(() => {
        const today = new Date().setHours(0, 0, 0, 0)
        return displayedExams.filter(ex => ex.end_date && new Date(ex.end_date) >= new Date(today))
    }, [displayedExams])

    const examsToRender = tabMode === "upcoming" ? upcomingExams : displayedExams

    return (
        <div className="animate-organic-in text-left pb-24 space-y-5">
            <div className="relative w-full">
                <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                    ref={inputRef}
                    type="text"
                    value={examSearch}
                    onChange={e => setExamSearch(e.target.value)}
                    placeholder="Search exams... (press /)"
                    className="organic-input w-full pl-12 pr-14 text-sm"
                />
                <span className="hidden sm:inline-block absolute right-4 top-1/2 -translate-y-1/2 font-metric text-xs px-2 py-0.5 rounded-full bg-[var(--bg-surface)] text-[var(--text-muted)]">
                    /
                </span>
            </div>

            {/* Pill Segmented Control */}
            <div className="flex gap-2 p-1.5 bg-[var(--bg-recessed)] rounded-full">
                <button
                    onClick={() => setTabMode("upcoming")}
                    className={`flex-1 min-h-[44px] flex items-center justify-center gap-2 rounded-full text-xs font-bold border-0 cursor-pointer transition-all ${
                        tabMode === "upcoming"
                            ? "bg-[var(--accent-primary)] text-[var(--accent-cta-text)]"
                            : "bg-transparent text-[var(--text-muted)]"
                    }`}
                >
                    <Calendar size={16} />
                    <span>Upcoming Exams</span>
                </button>
                <button
                    onClick={() => setTabMode("all")}
                    className={`flex-1 min-h-[44px] flex items-center justify-center gap-2 rounded-full text-xs font-bold border-0 cursor-pointer transition-all ${
                        tabMode === "all"
                            ? "bg-[var(--accent-primary)] text-[var(--accent-cta-text)]"
                            : "bg-transparent text-[var(--text-muted)]"
                    }`}
                >
                    <Bell size={16} />
                    <span>All Exam Alerts</span>
                </button>
            </div>

            {/* Filter Chips */}
            <div className="flex flex-wrap gap-2">
                {filterChips.map(chip => (
                    <button
                        key={chip}
                        onClick={() => setActiveFilter(chip)}
                        className={`organic-pill text-xs px-4 ${
                            activeFilter === chip
                                ? "bg-[var(--accent-primary)] text-[var(--accent-cta-text)]"
                                : "bg-[var(--bg-recessed)] text-[var(--text-muted)]"
                        }`}
                    >
                        {chip}
                    </button>
                ))}
            </div>

            {/* Exam List */}
            {examsToRender.length === 0 ? (
                <DairyCard className="text-center py-12">
                    <p className="text-sm font-semibold text-[var(--text-muted)]">
                        {tabMode === "upcoming" ? "No upcoming exams found in this category." : "No exams found for this category."}
                    </p>
                </DairyCard>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {examsToRender.map((ex, idx) => {
                        const isSubscribed = subscribedExams.includes(ex.name)
                        return (
                            <DairyCard key={ex.id || idx} className="flex flex-col justify-between gap-4 p-5">
                                <div className="flex justify-between items-start gap-3">
                                    <div>
                                        <h4 className="text-base font-extrabold font-display leading-snug">{ex.name}</h4>
                                        <OrganicBadge tone="recessed" className="mt-2">{ex.category || "UG"}</OrganicBadge>
                                    </div>
                                    {isSubscribed && (
                                        <OrganicBadge tone="soft">
                                            <CheckCircle2 size={14} />
                                            <span>Subscribed</span>
                                        </OrganicBadge>
                                    )}
                                </div>

                                <div className="flex flex-wrap items-center gap-5">
                                    {ex.exam_date && (
                                        <div>
                                            <p className="text-[11px] font-bold text-[var(--text-muted)]">Exam Date</p>
                                            <p className="font-metric text-sm font-bold">
                                                {new Date(ex.exam_date).toLocaleDateString("en-IN")}
                                            </p>
                                        </div>
                                    )}
                                    {ex.end_date && (
                                        <div>
                                            <p className="text-[11px] font-bold text-[var(--accent-warm)]">Last Date</p>
                                            <p className="font-metric text-sm font-bold text-[var(--accent-warm)]">
                                                {new Date(ex.end_date).toLocaleDateString("en-IN")}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center gap-2.5 pt-1">
                                    <button
                                        onClick={() => {
                                            if (!isLoggedIn) triggerSignIn()
                                            else {
                                                setWizardExamName(ex.name)
                                                setIsWizardOpen(true)
                                            }
                                        }}
                                        className="organic-btn-primary flex-1 text-xs min-h-[46px]"
                                    >
                                        <span>Fill Form</span>
                                        <ArrowRight size={16} />
                                    </button>
                                    <button
                                        onClick={() => handleToggleExamSubscription(ex.name)}
                                        className={`organic-btn-secondary text-xs min-h-[46px] px-4 ${
                                            isSubscribed ? "bg-[var(--accent-soft)] text-[var(--accent-primary)]" : ""
                                        }`}
                                    >
                                        <Bell size={16} />
                                        <span>{isSubscribed ? "Alert On" : "Get Alerts"}</span>
                                    </button>
                                </div>
                            </DairyCard>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
