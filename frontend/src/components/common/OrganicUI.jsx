import React, { useState, useRef } from "react"
import { Sun, Moon, ArrowRight, Check } from "lucide-react"
import { useTheme } from "../../context/ThemeContext"

/**
 * Borderless tonal surface card (DairyCard from DESIGN.md)
 */
export function DairyCard({ children, className = "", onClick, interactive = false, ...props }) {
    const base = interactive || onClick ? "organic-card-interactive" : "organic-card"
    return (
        <div
            onClick={onClick}
            className={`${base} p-5 md:p-6 ${className}`}
            {...props}
        >
            {children}
        </div>
    )
}

/**
 * Layered tonal hero card (StackedHeroCard from DESIGN.md)
 */
export function StackedHeroCard({ children, className = "", withWave = false, ...props }) {
    return (
        <div className={`stacked-hero-card overflow-visible ${className}`} {...props}>
            {withWave && (
                <svg
                    aria-hidden="true"
                    viewBox="0 0 1200 60"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute -bottom-[1px] left-0 w-full h-5 opacity-20"
                >
                    <path
                        d="M0,30 C180,60 360,0 540,30 C720,60 900,0 1080,30 C1140,40 1175,45 1200,30 L1200,60 L0,60 Z"
                        fill="currentColor"
                    />
                </svg>
            )}
            <div className="relative z-10">{children}</div>
        </div>
    )
}

/**
 * Hand-drawn squiggly arrow with optional Caveat annotation
 */
export function SquigglyArrow({ label, className = "", direction = "right" }) {
    const hasDisplayClass = /\b(hidden|block|inline-block|flex|inline-flex|grid|inline-grid)\b/.test(className);
    return (
        <div className={`${hasDisplayClass ? "" : "inline-flex "}items-center gap-2 select-none ${className}`}>
            {label && (
                <span className="font-hand text-xl md:text-2xl font-bold text-[var(--accent-primary)] -rotate-2">
                    {label}
                </span>
            )}
            <svg
                width="44"
                height="24"
                viewBox="0 0 44 24"
                fill="none"
                aria-hidden="true"
                className={`text-[var(--accent-primary)] shrink-0 ${direction === "down" ? "rotate-90" : ""}`}
            >
                <path
                    d="M2 14C8 8 13 18 20 11C26 5 31 15 39 10"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                />
                <path
                    d="M34 5L41 10L35 16"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </div>
    )
}

/**
 * Subtle organic sine-wave edge SVG
 */
export function WaveEdge({ className = "" }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 1440 48"
            preserveAspectRatio="none"
            className={`w-full h-6 text-[var(--bg-canvas)] ${className}`}
        >
            <path
                d="M0,24 C240,48 480,0 720,24 C960,48 1200,0 1440,24 L1440,48 L0,48 Z"
                fill="currentColor"
            />
        </svg>
    )
}

/**
 * Pill-shaped tonal badge (zero borders)
 */
export function OrganicBadge({ children, tone = "soft", className = "" }) {
    const tones = {
        soft: "bg-[var(--accent-soft)] text-[var(--accent-primary)]",
        warm: "bg-[var(--accent-warm-soft)] text-[var(--accent-warm)]",
        danger: "bg-[var(--danger-soft)] text-[var(--danger)]",
        info: "bg-[var(--info-soft)] text-[var(--info)]",
        recessed: "bg-[var(--bg-recessed)] text-[var(--text-muted)]",
    }
    return (
        <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-display ${tones[tone] || tones.soft} ${className}`}
        >
            {children}
        </span>
    )
}

/**
 * Light / Dark theme toggle (48x48 touch target)
 */
export function ThemeToggle({ className = "" }) {
    const { isDark, toggleTheme } = useTheme()
    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Warm Milk-Ivory Mode" : "Pine-Obsidian Dark Mode"}
            className={`w-12 h-12 rounded-full bg-[var(--bg-recessed)] text-[var(--text-primary)] flex items-center justify-center border-0 cursor-pointer transition-transform active:scale-95 hover:opacity-90 ${className}`}
        >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>
    )
}

/**
 * Drag / click-to-confirm pill for high-intent confirmations
 */
export function SwipeConfirmPill({ label = "Slide to confirm", confirmedLabel = "Confirmed", onConfirm, disabled = false }) {
    const [confirmed, setConfirmed] = useState(false)
    const [dragX, setDragX] = useState(0)
    const trackRef = useRef(null)

    const handlePointerDown = (e) => {
        if (disabled || confirmed) return
        const track = trackRef.current
        if (!track) return
        const maxTravel = track.clientWidth - 52
        const startX = e.clientX

        const onMove = (moveEvent) => {
            const delta = Math.max(0, Math.min(maxTravel, moveEvent.clientX - startX))
            setDragX(delta)
            if (delta >= maxTravel * 0.85) {
                cleanup()
                setDragX(maxTravel)
                setConfirmed(true)
                onConfirm?.()
            }
        }
        const cleanup = () => {
            window.removeEventListener("pointermove", onMove)
            window.removeEventListener("pointerup", onUp)
        }
        const onUp = () => {
            cleanup()
            if (!confirmed) setDragX(0)
        }
        window.addEventListener("pointermove", onMove)
        window.addEventListener("pointerup", onUp)
    }

    return (
        <div
            ref={trackRef}
            onClick={() => {
                if (!disabled && !confirmed) {
                    setConfirmed(true)
                    onConfirm?.()
                }
            }}
            className={`relative h-[52px] rounded-full bg-[var(--bg-recessed)] flex items-center justify-center px-14 select-none overflow-hidden cursor-pointer ${disabled ? "opacity-50 pointer-events-none" : ""}`}
        >
            <div
                onPointerDown={handlePointerDown}
                style={{ transform: `translateX(${dragX}px)` }}
                className="absolute left-1.5 top-1.5 w-10 h-10 rounded-full bg-[var(--accent-primary)] text-[var(--accent-cta-text)] flex items-center justify-center transition-transform duration-150"
            >
                {confirmed ? <Check size={18} /> : <ArrowRight size={18} />}
            </div>
            <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                {confirmed ? confirmedLabel : label}
            </span>
        </div>
    )
}
