import { useState, useEffect, useMemo, useRef } from "react"
import { motion, AnimatePresence } from "motion/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"
import { useNavigate } from "react-router-dom"
import { ServiceCardSkeleton, AnnouncementSkeleton } from "../../components/common/Skeleton"
import LoginModal from "../../components/student/LoginModal"
import {
    Send, Clock, Bell, Globe, ExternalLink,
    ChevronDown, Check, LogOut, User, Search,
    X, Loader2, ArrowRight, Shield, MessageSquare, ClipboardCheck,
    Files, HelpCircle, Menu, ChevronUp, MapPin, Phone, Mail, Calendar
} from "lucide-react"
import { useLanguage } from "../../context/LanguageContext"
import { useAuth } from "../../context/AuthContext"
import { useTheme } from "../../context/ThemeContext"
import * as api from "../../api"
import Logo from "../../components/common/Logo"
import GradientASCII from "../../components/common/GradientASCII"
import HoloCard from "../../components/common/HoloCard"
import TextLoop from "../../components/common/TextLoop"
import Grainient from "../../components/common/Grainient"
import ReflectiveCard from "../../components/common/ReflectiveCard"
import PixelBlast from "../../components/common/PixelBlast"
import { DairyCard, SquigglyArrow, OrganicBadge, ThemeToggle } from "../../components/common/OrganicUI"

gsap.registerPlugin(ScrollTrigger, useGSAP)

const formatTelegramMessage = (text) => {
    if (!text) return "";
    let formatted = text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    formatted = formatted.replace(/\*(.*?)\*/g, "<strong>$1</strong>");
    formatted = formatted.replace(/_(.*?)_/g, "<em>$1</em>");
    formatted = formatted.replace(/`(.*?)`/g, "<code class='bg-[var(--bg-recessed)] text-[var(--accent-primary)] px-1.5 py-0.5 rounded-md text-xs font-metric'>$1</code>");

    return <span dangerouslySetInnerHTML={{ __html: formatted }} />;
}

