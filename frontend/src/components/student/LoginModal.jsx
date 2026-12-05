import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "motion/react"
import { MessageSquare, Loader2, CheckCircle2, AlertCircle, X, ExternalLink, Mail } from "lucide-react"
import { useAuth } from "../../context/AuthContext"
import { useLanguage } from "../../context/LanguageContext"
import { useClerk, useUser } from "@clerk/react"
import { useNavigate } from "react-router-dom"
import * as api from "../../api"
import { SquigglyArrow } from "../common/OrganicUI"

export default function LoginModal({ isOpen, onClose }) {
    const { login } = useAuth()
    const { lang } = useLanguage()
    const { openSignIn } = useClerk()
    const { isSignedIn, isLoaded: isClerkLoaded } = useUser()
    const navigate = useNavigate()
    const [token, setToken] = useState(null)
    const [botUrl, setBotUrl] = useState("")
    const [status, setStatus] = useState("idle")
    const [errorMsg, setErrorMsg] = useState("")
    const pollIntervalRef = useRef(null)

    const startLoginSession = async () => {
        setStatus("loading")
        setErrorMsg("")
        try {
            const res = await api.createLoginToken()
            if (res.success && res.token) {
                setToken(res.token)
                setBotUrl(res.bot_url)
                setStatus("pending")
            } else {
                setStatus("error")
                setErrorMsg("Failed to start login session. Please try again.")
            }
        } catch (err) {
            console.error("Login token generation failed", err)
            setStatus("error")
            setErrorMsg("Could not connect to backend server. Please check your internet.")
        }
    }

    useEffect(() => {
        if (isOpen) {
            startLoginSession()
        } else {
            setToken(null)
            setBotUrl("")
            setStatus("idle")
            if (pollIntervalRef.current) {
                clearInterval(pollIntervalRef.current)
                pollIntervalRef.current = null
            }
        }
        return () => {
            if (pollIntervalRef.current) {
                clearInterval(pollIntervalRef.current)
            }
        }
    }, [isOpen])

    useEffect(() => {
        let failedAttempts = 0
        if (token && (status === "pending" || status === "awaiting_onboarding")) {
            if (pollIntervalRef.current) clearInterval(pollIntervalRef.current)

            pollIntervalRef.current = setInterval(async () => {
                try {
                    const res = await api.checkLoginStatus(token)
                    failedAttempts = 0
                    if (res.success) {
                        if (res.status === "success" && res.token && res.user) {
                            clearInterval(pollIntervalRef.current)
                            pollIntervalRef.current = null
                            setStatus("success")
                            setTimeout(() => {
                                login(res.token, res.user)
                                onClose()
                            }, 1500)
                        } else if (res.status === "awaiting_onboarding") {
                            setStatus("awaiting_onboarding")
                        } else if (res.status === "expired") {
                            clearInterval(pollIntervalRef.current)
                            pollIntervalRef.current = null
                            setStatus("expired")
                        }
                    }
                } catch (err) {
                    console.error("Polling login status failed", err)
                    failedAttempts += 1
                    if (failedAttempts >= 5) {
                        clearInterval(pollIntervalRef.current)
                        pollIntervalRef.current = null
                        setStatus("error")
                        setErrorMsg(
                            lang === "EN"
                                ? "Could not connect to backend server. Please check your internet or make sure the server is running."
                                : "सर्वर से कनेक्ट नहीं हो सका। कृपया अपना इंटरनेट चेक करें या सुनिश्चित करें कि सर्वर चालू है।"
                        )
                    }
                }
            }, 2000)
        }

        return () => {
            if (pollIntervalRef.current && status !== "pending" && status !== "awaiting_onboarding") {
                clearInterval(pollIntervalRef.current)
                pollIntervalRef.current = null
            }
        }
    }, [token, status, lang])

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="absolute inset-0 bg-black/45 backdrop-blur-sm"
                        onClick={onClose}
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.97, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.97, y: 10 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="relative w-full max-w-md bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-[28px] shadow-[var(--shadow-dock)] p-6 sm:p-8 overflow-hidden z-10 text-center"
                    >
                        <button
                            onClick={onClose}
                            aria-label="Close"
                            className="absolute top-4 right-4 w-12 h-12 rounded-full bg-[var(--bg-recessed)] text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center justify-center border-0 cursor-pointer transition-transform active:scale-95"
                        >
                            <X size={20} />
                        </button>

                        <div className="space-y-6 py-3">
                            {status === "loading" && (
                                <div className="flex flex-col items-center justify-center py-8 space-y-4">
                                    <div className="w-14 h-14 rounded-[20px] bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center">
                                        <Loader2 className="w-7 h-7 animate-spin" />
                                    </div>
                                    <p className="text-sm font-semibold text-[var(--text-muted)]">
                                        {lang === "EN" ? "Generating secure login session..." : "सुरक्षित लॉगिन सत्र जनरेट हो रहा है..."}
                                    </p>
                                </div>
                            )}

                            {status === "error" && (
                                <div className="flex flex-col items-center justify-center py-5 space-y-4">
                                    <div className="w-14 h-14 bg-[var(--danger-soft)] rounded-[20px] flex items-center justify-center text-[var(--danger)]">
                                        <AlertCircle size={26} />
                                    </div>
                                    <h3 className="text-xl font-extrabold font-display">Connection Error</h3>
                                    <p className="text-sm text-[var(--text-muted)] max-w-xs mx-auto leading-relaxed">
                                        {errorMsg}
                                    </p>
                                    <button onClick={startLoginSession} className="organic-btn-primary w-full">
                                        Retry Connection
                                    </button>
                                </div>
                            )}

                            {status === "expired" && (
                                <div className="flex flex-col items-center justify-center py-5 space-y-4">
                                    <div className="w-14 h-14 bg-[var(--accent-warm-soft)] rounded-[20px] flex items-center justify-center text-[var(--accent-warm)]">
                                        <AlertCircle size={26} />
                                    </div>
                                    <h3 className="text-xl font-extrabold font-display">Session Expired</h3>
                                    <p className="text-sm text-[var(--text-muted)] max-w-xs mx-auto leading-relaxed">
                                        {lang === "EN" ? "The login link has expired. Please generate a new link to sign in." : "लॉगिन लिंक समाप्त हो गया है। कृपया साइन इन करने के लिए एक नया लिंक जनरेट करें।"}
                                    </p>
                                    <button onClick={startLoginSession} className="organic-btn-primary w-full">
                                        {lang === "EN" ? "Generate New Link" : "नया लिंक बनाएं"}
                                    </button>
                                </div>
                            )}

                            {status === "success" && (
                                <div className="flex flex-col items-center justify-center py-8 space-y-4">
                                    <motion.div
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        className="w-16 h-16 bg-[var(--accent-soft)] rounded-[22px] flex items-center justify-center text-[var(--accent-primary)]"
                                    >
                                        <CheckCircle2 size={32} />
                                    </motion.div>
                                    <h3 className="text-xl font-extrabold font-display">
                                        {lang === "EN" ? "Authentication Successful" : "सत्यापन सफल रहा"}
                                    </h3>
                                    <p className="text-sm text-[var(--text-muted)]">
                                        {lang === "EN" ? "Logging you into your dashboard..." : "आपको डैशबोर्ड में लॉग इन किया जा रहा है..."}
                                    </p>
                                </div>
                            )}

                            {(status === "pending" || status === "awaiting_onboarding") && (
                                <div className="space-y-5">
                                    <div className="space-y-2">
                                        <div className="w-14 h-14 bg-[var(--accent-soft)] rounded-[20px] flex items-center justify-center text-[var(--accent-primary)] mx-auto">
                                            <MessageSquare size={24} />
                                        </div>
                                        <h3 className="text-2xl font-extrabold font-display">
                                            {lang === "EN" ? "Login with Telegram" : "टेलीग्राम से लॉग इन करें"}
                                        </h3>
                                        <p className="text-sm text-[var(--text-muted)] max-w-xs mx-auto leading-relaxed">
                                            {lang === "EN"
                                                ? "Instant sign-in with Telegram. No password or OTP required."
                                                : "टेलीग्राम से तुरंत साइन इन करें। पासवर्ड या ओटीपी की आवश्यकता नहीं।"}
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex justify-center">
                                            <SquigglyArrow label={lang === "EN" ? "one tap!" : "एक क्लिक!"} />
                                        </div>
                                        <a
                                            href={botUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="organic-btn-primary w-full no-underline"
                                        >
                                            <span>{lang === "EN" ? "Open Telegram Bot" : "टेलीग्राम बॉट खोलें"}</span>
                                            <ExternalLink size={18} />
                                        </a>
                                    </div>

                                    <div className="py-1">
                                        <span className="font-hand text-lg text-[var(--text-muted)]">
                                            {lang === "EN" ? "— or continue with —" : "— या जारी रखें —"}
                                        </span>
                                    </div>

                                    <button
                                        disabled={!isClerkLoaded}
                                        onClick={() => {
                                            if (!isClerkLoaded) return
                                            onClose()
                                            if (isSignedIn) {
                                                navigate("/dashboard")
                                            } else {
                                                openSignIn({
                                                    afterSignInUrl: window.location.origin + "/dashboard",
                                                    afterSignUpUrl: window.location.origin + "/dashboard",
                                                })
                                            }
                                        }}
                                        className="organic-btn-secondary w-full"
                                    >
                                        {!isClerkLoaded ? <Loader2 size={18} className="animate-spin" /> : <Mail size={18} />}
                                        <span>{lang === "EN" ? "Sign in with Google / Email" : "गूगल / ईमेल से साइन इन करें"}</span>
                                    </button>

                                    <div className="p-4 bg-[var(--bg-recessed)] rounded-[18px] flex items-center justify-center gap-3">
                                        <Loader2 className="w-4 h-4 text-[var(--accent-primary)] animate-spin shrink-0" />
                                        <p className="text-xs font-semibold text-[var(--text-muted)] text-left leading-normal">
                                            {status === "pending"
                                                ? (lang === "EN"
                                                    ? "Awaiting your click on 'Start' in the bot..."
                                                    : "बॉट में 'Start' दबाने का इंतज़ार कर रहे हैं...")
                                                : (lang === "EN"
                                                    ? "Almost done! Click 'Share Contact' in the Telegram bot..."
                                                    : "बस होने ही वाला है! टेलीग्राम बॉट में 'Share Contact' पर क्लिक करें...")}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    )
}
