import { useState, useMemo, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "motion/react"
import { Loader2, CheckCircle2, User, Phone, AlertCircle, Search, ArrowRight, ArrowLeft, ExternalLink, Send } from "lucide-react"
import { useAuth } from "../../context/AuthContext"
import { useLanguage } from "../../context/LanguageContext"
import * as api from "../../api"

export default function OnboardingModal({ isOpen, exams }) {
    const { user, login } = useAuth()
    const { lang } = useLanguage()

    const [step, setStep] = useState(1)
    const [status, setStatus] = useState("idle")
    const [errorMsg, setErrorMsg] = useState("")

    const defaultName = user?.name && user.name !== "Unknown" ? user.name : ""
    const [name, setName] = useState(defaultName)
    const initialPhone = (user?.phone && !user.phone.startsWith("CLERK_TEMP_") && !user.phone.startsWith("BOT_TEMP_")) ? user.phone : ""
    const [phone, setPhone] = useState(initialPhone)
    const [gender, setGender] = useState("")
    const [category, setCategory] = useState("General")

    const [selectedExams, setSelectedExams] = useState([])
    const [examSearch, setExamSearch] = useState("")

    const [telegramStatus, setTelegramStatus] = useState("idle")
    const [botUrl, setBotUrl] = useState("https://t.me/Kamlesh6377_bot")
    const [linkToken, setLinkToken] = useState(null)
    const pollRef = useRef(null)

    const toggleExam = (examName) => {
        if (selectedExams.includes(examName)) {
            setSelectedExams(selectedExams.filter(e => e !== examName))
        } else {
            setSelectedExams([...selectedExams, examName])
        }
    }

    const filteredExams = useMemo(() => {
        if (!exams) return []
        return exams.filter(ex => ex.name.toLowerCase().includes(examSearch.toLowerCase()))
    }, [exams, examSearch])

    const handleNextStep1 = () => {
        if (!name.trim()) {
            setErrorMsg(lang === "EN" ? "Name is required." : "नाम आवश्यक है।")
            return
        }
        const cleanPhone = phone.replace(/\D/g, '').slice(-10)
        if (phone && (!cleanPhone || !/^[6-9]\d{9}$/.test(cleanPhone))) {
            setErrorMsg(lang === "EN" ? "Please enter a valid 10-digit Indian phone number." : "कृपया वैध 10-अंकीय भारतीय फोन नंबर दर्ज करें।")
            return
        }
        if (!gender) {
            setErrorMsg(lang === "EN" ? "Please select your gender." : "कृपया अपना लिंग चुनें।")
            return
        }
        setErrorMsg("")
        setStep(2)
    }

    const handleNextStep2 = () => {
        setErrorMsg("")
        if (user?.is_telegram_linked) {
            submitOnboarding()
        } else {
            setStep(3)
        }
    }

    useEffect(() => {
        if (step !== 3 || telegramStatus !== "idle") return
        let cancelled = false
        setTelegramStatus("waiting")

        const generateToken = async () => {
            try {
                const controller = new AbortController()
                const timeoutId = setTimeout(() => controller.abort(), 6000)
                const res = await api.createLoginToken(controller.signal)
                clearTimeout(timeoutId)
                if (!cancelled && res.success && res.token) {
                    setLinkToken(res.token)
                    setBotUrl(res.bot_url)
                }
            } catch (err) {
                console.error("Failed to generate telegram link token (using fallback)", err)
            }
        }
        generateToken()
        return () => { cancelled = true }
    }, [step, telegramStatus])

    useEffect(() => {
        if (step !== 3 || !linkToken || telegramStatus !== "waiting") return
        let failedAttempts = 0
        if (pollRef.current) clearInterval(pollRef.current)

        pollRef.current = setInterval(async () => {
            try {
                const res = await api.checkLoginStatus(linkToken)
                failedAttempts = 0
                if (res.success && (res.status === "success" || res.status === "awaiting_onboarding")) {
                    clearInterval(pollRef.current)
                    pollRef.current = null
                    setTelegramStatus("connected")
                    setTimeout(() => { submitOnboarding() }, 1800)
                }
            } catch {
                failedAttempts++
                if (failedAttempts >= 8) {
                    clearInterval(pollRef.current)
                    pollRef.current = null
                }
            }
        }, 2000)

        return () => {
            if (pollRef.current) {
                clearInterval(pollRef.current)
                pollRef.current = null
            }
        }
    }, [step, linkToken, telegramStatus])

    useEffect(() => {
        return () => {
            if (pollRef.current) {
                clearInterval(pollRef.current)
                pollRef.current = null
            }
        }
    }, [])

    const submitOnboarding = async () => {
        const cleanPhone = phone.replace(/\D/g, '').slice(-10)
        setStatus("loading")
        setErrorMsg("")
        try {
            const res = await api.onboardStudent({
                name: name.trim(),
                phone: cleanPhone,
                gender: gender,
                exam_preferences: selectedExams
            })

            if (res.success && res.student) {
                const phoneVal = cleanPhone || res.student.phone_number
                if (phoneVal) {
                    localStorage.setItem(`category_${phoneVal}`, category)
                }
                login(localStorage.getItem("student_token") || null, {
                    ...res.student,
                    category: category
                })
                setStatus("success")
            } else {
                setStatus("error")
                setErrorMsg(res.error || "Failed to save profile. Please try again.")
                setStep(1)
            }
        } catch (err) {
            console.error("Onboarding failed", err)
            setStatus("error")
            const rawMsg = err?.message || ""
            let msg = rawMsg
            if (rawMsg.includes("already registered") || rawMsg.includes("users_phone_key") || rawMsg.includes("duplicate key") || rawMsg.includes("23505")) {
                msg = lang === "EN"
                    ? "This mobile number is already registered with another account."
                    : "यह मोबाइल नंबर पहले से ही किसी अन्य खाते के साथ पंजीकृत है।"
            }
            setErrorMsg(msg || (lang === "EN"
                ? "Could not connect to backend server. Please check your internet."
                : "सर्वर से कनेक्ट नहीं हो सका। कृपया अपना इंटरनेट जांचें।"))
            setStep(1)
        }
    }

    const handleFinish = (e) => {
        e?.preventDefault()
        submitOnboarding()
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/45 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.97, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.97, y: 10 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="relative w-full max-w-md bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-[28px] shadow-[var(--shadow-dock)] overflow-hidden z-10 flex flex-col max-h-[88vh]"
                    >
                        <div className="px-6 py-5 bg-[var(--bg-recessed)]/50 shrink-0 text-center relative">
                            {step > 1 && status === "idle" && (
                                <button
                                    onClick={() => setStep(step - 1)}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[var(--bg-surface)] text-[var(--text-primary)] flex items-center justify-center border-0 cursor-pointer"
                                    aria-label="Back"
                                >
                                    <ArrowLeft size={20} />
                                </button>
                            )}
                            <h2 className="text-xl font-extrabold tracking-tight font-display">
                                {lang === "EN" ? "Welcome to e-Mitra" : "ई-मित्र में आपका स्वागत है"}
                            </h2>
                            <p className="font-hand text-lg text-[var(--accent-primary)] mt-0.5">
                                {lang === "EN"
                                    ? (step === 1 ? "Step 1: Basic Information" : step === 2 ? "Step 2: Select Exams" : "Step 3: Stay Updated")
                                    : (step === 1 ? "चरण 1: बुनियादी जानकारी" : step === 2 ? "चरण 2: परीक्षा चुनें" : "चरण 3: अपडेट रहें")}
                            </p>

                            {status === "idle" && (
                                <div className="w-full bg-[var(--bg-recessed)] h-2 mt-4 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-[var(--accent-primary)] rounded-full transition-all duration-300"
                                        style={{ width: `${(step / (user?.is_telegram_linked ? 2 : 3)) * 100}%` }}
                                    />
                                </div>
                            )}
                        </div>

                        <div className="p-5 sm:p-6 flex-1 overflow-y-auto text-left">
                            {status === "loading" || status === "success" ? (
                                <div className="flex flex-col items-center justify-center py-10 space-y-4 text-center w-full">
                                    {status === "loading" ? (
                                        <>
                                            <Loader2 className="w-10 h-10 text-[var(--accent-primary)] animate-spin" />
                                            <div className="space-y-1">
                                                <h3 className="text-lg font-extrabold font-display">
                                                    {lang === "EN" ? "Just a moment..." : "बस एक पल..."}
                                                </h3>
                                                <p className="text-sm text-[var(--text-muted)]">
                                                    {lang === "EN" ? "We are customizing your dashboard" : "हम आपका डैशबोर्ड अनुकूलित कर रहे हैं"}
                                                </p>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <motion.div
                                                initial={{ scale: 0.8 }}
                                                animate={{ scale: 1 }}
                                                className="w-16 h-16 bg-[var(--accent-soft)] rounded-[22px] flex items-center justify-center text-[var(--accent-primary)]"
                                            >
                                                <CheckCircle2 size={32} />
                                            </motion.div>
                                            <div className="space-y-1">
                                                <h3 className="text-lg font-extrabold text-[var(--accent-primary)] font-display">
                                                    {lang === "EN" ? "All Set!" : "सब तैयार है!"}
                                                </h3>
                                                <p className="text-sm text-[var(--text-muted)]">
                                                    {lang === "EN" ? "Enjoy your personalized dashboard." : "अपने व्यक्तिगत डैशबोर्ड का आनंद लें।"}
                                                </p>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-5">
                                    {errorMsg && (
                                        <div className="bg-[var(--danger-soft)] text-[var(--danger)] p-3.5 rounded-[18px] text-xs font-bold flex items-center gap-2">
                                            <AlertCircle size={18} className="shrink-0" />
                                            <span>{errorMsg}</span>
                                        </div>
                                    )}

                                    {step === 1 && (
                                        <div className="space-y-4">
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-bold text-[var(--text-muted)] ml-1">
                                                    {lang === "EN" ? "Your Name" : "आपका नाम"} *
                                                </label>
                                                <div className="relative">
                                                    <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                                                    <input
                                                        type="text"
                                                        value={name}
                                                        onChange={(e) => setName(e.target.value)}
                                                        className="organic-input w-full pl-11 text-sm"
                                                        placeholder={lang === "EN" ? "Enter your full name" : "अपना पूरा नाम दर्ज करें"}
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-bold text-[var(--text-muted)] ml-1">
                                                    {lang === "EN" ? "Phone Number" : "फ़ोन नंबर"} *
                                                </label>
                                                <div className="relative">
                                                    <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                                                    <input
                                                        type="tel"
                                                        value={phone}
                                                        onChange={(e) => setPhone(e.target.value)}
                                                        className="organic-input w-full pl-11 text-sm font-metric"
                                                        placeholder={lang === "EN" ? "10-digit mobile number" : "10 अंकों का मोबाइल नंबर"}
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-bold text-[var(--text-muted)] ml-1">
                                                    {lang === "EN" ? "Gender" : "लिंग"} *
                                                </label>
                                                <div className="grid grid-cols-3 gap-2.5">
                                                    {["Male", "Female", "Other"].map(g => (
                                                        <button
                                                            type="button"
                                                            key={g}
                                                            onClick={() => setGender(g)}
                                                            className={`min-h-[48px] rounded-[18px] text-sm font-bold border-0 cursor-pointer transition-all ${
                                                                gender === g
                                                                    ? "bg-[var(--accent-primary)] text-[var(--accent-cta-text)]"
                                                                    : "bg-[var(--bg-recessed)] text-[var(--text-primary)]"
                                                            }`}
                                                        >
                                                            {lang === "EN" ? g : (g === "Male" ? "पुरुष" : g === "Female" ? "महिला" : "अन्य")}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-bold text-[var(--text-muted)] ml-1">
                                                    {lang === "EN" ? "Social Category" : "सामाजिक श्रेणी"}
                                                </label>
                                                <div className="grid grid-cols-5 gap-2">
                                                    {["General", "OBC", "SC", "ST", "EWS"].map(cat => (
                                                        <button
                                                            type="button"
                                                            key={cat}
                                                            onClick={() => setCategory(cat)}
                                                            className={`min-h-[44px] rounded-full text-xs font-bold border-0 cursor-pointer transition-all ${
                                                                category === cat
                                                                    ? "bg-[var(--accent-primary)] text-[var(--accent-cta-text)]"
                                                                    : "bg-[var(--bg-recessed)] text-[var(--text-primary)]"
                                                            }`}
                                                        >
                                                            {cat}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="pt-2">
                                                <button onClick={handleNextStep1} className="organic-btn-primary w-full">
                                                    <span>{lang === "EN" ? "Next Step" : "अगला चरण"}</span>
                                                    <ArrowRight size={18} />
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {step === 2 && (
                                        <div className="space-y-4">
                                            <div className="relative">
                                                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                                                <input
                                                    type="text"
                                                    value={examSearch}
                                                    onChange={(e) => setExamSearch(e.target.value)}
                                                    className="organic-input w-full pl-11 text-sm"
                                                    placeholder={lang === "EN" ? "Search exams..." : "परीक्षाएं खोजें..."}
                                                />
                                            </div>

                                            <div className="max-h-[42vh] overflow-y-auto space-y-2.5 pr-1">
                                                {filteredExams.length > 0 ? (
                                                    filteredExams.map(exam => {
                                                        const active = selectedExams.includes(exam.name)
                                                        return (
                                                            <div
                                                                key={exam.id}
                                                                onClick={() => toggleExam(exam.name)}
                                                                className={`rounded-[18px] p-3.5 flex items-center justify-between gap-3 cursor-pointer transition-all ${
                                                                    active
                                                                        ? "bg-[var(--accent-soft)] text-[var(--accent-primary)]"
                                                                        : "bg-[var(--bg-recessed)] text-[var(--text-primary)]"
                                                                }`}
                                                            >
                                                                <div>
                                                                    <div className="text-sm font-bold leading-snug">{exam.name}</div>
                                                                    <div className="text-xs text-[var(--text-muted)] font-semibold">{exam.category}</div>
                                                                </div>
                                                                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                                                                    active ? "bg-[var(--accent-primary)] text-[var(--accent-cta-text)]" : "bg-[var(--bg-surface)]"
                                                                }`}>
                                                                    {active && <CheckCircle2 size={14} />}
                                                                </div>
                                                            </div>
                                                        )
                                                    })
                                                ) : (
                                                    <div className="text-sm text-[var(--text-muted)] text-center py-6">
                                                        {lang === "EN" ? "No exams found." : "कोई परीक्षा नहीं मिली।"}
                                                    </div>
                                                )}
                                            </div>

                                            <button onClick={handleNextStep2} className="organic-btn-primary w-full">
                                                {lang === "EN" ? "Continue" : "जारी रखें"}
                                            </button>
                                        </div>
                                    )}

                                    {step === 3 && (
                                        <div className="space-y-5 text-center">
                                            {telegramStatus === "connected" ? (
                                                <div className="flex flex-col items-center justify-center py-6 space-y-4">
                                                    <motion.div
                                                        initial={{ scale: 0.8 }}
                                                        animate={{ scale: 1 }}
                                                        className="w-16 h-16 bg-[var(--accent-soft)] rounded-[22px] flex items-center justify-center text-[var(--accent-primary)]"
                                                    >
                                                        <CheckCircle2 size={32} />
                                                    </motion.div>
                                                    <h3 className="text-lg font-extrabold text-[var(--accent-primary)] font-display">
                                                        {lang === "EN" ? "Telegram Connected!" : "टेलीग्राम जुड़ गया!"}
                                                    </h3>
                                                    <p className="text-sm text-[var(--text-muted)]">
                                                        {lang === "EN"
                                                            ? "You'll now receive instant notifications on Telegram."
                                                            : "अब आपको टेलीग्राम पर त्वरित सूचनाएं प्राप्त होंगी।"}
                                                    </p>
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="bg-[var(--accent-soft)] text-[var(--accent-primary)] w-16 h-16 rounded-[22px] flex items-center justify-center mx-auto">
                                                        <Send size={28} />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-xl font-extrabold font-display">
                                                            {lang === "EN" ? "Connect Telegram Bot" : "टेलीग्राम बॉट से जुड़ें"}
                                                        </h3>
                                                        <p className="text-sm text-[var(--text-muted)] mt-1.5 leading-relaxed">
                                                            {lang === "EN"
                                                                ? "Receive instant exam alerts and download admit cards directly on Telegram."
                                                                : "त्वरित सूचनाएं प्राप्त करने और सीधे अपने फोन पर एडमिट कार्ड डाउनलोड करने के लिए जुड़ें।"}
                                                        </p>
                                                    </div>

                                                    <div className="space-y-3">
                                                        <a
                                                            href={botUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="organic-btn-primary w-full no-underline"
                                                        >
                                                            <span>{lang === "EN" ? "Open Telegram Bot" : "टेलीग्राम बॉट खोलें"}</span>
                                                            <ExternalLink size={18} />
                                                        </a>

                                                        {telegramStatus === "waiting" && linkToken && (
                                                            <div className="p-3.5 bg-[var(--bg-recessed)] rounded-[18px] flex items-center justify-center gap-2.5">
                                                                <Loader2 className="w-4 h-4 text-[var(--accent-primary)] animate-spin shrink-0" />
                                                                <p className="text-xs font-semibold text-[var(--text-muted)]">
                                                                    {lang === "EN"
                                                                        ? "Waiting for you to press 'Start' in the bot..."
                                                                        : "बॉट में 'Start' दबाने का इंतज़ार कर रहे हैं..."}
                                                                </p>
                                                            </div>
                                                        )}

                                                        <button onClick={handleFinish} className="organic-btn-secondary w-full">
                                                            {lang === "EN" ? "Skip for now" : "अभी छोड़ें"}
                                                        </button>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    )
}