export default function Landing() {
    const navigate = useNavigate()
    const [showLoginModal, setShowLoginModal] = useState(false)
    const [showMobileMenu, setShowMobileMenu] = useState(false)
    const [showScrollTop, setShowScrollTop] = useState(false)
    const [isCondensed, setIsCondensed] = useState(false)
    const [activeSection, setActiveSection] = useState("hero-section")
    const { lang, toggleLanguage } = useLanguage()
    const { user, isLoggedIn, logout } = useAuth()
    const { isDark } = useTheme()

    const [services, setServices] = useState({})
    const [exams, setExams] = useState([])
    const [announcements, setAnnouncements] = useState([])
    const [config, setConfig] = useState({})
    const [loading, setLoading] = useState(true)

    const [step1Done, setStep1Done] = useState(() => localStorage.getItem("emitra_step1_wa") === "true")
    const [step2Done, setStep2Done] = useState(() => localStorage.getItem("emitra_step2_tg") === "true")
    const [activeStep, setActiveStep] = useState(() => {
        if (!localStorage.getItem("emitra_step1_wa")) return 1
        if (!localStorage.getItem("emitra_step2_tg")) return 2
        return 3
    })

    const [searchQuery, setSearchQuery] = useState("")
    const [filterCategory, setFilterCategory] = useState("ALL")
    const [serviceSearch, setServiceSearch] = useState("")
    const [serviceCatFilter, setServiceCatFilter] = useState("ALL")
    const [expandedFaq, setExpandedFaq] = useState(null)

    const [showSearchDropdown, setShowSearchDropdown] = useState(false)
    const [focusedSearchIndex, setFocusedSearchIndex] = useState(-1)

    const autocompleteSuggestions = useMemo(() => {
        if (!serviceSearch.trim()) return []
        const suggestions = []
        Object.entries(services).forEach(([catKey, cat]) => {
            const isVisible = serviceCatFilter === "ALL" || serviceCatFilter === catKey
            if (!isVisible) return
            ;(cat.services || []).forEach(s => {
                if (
                    s.name.toLowerCase().includes(serviceSearch.toLowerCase()) ||
                    (s.description && s.description.toLowerCase().includes(serviceSearch.toLowerCase()))
                ) {
                    suggestions.push(s)
                }
            })
        })
        return suggestions.slice(0, 8)
    }, [services, serviceSearch, serviceCatFilter])

    const [showRequestModal, setShowRequestModal] = useState(false)
    const [requestModalSvc, setRequestModalSvc] = useState(null)
    const [requestModalCatKey, setRequestModalCatKey] = useState("")
    const [requestModalCatLabel, setRequestModalCatLabel] = useState("")
    const [customerName, setCustomerName] = useState("")
    const [customerPhone, setCustomerPhone] = useState("")
    const [isSubmittingRequest, setIsSubmittingRequest] = useState(false)

    const hasMatchingServices = useMemo(() => {
        return Object.entries(services).some(([catKey, cat]) => {
            const isVisible = serviceCatFilter === "ALL" || serviceCatFilter === catKey
            if (!isVisible) return false
            return (cat.services || []).some(s =>
                s.name.toLowerCase().includes(serviceSearch.toLowerCase()) ||
                (s.description && s.description.toLowerCase().includes(serviceSearch.toLowerCase()))
            )
        })
    }, [services, serviceSearch, serviceCatFilter])

    useEffect(() => {
        const fetchLandingData = async () => {
            try {
                const [servicesRes, examsRes, announcementsRes, configRes] = await Promise.all([
                    api.getPublicServices(),
                    api.getPublicExams(),
                    api.getPublicAnnouncements(),
                    api.getPublicConfig()
                ])
                setServices(servicesRes.services || {})
                setExams(examsRes.exams || [])
                setAnnouncements(announcementsRes.announcements || [])
                setConfig(configRes.config || {})
            } catch (err) {
                console.error("Failed to load landing data", err)
            } finally {
                setLoading(false)
            }
        }
        fetchLandingData()
    }, [])

    useEffect(() => {
        const sectionIds = ["hero-section", "onboarding-section", "services-section", "updates-section", "faq-section"]
        let rafId = null
        const updateOnScroll = () => {
            rafId = null
            const y = window.scrollY
            setShowScrollTop(y > 400)
            setIsCondensed(y > 48)

            let current = "hero-section"
            for (const id of sectionIds) {
                const el = document.getElementById(id)
                if (el) {
                    const rect = el.getBoundingClientRect()
                    if (rect.top <= 140) current = id
                }
            }
            setActiveSection(current)
        }
        const handleScroll = () => {
            if (rafId !== null) return
            rafId = window.requestAnimationFrame(updateOnScroll)
        }
        updateOnScroll()
        window.addEventListener("scroll", handleScroll, { passive: true })
        return () => {
            window.removeEventListener("scroll", handleScroll)
            if (rafId !== null) window.cancelAnimationFrame(rafId)
        }
    }, [])

    const pageRef = useRef(null)

    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add("(prefers-reduced-motion: no-preference)", () => {
            gsap.from(".gsap-hero-item", {
                y: 22,
                opacity: 0,
                duration: 0.72,
                stagger: 0.1,
                ease: "power3.out",
                clearProps: "transform",
            })

            gsap.from(".gsap-onboarding-head", {
                y: 20,
                opacity: 0,
                duration: 0.65,
                ease: "power3.out",
                clearProps: "transform",
                scrollTrigger: {
                    trigger: "#onboarding-section",
                    start: "top 84%",
                    once: true,
                },
            })

            gsap.from(".gsap-onboarding-card", {
                y: 26,
                scale: 0.97,
                opacity: 0,
                duration: 0.7,
                stagger: 0.12,
                ease: "power3.out",
                clearProps: "transform",
                scrollTrigger: {
                    trigger: "#onboarding-section",
                    start: "top 80%",
                    once: true,
                },
            })

            gsap.from(".gsap-services-head", {
                y: 20,
                opacity: 0,
                duration: 0.65,
                ease: "power3.out",
                clearProps: "transform",
                scrollTrigger: {
                    trigger: "#services-section",
                    start: "top 86%",
                    once: true,
                },
            })

            gsap.from(".gsap-updates-col", {
                y: 24,
                opacity: 0,
                duration: 0.65,
                stagger: 0.12,
                ease: "power3.out",
                clearProps: "transform",
                scrollTrigger: {
                    trigger: "#updates-section",
                    start: "top 84%",
                    once: true,
                },
            })

            gsap.from(".gsap-faq-item", {
                y: 18,
                opacity: 0,
                duration: 0.55,
                stagger: 0.07,
                ease: "power2.out",
                clearProps: "transform",
                scrollTrigger: {
                    trigger: "#faq-section",
                    start: "top 85%",
                    once: true,
                },
            })

            gsap.from(".gsap-footer", {
                y: 20,
                opacity: 0,
                duration: 0.6,
                ease: "power3.out",
                clearProps: "transform",
                scrollTrigger: {
                    trigger: ".gsap-footer",
                    start: "top 92%",
                    once: true,
                },
            })
        })
        return () => mm.revert()
    }, { scope: pageRef })

    useGSAP(() => {
        if (loading) return
        const mm = gsap.matchMedia()
        mm.add("(prefers-reduced-motion: no-preference)", () => {
            ScrollTrigger.batch(".gsap-service-card", {
                start: "top 92%",
                once: true,
                onEnter: (batch) =>
                    gsap.fromTo(
                        batch,
                        { y: 18, opacity: 0 },
                        {
                            y: 0,
                            opacity: 1,
                            duration: 0.5,
                            stagger: 0.04,
                            ease: "power2.out",
                            clearProps: "transform",
                            overwrite: true,
                        }
                    ),
            })
            ScrollTrigger.refresh()
        })
        return () => mm.revert()
    }, { scope: pageRef, dependencies: [loading] })

    const scrollToSection = (id) => {
        const element = document.getElementById(id)
        if (element) element.scrollIntoView({ behavior: "smooth" })
        setShowMobileMenu(false)
    }

    const handleJoinWhatsApp = () => {
        setStep1Done(true)
        localStorage.setItem("emitra_step1_wa", "true")
        setActiveStep(2)
        const waMsg = encodeURIComponent("Hello! I want to join the Krishna Emitra WhatsApp Broadcast alerts.")
        window.open(`https://wa.me/${config.whatsapp_number || "916377964293"}?text=${waMsg}`, "_blank")
    }

    const handleJoinTelegram = () => {
        setStep2Done(true)
        localStorage.setItem("emitra_step2_tg", "true")
        setActiveStep(3)
        window.open(config.telegram_bot_url || "https://t.me/Kamlesh6377_bot", "_blank")
    }

    const handleRequestServiceWhatsApp = (svc, catKey, catLabel) => {
        setRequestModalSvc(svc)
        setRequestModalCatKey(catKey)
        setRequestModalCatLabel(catLabel)
        setShowRequestModal(true)
    }

    const handleModalSubmit = async (e) => {
        e.preventDefault()
        if (!customerName.trim() || !customerPhone.trim()) return
        setIsSubmittingRequest(true)
        try {
            await api.publicLogIntent(
                requestModalSvc.name,
                requestModalCatKey,
                `${customerName.trim()} | ${customerPhone.trim()}`
            )
            const text = lang === 'EN'
                ? `Hello! I am ${customerName.trim()} (${customerPhone.trim()}). I would like to request the service: "${requestModalSvc.name}" under the category "${requestModalCatLabel}". Please let me know the requirements and fee payment process.`
                : `नमस्ते! मैं ${customerName.trim()} (${customerPhone.trim()}) हूँ। मैं श्रेणी "${requestModalCatLabel}" के अंतर्गत "${requestModalSvc.name}" सेवा के लिए आवेदन करना चाहता हूँ। कृपया आवश्यक दस्तावेज और शुल्क भुगतान प्रक्रिया बताएं।`
            window.open(`https://wa.me/${config.whatsapp_number || "916377964293"}?text=${encodeURIComponent(text)}`, "_blank")
            setShowRequestModal(false)
            setCustomerName("")
            setCustomerPhone("")
        } catch (err) {
            console.error("Failed to log request intent", err)
        } finally {
            setIsSubmittingRequest(false)
        }
    }

    const triggerSignIn = () => {
        setShowLoginModal(true)
        setShowMobileMenu(false)
    }

    const filteredAnnouncements = useMemo(() => {
        return announcements.filter(ann => {
            const matchesSearch = (ann.title && ann.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (ann.content && ann.content.toLowerCase().includes(searchQuery.toLowerCase()))
            if (filterCategory === "ALL") return matchesSearch
            if (filterCategory === "exams") return matchesSearch && (ann.exam_target && ann.exam_target !== "ALL")
            if (filterCategory === "general") return matchesSearch && (ann.exam_target === "ALL" || !ann.exam_target)
            return matchesSearch
        })
    }, [announcements, searchQuery, filterCategory])

    const upcomingDeadlines = useMemo(() => {
        return exams
            .filter(ex => ex.end_date && new Date(ex.end_date) >= new Date())
            .sort((a, b) => new Date(a.end_date) - new Date(b.end_date))
            .slice(0, 5)
    }, [exams])

    const totalServiceCount = useMemo(() => {
        return Object.values(services).reduce((acc, cat) => acc + (cat.services?.length || 0), 0)
    }, [services])

    const faqs = [
        {
            q: lang === "EN" ? "How does Krishna Emitra help me file forms?" : "कमलेश ई-मित्र फॉर्म भरने में मेरी मदद कैसे करता है?",
            a: lang === "EN"
                ? "Instead of standing in long kiosk lines, you can submit your details and documents online through our secure portal or Telegram bot. Our verified Krishna Emitra kiosk operator will check and file the form officially on your behalf, and send you the receipt."
                : "कियोस्क की लंबी लाइनों में खड़े होने के बजाय, आप हमारे सुरक्षित पोर्टल या टेलीग्राम बॉट के माध्यम से अपने विवरण और दस्तावेज जमा कर सकते हैं। हमारा सत्यापित ई-मित्र संचालक आपकी ओर से आधिकारिक फॉर्म भरेगा और आपको रसीद भेज देगा।"
        },
        {
            q: lang === "EN" ? "Is my personal data and document safe in the locker?" : "क्या मेरा व्यक्तिगत दस्तावेज लॉकर में सुरक्षित हैं?",
            a: lang === "EN"
                ? "Absolutely. All uploaded marksheets, photos, and ID cards are stored securely with strict accessibility controls. They are only accessed by the operator when filing government forms requested by you."
                : "बिल्कुल। सभी अपलोड की गई मार्कशीट, फोटो और आईडी कार्ड सुरक्षित रूप से संग्रहीत किए जाते हैं। वे केवल तभी एक्सेस किए जाते हैं जब आप फॉर्म भरने का अनुरोध करते हैं।"
        },
        {
            q: lang === "EN" ? "How do I get notified of application updates?" : "मुझे आवेदन अपडेट की सूचना कैसे मिलेगी?",
            a: lang === "EN"
                ? "You will get real-time status updates directly via our WhatsApp integration and Telegram bot broadcasts. You can also log into this website anytime to track details of your submitted forms."
                : "आपको हमारे व्हाट्सएप इंटीग्रेशन और टेलीग्राम बॉट ब्रॉडकास्ट के जरिए सीधे अपडेट मिलेंगे। आप अपनी जमा की गई फाइलों को देखने के लिए किसी भी समय इस वेबसाइट पर लॉगिन कर सकते हैं।"
        },
        {
            q: lang === "EN" ? "Are there fees for form filing services?" : "क्या फॉर्म भरने की सेवाओं के लिए कोई शुल्क है?",
            a: lang === "EN"
                ? "We only charge the nominal government portal fees plus a minimal service charge for processing and verification. All fees are transparently displayed before form submission."
                : "हम केवल नाममात्र का सरकारी पोर्टल शुल्क और प्रसंस्करण के लिए न्यूनतम सेवा शुल्क लेते हैं। फॉर्म जमा करने से पहले सभी शुल्क पारदर्शी रूप से दिखाए जाते हैं।"
        }
    ]

    const navLinks = [
        { id: "hero-section", label: lang === "EN" ? "Overview" : "मुख्य पृष्ठ" },
        { id: "onboarding-section", label: lang === "EN" ? "How it works" : "प्रक्रिया" },
        { id: "services-section", label: lang === "EN" ? "Services" : "सेवाएं" },
        { id: "updates-section", label: lang === "EN" ? "Updates" : "अपडेट्स" },
        { id: "faq-section", label: "FAQ" },
    ]

    return (
        <div ref={pageRef} className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-clip relative pb-12">
            {/* ── NAVIGATION 17: CONDENSING PILL NAVBAR WITH SCROLL-SPY ── */}
            <div className={`fixed left-0 right-0 z-40 w-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isCondensed ? "top-3 px-4 sm:px-6" : "top-0 px-0"
            }`}>
                <header className={`mx-auto bg-transparent transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isCondensed
                        ? "max-w-5xl rounded-full backdrop-blur-sm border border-[var(--text-primary)]/12 shadow-[var(--shadow-dock)] px-4 sm:px-5 h-[62px]"
                        : "w-full rounded-none shadow-none px-4 sm:px-6 lg:px-8 h-[72px]"
                }`}>
                    <div className="h-full w-full grid grid-cols-2 md:grid-cols-[1fr_auto_1fr] items-center gap-3">
                        {/* Leftmost: Logo & Name */}
                        <div
                            className="flex items-center gap-2.5 cursor-pointer justify-self-start"
                            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                        >
                            <Logo className={`${isCondensed ? "w-8 h-8" : "w-10 h-10"} rounded-full shrink-0 transition-all duration-300`} />
                            <div className="leading-tight">
                                <span className={`${isCondensed ? "text-sm sm:text-base" : "text-base sm:text-lg"} font-extrabold tracking-tight font-display block whitespace-nowrap transition-all duration-300`}>
                                    Krishna Emitra
                                </span>
                                {!isCondensed && (
                                    <span className="font-hand text-sm text-[var(--accent-primary)] block whitespace-nowrap">
                                        {lang === "EN" ? "student portal" : "छात्र पोर्टल"}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Center: Scroll-Spy Pill Links */}
                        <nav className="hidden md:flex items-center justify-center gap-1 justify-self-center">
                            {navLinks.map(item => {
                                const isActive = activeSection === item.id
                                return (
                                    <button
                                        key={item.id}
                                        onClick={() => scrollToSection(item.id)}
                                        className={`relative px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap border-0 bg-transparent cursor-pointer transition-colors ${
                                            isActive ? "text-[var(--text-primary)]" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                                        }`}
                                    >
                                        {isActive && (
                                            <motion.span
                                                layoutId="nav-scroll-spy-pill"
                                                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                                                className="absolute inset-0 rounded-full bg-[var(--bg-recessed)] -z-10"
                                            />
                                        )}
                                        <span className="relative z-10">{item.label}</span>
                                    </button>
                                )
                            })}
                        </nav>

                        {/* Rightmost: Theme, Language, Student Login */}
                        <div className="flex items-center gap-2 justify-self-end">
                            <ThemeToggle className={isCondensed ? "!w-10 !h-10" : ""} />

                            <button
                                onClick={toggleLanguage}
                                className={`organic-pill bg-[var(--bg-recessed)] text-[var(--text-primary)] text-xs font-bold shrink-0 ${
                                    isCondensed ? "!min-h-[40px] px-3" : "px-4"
                                }`}
                                aria-label="Toggle Language"
                            >
                                <Globe size={16} className="text-[var(--accent-primary)]" />
                                <span>{lang === "EN" ? "HI" : "EN"}</span>
                            </button>

                            {isLoggedIn ? (
                                <button
                                    onClick={() => navigate("/dashboard")}
                                    className={`hidden sm:inline-flex organic-btn-primary rounded-full text-xs sm:text-sm whitespace-nowrap shrink-0 ${
                                        isCondensed ? "!min-h-[40px] px-4" : "px-5"
                                    }`}
                                >
                                    <User size={16} />
                                    <span>{lang === "EN" ? "Dashboard" : "डैशबोर्ड"}</span>
                                </button>
                            ) : (
                                <button
                                    onClick={triggerSignIn}
                                    className={`hidden sm:inline-flex organic-btn-primary rounded-full text-xs sm:text-sm whitespace-nowrap shrink-0 ${
                                        isCondensed ? "!min-h-[40px] px-4" : "px-5"
                                    }`}
                                >
                                    <span>{lang === "EN" ? "Student Login" : "लॉगिन करें"}</span>
                                    <ArrowRight size={16} />
                                </button>
                            )}

                            <button
                                onClick={() => setShowMobileMenu(!showMobileMenu)}
                                className={`md:hidden rounded-full bg-[var(--bg-recessed)] text-[var(--text-primary)] flex items-center justify-center border-0 cursor-pointer shrink-0 ${
                                    isCondensed ? "w-10 h-10" : "w-12 h-12"
                                }`}
                                aria-label="Menu"
                            >
                                {showMobileMenu ? <X size={20} /> : <Menu size={20} />}
                            </button>
                        </div>
                    </div>
                </header>

                <AnimatePresence>
                    {showMobileMenu && (
                        <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            className={`md:hidden mt-2 mx-auto p-4 space-y-2 bg-[var(--bg-surface)] shadow-[var(--shadow-dock)] ${
                                isCondensed ? "max-w-5xl rounded-[24px]" : "rounded-b-[24px]"
                            }`}
                        >
                            {navLinks.map(item => (
                                <button
                                    key={item.id}
                                    onClick={() => scrollToSection(item.id)}
                                    className={`w-full text-left min-h-[48px] px-4 rounded-[18px] font-bold text-sm border-0 cursor-pointer ${
                                        activeSection === item.id
                                            ? "bg-[var(--accent-soft)] text-[var(--accent-primary)]"
                                            : "bg-[var(--bg-recessed)]/60 text-[var(--text-primary)]"
                                    }`}
                                >
                                    {item.label}
                                </button>
                            ))}
                            {isLoggedIn ? (
                                <div className="flex gap-2 pt-1">
                                    <button onClick={() => navigate("/dashboard")} className="organic-btn-primary flex-1 rounded-full">
                                        {lang === "EN" ? "Open Dashboard" : "डैशबोर्ड खोलें"}
                                    </button>
                                    <button onClick={logout} className="organic-btn-secondary px-4 rounded-full" aria-label="Logout">
                                        <LogOut size={18} />
                                    </button>
                                </div>
                            ) : (
                                <button onClick={triggerSignIn} className="organic-btn-primary w-full rounded-full">
                                    <span>{lang === "EN" ? "Student Login" : "छात्र लॉगिन"}</span>
                                    <ArrowRight size={18} />
                                </button>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* ── HERO SECTION ── */}
            <section id="hero-section" className="relative md:min-h-[calc(100dvh-220px)] w-full flex items-center justify-center px-4 sm:px-6 lg:px-10 pt-24 pb-10 md:pt-24 md:pb-12 text-center overflow-hidden">
                <div className="absolute inset-0 z-0 pointer-events-none">
                    <GradientASCII
                        colors={isDark ? ['#064E3B', '#15803D', '#34D399', '#A7F3D0'] : ['#15803D', '#22C55E', '#DCFCE7', '#86EFAC']}
                        shape="horizon"
                        characters=" =+xX0S8#@"
                        cellSize={18}
                        density={0.8}
                        dpr={1.25}
                        lightMode={!isDark}
                        gradientOpacity={isDark ? 0.65 : 0.35}
                        glyphOpacity={isDark ? 0.75 : 0.45}
                    />
                </div>
                <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center space-y-6">
                    <h1 className="gsap-hero-item text-4xl sm:text-5xl lg:text-6xl font-extrabold font-display tracking-tight leading-[1.1] text-[var(--text-primary)]">
                        {lang === "EN"
                            ? "Skip the kiosk queue. File every exam & govt form online."
                            : "कियोस्क की कतार छोड़ें। हर परीक्षा और सरकारी फॉर्म ऑनलाइन भरें।"}
                    </h1>

                    <p className="gsap-hero-item font-editorial text-xl sm:text-2xl text-[var(--text-muted)] max-w-2xl mx-auto">
                        {lang === "EN"
                            ? "Real-time exam deadlines, verified form filing, and instant Telegram + WhatsApp status alerts — built for students."
                            : "रीयल-टाइम परीक्षा तिथियां, सत्यापित फॉर्म फाइलिंग और तुरंत टेलीग्राम व व्हाट्सएप अलर्ट।"}
                    </p>

                    <div className="gsap-hero-item flex flex-wrap items-center justify-center gap-4 pt-2">
                        {isLoggedIn ? (
                            <button onClick={() => navigate("/dashboard")} className="organic-btn-primary text-base px-7">
                                <span>{lang === "EN" ? "Go to Student Panel" : "स्टूडेंट पैनल खोलें"}</span>
                                <ArrowRight size={20} />
                            </button>
                        ) : (
                            <button onClick={triggerSignIn} className="organic-btn-primary text-base px-7">
                                <span>{lang === "EN" ? "Get Started Free" : "मुफ्त शुरू करें"}</span>
                                <ArrowRight size={20} />
                            </button>
                        )}

                        <button
                            onClick={() => scrollToSection("services-section")}
                            className="organic-btn-secondary text-base px-6"
                        >
                            <span>{lang === "EN" ? "Browse Services" : "सेवाएं देखें"}</span>
                        </button>

                        <SquigglyArrow
                            label={lang === "EN" ? "takes 30 sec!" : "सिर्फ 30 सेकंड!"}
                            className="hidden sm:inline-flex"
                        />
                    </div>
                </div>
            </section>

            {/* ── TEXT LOOP RIBBON ── */}
            <section className="w-full overflow-hidden py-0">
                <TextLoop
                    text={lang === "EN" ? "Krishna Emitra ✦ Exam Forms ✦ Instant Alerts ✦ Digital Seva" : "कृष्णा ई-मित्र ✦ परीक्षा फॉर्म ✦ त्वरित अलर्ट ✦ डिजिटल सेवा"}
                    shape="wave"
                    speed={80}
                    direction="forward"
                    separator="✦"
                    curviness={10}
                    tilt={0}
                    fontSize={16}
                    fontWeight={800}
                    letterSpacing={1.4}
                    uppercase
                    ribbon
                    ribbonColor={isDark ? "#34D399" : "#15803D"}
                    color={isDark ? "#0A110E" : "#FFFFFF"}
                    ribbonWidth={30}
                    viewHeight={72}
                    edgeFade={0.18}
                    pauseOnHover
                />
            </section>

            {/* ── 3-STEP ONBOARDING FLOW ── */}
            <section id="onboarding-section" className="relative w-full py-16 overflow-hidden">
                <div className="absolute inset-0 z-0 pointer-events-none">
                    <Grainient
                        colors={isDark
                            ? ['#064E3B', '#15803D', '#34D399', '#121E18']
                            : ['#DCFCE7', '#86EFAC', '#22C55E', '#A7F3D0']}
                        angle={0}
                        bands={2}
                        flow={0.9}
                        silk={0.35}
                        grainAmount={0.07}
                        dpr={1}
                        lightMode={false}
                    />
                    <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[var(--bg-canvas)] to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[var(--bg-canvas)] to-transparent" />
                </div>
                <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-10">
                    <div className="gsap-onboarding-head space-y-2 mb-6">
                    <span className="font-hand text-2xl text-[var(--accent-primary)] font-bold">
                        {lang === "EN" ? "Simple 3-step start" : "आसान 3-चरण शुरुआत"}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold font-display">
                        {lang === "EN" ? "Connect in under a minute" : "एक मिनट से भी कम समय में जुड़ें"}
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="gsap-onboarding-card">
                    <ReflectiveCard
                        theme={isDark ? "dark" : "light"}
                        tint="#ffffff"
                        metalness={0.55}
                        roughness={0.62}
                        blurStrength={10}
                        shine={0.32}
                        glare={0.18}
                        width="100%"
                        height="auto"
                        radius={24}
                        onClick={handleJoinWhatsApp}
                        className="min-h-[290px]"
                    >
                        <div className="flex flex-col justify-between h-full gap-5">
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="w-12 h-12 rounded-[18px] bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center">
                                        <MessageSquare size={22} />
                                    </div>
                                    <OrganicBadge tone={step1Done ? "soft" : "recessed"}>
                                        {step1Done ? <><Check size={14} /> Done</> : "Step 01"}
                                    </OrganicBadge>
                                </div>
                                <h3 className="text-lg font-extrabold font-display">
                                    {lang === "EN" ? "Join WhatsApp Broadcast" : "व्हाट्सएप ब्रॉडकास्ट से जुड़ें"}
                                </h3>
                                <p className="text-sm opacity-75 leading-relaxed">
                                    {lang === "EN"
                                        ? "Get instant admit card & result reminders directly on WhatsApp."
                                        : "सीधे व्हाट्सएप पर एडमिट कार्ड और रिजल्ट रिमाइंडर पाएं।"}
                                </p>
                            </div>
                            <div className="organic-btn-secondary w-full justify-between px-4">
                                <span>{lang === "EN" ? "Open WhatsApp" : "व्हाट्सएप खोलें"}</span>
                                <ExternalLink size={18} />
                            </div>
                        </div>
                    </ReflectiveCard>
                    </div>

                    <div className="gsap-onboarding-card">
                    <ReflectiveCard
                        theme={isDark ? "dark" : "light"}
                        tint="#ffffff"
                        metalness={0.55}
                        roughness={0.62}
                        blurStrength={10}
                        shine={0.32}
                        glare={0.18}
                        width="100%"
                        height="auto"
                        radius={24}
                        onClick={handleJoinTelegram}
                        className="min-h-[290px]"
                    >
                        <div className="flex flex-col justify-between h-full gap-5">
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="w-12 h-12 rounded-[18px] bg-[var(--info-soft)] text-[var(--info)] flex items-center justify-center">
                                        <Send size={22} />
                                    </div>
                                    <OrganicBadge tone={step2Done ? "soft" : activeStep === 2 ? "warm" : "recessed"}>
                                        {step2Done ? <><Check size={14} /> Done</> : "Step 02"}
                                    </OrganicBadge>
                                </div>
                                <h3 className="text-lg font-extrabold font-display">
                                    {lang === "EN" ? "Start Telegram Bot" : "टेलीग्राम बॉट शुरू करें"}
                                </h3>
                                <p className="text-sm opacity-75 leading-relaxed">
                                    {lang === "EN"
                                        ? "One-tap login, PDF downloads, and automated exam form tracking."
                                        : "वन-टैप लॉगिन, पीडीएफ डाउनलोड और परीक्षा फॉर्म ट्रैकिंग।"}
                                </p>
                            </div>
                            <div className="organic-btn-secondary w-full justify-between px-4">
                                <span>{lang === "EN" ? "Open Bot" : "बॉट खोलें"}</span>
                                <ExternalLink size={18} />
                            </div>
                        </div>
                    </ReflectiveCard>
                    </div>

                    <div className="gsap-onboarding-card">
                    <ReflectiveCard
                        theme={isDark ? "dark" : "light"}
                        tint="#ffffff"
                        metalness={0.55}
                        roughness={0.62}
                        blurStrength={10}
                        shine={0.32}
                        glare={0.18}
                        width="100%"
                        height="auto"
                        radius={24}
                        onClick={triggerSignIn}
                        className="min-h-[290px]"
                    >
                        <div className="flex flex-col justify-between h-full gap-5">
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="w-12 h-12 rounded-[18px] bg-[var(--accent-warm-soft)] text-[var(--accent-warm)] flex items-center justify-center">
                                        <ClipboardCheck size={22} />
                                    </div>
                                    <OrganicBadge tone="recessed">Step 03</OrganicBadge>
                                </div>
                                <h3 className="text-lg font-extrabold font-display">
                                    {lang === "EN" ? "Open Student Panel" : "स्टूडेंट पैनल खोलें"}
                                </h3>
                                <p className="text-sm opacity-75 leading-relaxed">
                                    {lang === "EN"
                                        ? "Track every form, request e-Mitra services, and view your receipts."
                                        : "हर फॉर्म को ट्रैक करें, ई-मित्र सेवाएं मांगें और रसीदें देखें।"}
                                </p>
                            </div>
                            <div className="organic-btn-primary w-full justify-between px-4">
                                <span>{isLoggedIn ? (lang === "EN" ? "Go to Dashboard" : "डैशबोर्ड") : (lang === "EN" ? "Sign In Now" : "साइन इन करें")}</span>
                                <ArrowRight size={18} />
                            </div>
                        </div>
                    </ReflectiveCard>
                    </div>
                </div>
                </div>
            </section>

            {/* ── SERVICES CATALOG ── */}
            <section id="services-section" className="relative w-full py-14 overflow-x-clip">
                <div className="sticky top-0 h-[100dvh] -mb-[100dvh] z-0 pointer-events-none overflow-hidden">
                    <PixelBlast
                        variant="square"
                        pixelSize={3}
                        color={isDark ? "#15803D" : "#86EFAC"}
                        accentColor={isDark ? "#34D399" : "#15803D"}
                        patternScale={2}
                        patternDensity={0.85}
                        softness={0.6}
                        glow={0.35}
                        twinkle={0.25}
                        drift={0.2}
                        hoverEffect="reveal"
                        enableRipples
                        edgeFade={0.25}
                        dpr={1}
                        lightMode={!isDark}
                    />
                </div>
                <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
                <div className="gsap-services-head flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <span className="font-hand text-2xl text-[var(--accent-primary)] font-bold">
                            {lang === "EN" ? "Transparent pricing" : "पारदर्शी शुल्क"}
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-extrabold font-display">
                            {lang === "EN" ? "Available e-Mitra Services" : "उपलब्ध ई-मित्र सेवाएं"}
                        </h2>
                    </div>

                    <div className="relative w-full md:w-96">
                        <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                        <input
                            type="text"
                            value={serviceSearch}
                            onFocus={() => setShowSearchDropdown(true)}
                            onBlur={() => setTimeout(() => setShowSearchDropdown(false), 180)}
                            onChange={(e) => {
                                setServiceSearch(e.target.value)
                                setShowSearchDropdown(true)
                                setFocusedSearchIndex(-1)
                            }}
                            onKeyDown={(e) => {
                                if (e.key === "ArrowDown") {
                                    e.preventDefault()
                                    setFocusedSearchIndex(prev => Math.min(prev + 1, autocompleteSuggestions.length - 1))
                                } else if (e.key === "ArrowUp") {
                                    e.preventDefault()
                                    setFocusedSearchIndex(prev => Math.max(prev - 1, -1))
                                } else if (e.key === "Enter" && focusedSearchIndex >= 0 && autocompleteSuggestions[focusedSearchIndex]) {
                                    setServiceSearch(autocompleteSuggestions[focusedSearchIndex].name)
                                    setShowSearchDropdown(false)
                                }
                            }}
                            placeholder={lang === "EN" ? "Search certificates, forms, IDs..." : "प्रमाणपत्र, फॉर्म या आईडी खोजें..."}
                            className="organic-input w-full pl-12 pr-10 text-sm"
                        />
                        {serviceSearch && (
                            <button
                                onClick={() => setServiceSearch("")}
                                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[var(--bg-surface)] text-[var(--text-muted)] flex items-center justify-center border-0 cursor-pointer"
                            >
                                <X size={16} />
                            </button>
                        )}

                        {showSearchDropdown && autocompleteSuggestions.length > 0 && (
                            <div className="absolute top-full left-0 right-0 mt-2 bg-[var(--bg-surface)] rounded-[22px] shadow-[var(--shadow-dock)] p-2 z-30 space-y-1">
                                {autocompleteSuggestions.map((s, idx) => (
                                    <button
                                        key={s.id || idx}
                                        type="button"
                                        onMouseDown={() => {
                                            setServiceSearch(s.name)
                                            setShowSearchDropdown(false)
                                        }}
                                        className={`w-full text-left px-4 py-2.5 rounded-[14px] text-sm font-bold flex items-center justify-between border-0 cursor-pointer ${
                                            focusedSearchIndex === idx
                                                ? "bg-[var(--accent-soft)] text-[var(--accent-primary)]"
                                                : "bg-transparent text-[var(--text-primary)] hover:bg-[var(--bg-recessed)]"
                                        }`}
                                    >
                                        <span className="truncate pr-3">{s.name}</span>
                                        <span className="font-metric text-xs text-[var(--accent-primary)] shrink-0">
                                            {s.fee ? `₹${s.fee}` : "Govt Fee"}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Pill Category Filters */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth py-1">
                    <button
                        onClick={() => setServiceCatFilter("ALL")}
                        className={`organic-pill text-sm shrink-0 whitespace-nowrap ${
                            serviceCatFilter === "ALL"
                                ? "bg-[var(--accent-primary)] text-[var(--accent-cta-text)]"
                                : "bg-[var(--bg-recessed)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        }`}
                    >
                        {lang === "EN" ? "All Services" : "सभी सेवाएं"}
                    </button>
                    {Object.entries(services).map(([catKey, cat]) => (
                        <button
                            key={catKey}
                            onClick={() => setServiceCatFilter(catKey)}
                            className={`organic-pill text-sm shrink-0 whitespace-nowrap ${
                                serviceCatFilter === catKey
                                    ? "bg-[var(--accent-primary)] text-[var(--accent-cta-text)]"
                                    : "bg-[var(--bg-recessed)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            }`}
                        >
                            {cat.label || catKey}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <ServiceCardSkeleton />
                        <ServiceCardSkeleton />
                        <ServiceCardSkeleton />
                        <ServiceCardSkeleton />
                    </div>
                ) : !hasMatchingServices ? (
                    <DairyCard className="text-center py-12 space-y-2">
                        <Files size={32} className="mx-auto text-[var(--text-muted)]" />
                        <p className="font-display font-bold text-lg">
                            {lang === "EN" ? "No matching services found" : "कोई सेवा नहीं मिली"}
                        </p>
                        <p className="font-hand text-xl text-[var(--accent-primary)]">
                            {lang === "EN" ? "Try clearing your search filter" : "फ़िल्टर साफ़ करके पुनः प्रयास करें"}
                        </p>
                    </DairyCard>
                ) : (
                    <div className="space-y-8">
                        {Object.entries(services).map(([catKey, cat]) => {
                            if (serviceCatFilter !== "ALL" && serviceCatFilter !== catKey) return null
                            const list = (cat.services || []).filter(s =>
                                s.name.toLowerCase().includes(serviceSearch.toLowerCase()) ||
                                (s.description && s.description.toLowerCase().includes(serviceSearch.toLowerCase()))
                            )
                            if (list.length === 0) return null

                            return (
                                <div key={catKey} className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-lg font-extrabold font-display text-[var(--text-primary)]">
                                            {cat.label || catKey}
                                        </h3>
                                        <OrganicBadge tone="soft">{list.length}</OrganicBadge>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                        {list.map((svc, idx) => (
                                            <DairyCard key={svc.id || idx} className="gsap-service-card flex flex-col justify-between gap-5">
                                                <div className="space-y-2.5">
                                                    <div className="flex items-start justify-between gap-3">
                                                        <h4 className="text-base font-extrabold font-display leading-snug">
                                                            {svc.name}
                                                        </h4>
                                                        <span className="font-metric text-sm font-bold px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent-primary)] shrink-0">
                                                            {svc.fee ? `₹${svc.fee}` : (lang === "EN" ? "Standard" : "सामान्य")}
                                                        </span>
                                                    </div>
                                                    {svc.description && (
                                                        <p className="text-sm text-[var(--text-muted)] line-clamp-2 leading-relaxed">
                                                            {svc.description}
                                                        </p>
                                                    )}
                                                </div>

                                                <button
                                                    onClick={() => handleRequestServiceWhatsApp(svc, catKey, cat.label || catKey)}
                                                    className="organic-btn-secondary w-full text-sm justify-between px-4"
                                                >
                                                    <span>{lang === "EN" ? "Request Service" : "सेवा अनुरोध करें"}</span>
                                                    <ArrowRight size={18} />
                                                </button>
                                            </DairyCard>
                                        ))}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
                </div>
            </section>

            {/* ── LIVE ANNOUNCEMENTS & DEADLINES ── */}
            <section id="updates-section" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                    <div className="gsap-updates-col flex flex-col space-y-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <span className="font-hand text-2xl text-[var(--accent-primary)] font-bold">
                                    {lang === "EN" ? "Fresh from the desk" : "ताज़ा सूचनाएं"}
                                </span>
                                <h2 className="text-2xl sm:text-3xl font-extrabold font-display">
                                    {lang === "EN" ? "Exam & Portal Updates" : "परीक्षा और पोर्टल अपडेट"}
                                </h2>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            <div className="relative flex-1">
                                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder={lang === "EN" ? "Filter announcements..." : "सूचनाएं खोजें..."}
                                    className="organic-input w-full pl-11 text-sm"
                                />
                            </div>
                            <div className="flex gap-2">
                                {[
                                    { key: "ALL", label: lang === "EN" ? "All" : "सभी" },
                                    { key: "exams", label: lang === "EN" ? "Exams" : "परीक्षाएं" },
                                    { key: "general", label: lang === "EN" ? "General" : "सामान्य" },
                                ].map(tab => (
                                    <button
                                        key={tab.key}
                                        onClick={() => setFilterCategory(tab.key)}
                                        className={`organic-pill text-xs px-4 ${
                                            filterCategory === tab.key
                                                ? "bg-[var(--accent-primary)] text-[var(--accent-cta-text)]"
                                                : "bg-[var(--bg-recessed)] text-[var(--text-muted)]"
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-4 flex-1 flex flex-col">
                            {loading ? (
                                <AnnouncementSkeleton count={2} />
                            ) : filteredAnnouncements.length === 0 ? (
                                <DairyCard className="text-center py-10 space-y-1.5 flex-1 flex flex-col items-center justify-center">
                                    <Bell size={28} className="mx-auto text-[var(--text-muted)]" />
                                    <p className="font-display font-bold text-base">
                                        {lang === "EN" ? "No announcements right now" : "अभी कोई सूचना नहीं है"}
                                    </p>
                                    <p className="text-xs text-[var(--text-muted)]">
                                        {lang === "EN" ? "Check back later or clear your filter." : "बाद में जांचें या फ़िल्टर साफ़ करें।"}
                                    </p>
                                </DairyCard>
                            ) : (
                                filteredAnnouncements.slice(0, 6).map((ann, idx) => (
                                    <DairyCard key={ann.id || idx} className="space-y-2.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <OrganicBadge tone={ann.exam_target && ann.exam_target !== "ALL" ? "warm" : "soft"}>
                                                <Bell size={14} />
                                                <span>{ann.exam_target || "GENERAL"}</span>
                                            </OrganicBadge>
                                            {ann.created_at && (
                                                <span className="font-metric text-xs text-[var(--text-muted)]">
                                                    {new Date(ann.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                                                </span>
                                            )}
                                        </div>
                                        <h3 className="text-base font-extrabold font-display">{ann.title}</h3>
                                        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                                            {formatTelegramMessage(ann.content)}
                                        </p>
                                    </DairyCard>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="gsap-updates-col flex flex-col">
                        <DairyCard className="flex-1 flex flex-col justify-between gap-5">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xl font-extrabold font-display flex items-center gap-2">
                                    <Calendar size={20} className="text-[var(--accent-primary)]" />
                                    <span>{lang === "EN" ? "Upcoming Deadlines" : "आगामी अंतिम तिथियां"}</span>
                                </h3>
                                <OrganicBadge tone="warm">{upcomingDeadlines.length}</OrganicBadge>
                            </div>

                            {upcomingDeadlines.length === 0 ? (
                                <div className="flex-1 flex items-center justify-center py-8">
                                    <p className="text-sm text-[var(--text-muted)]">
                                        {lang === "EN" ? "No active deadlines right now." : "अभी कोई सक्रिय अंतिम तिथि नहीं है।"}
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3 flex-1">
                                    {upcomingDeadlines.map(ex => (
                                        <div key={ex.id} className="p-4 rounded-[18px] bg-[var(--bg-recessed)] flex items-center justify-between gap-3">
                                            <div className="min-w-0">
                                                <div className="text-sm font-extrabold font-display truncate">{ex.name}</div>
                                                <div className="text-xs text-[var(--text-muted)] font-semibold">{ex.category}</div>
                                            </div>
                                            <span className="font-metric text-xs font-bold px-3 py-1 rounded-full bg-[var(--bg-surface)] text-[var(--accent-warm)] shrink-0">
                                                {new Date(ex.end_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <button onClick={triggerSignIn} className="organic-btn-primary w-full">
                                <span>{lang === "EN" ? "Apply via Student Panel" : "स्टूडेंट पैनल से आवेदन करें"}</span>
                                <ArrowRight size={18} />
                            </button>
                        </DairyCard>
                    </div>
                </div>
            </section>

            {/* ── FAQ SECTION ── */}
            <section id="faq-section" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-6">
                <div className="text-center space-y-1.5">
                    <span className="font-hand text-2xl text-[var(--accent-primary)] font-bold">
                        {lang === "EN" ? "Got questions?" : "कोई सवाल है?"}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold font-display">
                        {lang === "EN" ? "Frequently Asked Questions" : "अक्सर पूछे जाने वाले प्रश्न"}
                    </h2>
                </div>

                <div className="space-y-3.5">
                    {faqs.map((item, idx) => {
                        const open = expandedFaq === idx
                        return (
                            <DairyCard key={idx} className="gsap-faq-item p-0 overflow-hidden">
                                <button
                                    onClick={() => setExpandedFaq(open ? null : idx)}
                                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 bg-transparent border-0 cursor-pointer"
                                >
                                    <span className="text-base font-extrabold font-display text-[var(--text-primary)] flex items-center gap-3">
                                        <HelpCircle size={20} className="text-[var(--accent-primary)] shrink-0" />
                                        <span>{item.q}</span>
                                    </span>
                                    {open ? <ChevronUp size={20} className="text-[var(--text-muted)] shrink-0" /> : <ChevronDown size={20} className="text-[var(--text-muted)] shrink-0" />}
                                </button>
                                {open && (
                                    <div className="px-6 pb-6 text-sm text-[var(--text-muted)] leading-relaxed animate-organic-in">
                                        {item.a}
                                    </div>
                                )}
                            </DairyCard>
                        )
                    })}
                </div>
            </section>

            {/* ── FOOTER ── */}
            <footer className="gsap-footer max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-8 pb-6">
                <DairyCard className="p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3">
                            <Logo className="w-10 h-10 rounded-full" />
                            <div>
                                <div className="text-lg font-extrabold font-display">Krishna Emitra</div>
                                <div className="font-hand text-base text-[var(--accent-primary)]">
                                    {lang === "EN" ? "Your trusted digital kiosk" : "आपका विश्वसनीय डिजिटल कियोस्क"}
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-4 text-xs text-[var(--text-muted)] pt-1">
                            <span className="inline-flex items-center gap-1.5"><MapPin size={16} /> Rajasthan, India</span>
                            <span className="inline-flex items-center gap-1.5 font-metric"><Phone size={16} /> +{config.whatsapp_number || "916377964293"}</span>
                            <span className="inline-flex items-center gap-1.5"><Mail size={16} /> support@krishnaemitra.in</span>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <button onClick={triggerSignIn} className="organic-btn-primary text-sm">
                            <span>{lang === "EN" ? "Student Login" : "छात्र लॉगिन"}</span>
                            <ArrowRight size={18} />
                        </button>
                    </div>
                </DairyCard>
            </footer>

            {/* Scroll To Top */}
            {showScrollTop && (
                <button
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    aria-label="Scroll to top"
                    className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-[var(--accent-primary)] text-[var(--accent-cta-text)] shadow-[var(--shadow-dock)] flex items-center justify-center border-0 cursor-pointer"
                >
                    <ChevronUp size={22} />
                </button>
            )}

            {/* Service Request Modal */}
            <AnimatePresence>
                {showRequestModal && requestModalSvc && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowRequestModal(false)}
                            className="absolute inset-0 bg-black/45 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.97, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.97, y: 10 }}
                            className="relative w-full max-w-md bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-[28px] shadow-[var(--shadow-dock)] p-6 sm:p-8 z-10 space-y-5"
                        >
                            <button
                                onClick={() => setShowRequestModal(false)}
                                className="absolute top-4 right-4 w-12 h-12 rounded-full bg-[var(--bg-recessed)] text-[var(--text-muted)] flex items-center justify-center border-0 cursor-pointer"
                            >
                                <X size={20} />
                            </button>

                            <div className="space-y-1 pr-10">
                                <OrganicBadge tone="soft">{requestModalCatLabel}</OrganicBadge>
                                <h3 className="text-xl font-extrabold font-display pt-1">{requestModalSvc.name}</h3>
                                <p className="font-hand text-lg text-[var(--accent-primary)]">
                                    {lang === "EN" ? "Quick WhatsApp request" : "त्वरित व्हाट्सएप अनुरोध"}
                                </p>
                            </div>

                            <form onSubmit={handleModalSubmit} className="space-y-4">
                                <input
                                    type="text"
                                    required
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                    placeholder={lang === "EN" ? "Your full name" : "आपका पूरा नाम"}
                                    className="organic-input w-full text-sm"
                                />
                                <input
                                    type="tel"
                                    required
                                    value={customerPhone}
                                    onChange={(e) => setCustomerPhone(e.target.value)}
                                    placeholder={lang === "EN" ? "10-digit WhatsApp number" : "10 अंकों का व्हाट्सएप नंबर"}
                                    className="organic-input w-full text-sm font-metric"
                                />
                                <button type="submit" disabled={isSubmittingRequest} className="organic-btn-primary w-full">
                                    {isSubmittingRequest ? <Loader2 size={18} className="animate-spin" /> : <MessageSquare size={18} />}
                                    <span>{lang === "EN" ? "Send Request on WhatsApp" : "व्हाट्सएप पर अनुरोध भेजें"}</span>
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
        </div>
    )
}
