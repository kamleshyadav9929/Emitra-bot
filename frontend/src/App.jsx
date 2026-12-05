import { Routes, Route, useNavigate, useLocation, Navigate, Link } from "react-router-dom"
import { useEffect, useState } from "react"
import { useAuth as useClerkAuth, useUser, Show, UserButton } from "@clerk/react"
import { AdminSidebar } from "./components/admin/AdminSidebar"
import CommandPalette from "./components/admin/CommandPalette"
import Dashboard from "./pages/admin/Dashboard"
import SendNotification from "./pages/admin/SendNotification"
import Students from "./pages/admin/Students"
import Logs from "./pages/admin/Logs"
import ServiceRequests from "./pages/admin/ServiceRequests"
import BotManager from "./pages/admin/BotManager"
import AdminServices from "./pages/admin/AdminServices"
import AdminApplications from "./pages/admin/AdminApplications"
import AdminExams from "./pages/admin/AdminExams"
import StudentPanel from "./pages/student/StudentPanel"
import Landing from "./pages/student/Landing"

import { Layers, Bell, Search, Menu, ShieldAlert } from "lucide-react"
import { LanguageProvider } from "./context/LanguageContext"
import { AuthProvider, useAuth as useStudentAuth } from "./context/AuthContext"
import { DairyCard, OrganicBadge, ThemeToggle } from "./components/common/OrganicUI"

// Dynamic home page: renders StudentPanel if logged in, Landing page if logged out
function StudentPortalHome() {
    const { isLoggedIn, isLoaded, isAdmin } = useStudentAuth()
    if (!isLoaded) return <ClerkLoadingSpinner />
    if (isAdmin) return <Navigate to="/admin" replace />
    return isLoggedIn ? <StudentPanel /> : <Landing />
}

// Private route for student dashboard
function StudentDashboardRoute() {
    const { isLoggedIn, isLoaded } = useStudentAuth()
    if (!isLoaded) return <ClerkLoadingSpinner />
    return isLoggedIn ? <StudentPanel /> : <Navigate to="/" replace />
}

// ── Loading Spinner ───────────────────────────────────────────────────────────
import Logo from "./components/common/Logo"
function ClerkLoadingSpinner() {
    const [showWake, setShowWake] = useState(false)

    useEffect(() => {
        const timer = setTimeout(() => setShowWake(true), 4000)
        return () => clearTimeout(timer)
    }, [])

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-primary)] px-4">
            <div className="flex flex-col items-center gap-6 text-center max-w-xs">
                <div className="w-20 h-20 rounded-[28px] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] flex items-center justify-center p-2">
                    <Logo className="w-14 h-14 rounded-full" />
                </div>

                <div className="space-y-1.5">
                    <h2 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] font-display">
                        Krishna Emitra
                    </h2>
                    <p className="font-hand text-xl text-[var(--accent-primary)]">
                        Preparing your student space...
                    </p>
                </div>

                <div className="w-48 h-2.5 rounded-full bg-[var(--bg-recessed)] overflow-hidden">
                    <div className="h-full w-1/2 rounded-full skeleton-shimmer bg-[var(--accent-primary)]/40" />
                </div>

                {showWake && (
                    <div className="mt-2 p-4 rounded-[20px] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-1.5 animate-organic-in">
                        <OrganicBadge tone="warm">Waking up server</OrganicBadge>
                        <p className="text-xs text-[var(--text-muted)] leading-relaxed pt-1">
                            Free-tier database server is spinning up. This can take up to 30 seconds.
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}

// ── Admin allowlist — loaded from env at build time ──────────────────────────
const ADMIN_EMAILS = (import.meta.env.VITE_ADMIN_EMAILS || "")
    .split(",")
    .map(e => e.trim().toLowerCase())
    .filter(Boolean)

// ── Access Denied screen ──────────────────────────────────────────────────────
function AccessDenied() {
    const { signOut } = useClerkAuth()
    return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] px-6">
            <DairyCard className="flex flex-col items-center gap-5 max-w-sm text-center p-8">
                <div className="w-16 h-16 rounded-[22px] bg-[var(--danger-soft)] text-[var(--danger)] flex items-center justify-center">
                    <ShieldAlert size={28} />
                </div>
                <div className="space-y-2">
                    <OrganicBadge tone="danger">Access Denied</OrganicBadge>
                    <h1 className="text-2xl font-extrabold text-[var(--text-primary)] font-display">Not Authorised</h1>
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                        Your account does not have admin privileges. Please contact the bureau administrator.
                    </p>
                </div>
                <button
                    onClick={() => signOut({ redirectUrl: "/" })}
                    className="organic-btn-primary w-full"
                >
                    Sign out &amp; go back
                </button>
            </DairyCard>
        </div>
    )
}

// ── Private Route (admin-only, Clerk-powered) ──────────────────────────────────
function PrivateRoute({ children }) {
    const { isSignedIn, isLoaded } = useClerkAuth()
    const { user } = useUser()

    if (!isLoaded) return <ClerkLoadingSpinner />
    if (!isSignedIn) return <Navigate to="/" replace />

    // Check email against allowlist
    const email = user?.primaryEmailAddress?.emailAddress?.toLowerCase() || ""
    const isAdmin = ADMIN_EMAILS.includes(email)
    if (!isAdmin) return <AccessDenied />

    return children
}

// ── Layout Components ─────────────────────────────────────────────────────────

function AdminLayout({ children }) {
    const location = useLocation()
    const navigate = useNavigate()
    const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false)
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)

    useEffect(() => {
        const handleKeys = (event) => {
            if ((event.ctrlKey || event.metaKey) && event.key === "k") {
                event.preventDefault()
                setIsCommandPaletteOpen((prev) => !prev)
                return
            }
            if (event.key === "Escape") { setIsCommandPaletteOpen(false); return }
            if (["INPUT", "TEXTAREA"].includes(event.target.tagName)) return
            if (event.key === "1") navigate("/admin")
            if (event.key === "2") navigate("/admin/send")
            if (event.key === "3") navigate("/admin/students")
            if (event.key === "4") navigate("/admin/requests")
            if (event.key === "5") navigate("/admin/bot-manager")
        }
        window.addEventListener("keydown", handleKeys)
        return () => window.removeEventListener("keydown", handleKeys)
    }, [navigate])

    return (
        <div className="flex flex-col lg:flex-row bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-screen">
            <AdminSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            {isCommandPaletteOpen && (
                <CommandPalette onClose={() => setIsCommandPaletteOpen(false)} />
            )}

            <main className="flex-1 min-w-0 flex flex-col lg:ml-[284px]">
                <div className="lg:hidden sticky top-3 z-40 px-4 pt-3 flex items-center justify-between">
                    <button
                        onClick={() => setIsSidebarOpen(true)}
                        className="floating-dock w-12 h-12 flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
                        aria-label="Open Menu"
                    >
                        <Menu size={22} />
                    </button>
                    <ThemeToggle className="shadow-[var(--shadow-dock)]" />
                </div>
                <div className="max-w-[1220px] w-full mx-auto px-4 sm:px-8 py-6 sm:py-9">
                    {children}
                </div>
            </main>
        </div>
    )
}


function App() {
    return (
        <LanguageProvider>
        <AuthProvider>
        <Routes>
            {/* ── Public Student Portal ─────────────────────────────────────── */}
            <Route path="/" element={<StudentPortalHome />} />
            <Route path="/login" element={<Navigate to="/" replace />} />
            <Route path="/:tab" element={<StudentPanel />} />
            <Route path="/services/:category" element={<StudentPanel />} />


            {/* ── Admin Auth ────────────────────────────────────────────────── */}

            {/* ── Admin Dashboard (Nested) ──────────────────────────────────── */}
            <Route path="/admin" element={<PrivateRoute><AdminLayout><Dashboard /></AdminLayout></PrivateRoute>} />
            <Route path="/admin/send" element={<PrivateRoute><AdminLayout><SendNotification /></AdminLayout></PrivateRoute>} />
            <Route path="/admin/students" element={<PrivateRoute><AdminLayout><Students /></AdminLayout></PrivateRoute>} />
            <Route path="/admin/requests" element={<PrivateRoute><AdminLayout><ServiceRequests /></AdminLayout></PrivateRoute>} />
            <Route path="/admin/exam-forms" element={<PrivateRoute><AdminLayout><AdminApplications /></AdminLayout></PrivateRoute>} />
            <Route path="/admin/exam-manager" element={<PrivateRoute><AdminLayout><AdminExams /></AdminLayout></PrivateRoute>} />
            <Route path="/admin/logs" element={<PrivateRoute><AdminLayout><Logs /></AdminLayout></PrivateRoute>} />
            <Route path="/admin/services" element={<PrivateRoute><AdminLayout><AdminServices /></AdminLayout></PrivateRoute>} />
            <Route path="/admin/bot-manager" element={<PrivateRoute><AdminLayout><BotManager /></AdminLayout></PrivateRoute>} />

            {/* Fallback to Public Home */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </AuthProvider>
        </LanguageProvider>
    )
}

export default App
