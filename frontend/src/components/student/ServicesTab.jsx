import { useState, useMemo, useEffect, useRef } from "react"
import { Search, ArrowRight, Files } from "lucide-react"
import Fuse from "fuse.js"
import { DairyCard, OrganicBadge } from "../common/OrganicUI"

export default function ServicesTab({
    lang,
    services,
    flatServicesList,
    serviceSearch,
    setServiceSearch,
    handleAutoServiceRequest,
}) {
    const [activeCategory, setActiveCategory] = useState("ALL")
    const [priceFilter, setPriceFilter] = useState("ALL")
    const inputRef = useRef(null)

    const categories = ["ALL", ...Object.keys(services)]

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
        return new Fuse(flatServicesList, {
            keys: ["name", "categoryLabel"],
            threshold: 0.35,
        })
    }, [flatServicesList])

    const filteredServices = useMemo(() => {
        let list = flatServicesList
        if (serviceSearch.trim()) {
            list = fuse.search(serviceSearch).map(res => res.item)
        }
        return list.filter(s => {
            const matchCat = activeCategory === "ALL" || s.categoryKey === activeCategory
            const price = parseFloat(s.price || 50)
            let matchPrice = true
            if (priceFilter === "UNDER_100") matchPrice = price < 100
            else if (priceFilter === "100_500") matchPrice = price >= 100 && price <= 500
            else if (priceFilter === "OVER_500") matchPrice = price > 505
            return matchCat && matchPrice
        })
    }, [flatServicesList, serviceSearch, activeCategory, priceFilter, fuse])

    return (
        <div className="animate-organic-in text-left pb-24 space-y-5">
            {/* Search Bar */}
            <div className="relative w-full">
                <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                    ref={inputRef}
                    type="text"
                    value={serviceSearch}
                    onChange={e => setServiceSearch(e.target.value)}
                    placeholder={lang === "EN" ? "Search services... (press /)" : "सेवाएं खोजें..."}
                    className="organic-input w-full pl-12 pr-14 text-sm"
                />
                <span className="hidden sm:inline-block absolute right-4 top-1/2 -translate-y-1/2 font-metric text-xs px-2 py-0.5 rounded-full bg-[var(--bg-surface)] text-[var(--text-muted)]">
                    /
                </span>
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-2">
                {categories.map((catKey) => {
                    const label = catKey === "ALL" ? (lang === "EN" ? "All Services" : "सभी सेवाएं") : (services[catKey]?.label || catKey)
                    const isActive = activeCategory === catKey
                    return (
                        <button
                            key={catKey}
                            onClick={() => setActiveCategory(catKey)}
                            className={`organic-pill text-xs px-4 ${
                                isActive
                                    ? "bg-[var(--accent-primary)] text-[var(--accent-cta-text)]"
                                    : "bg-[var(--bg-recessed)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            }`}
                        >
                            {label}
                        </button>
                    )
                })}
            </div>

            {/* Price Filter Pills */}
            <div className="flex flex-wrap gap-2 items-center">
                <span className="text-xs font-bold text-[var(--text-muted)] mr-1">
                    {lang === "EN" ? "Price Range:" : "शुल्क:"}
                </span>
                {[
                    { id: "ALL", label: lang === "EN" ? "All Prices" : "सभी दरें" },
                    { id: "UNDER_100", label: "Under ₹100" },
                    { id: "100_500", label: "₹100 - ₹500" },
                    { id: "OVER_500", label: "₹500+" }
                ].map(p => {
                    const isActive = priceFilter === p.id
                    return (
                        <button
                            key={p.id}
                            onClick={() => setPriceFilter(p.id)}
                            className={`organic-pill min-h-[40px] px-3.5 text-xs ${
                                isActive
                                    ? "bg-[var(--accent-soft)] text-[var(--accent-primary)]"
                                    : "bg-[var(--bg-recessed)] text-[var(--text-muted)]"
                            }`}
                        >
                            {p.label}
                        </button>
                    )
                })}
            </div>

            {/* Service Grid */}
            {filteredServices.length === 0 ? (
                <DairyCard className="text-center py-12 space-y-2">
                    <Files size={32} className="mx-auto text-[var(--text-muted)]" />
                    <p className="text-base font-bold font-display">
                        {lang === "EN" ? "No matching services found" : "कोई सेवा नहीं मिली"}
                    </p>
                </DairyCard>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredServices.map((svc, idx) => (
                        <DairyCard key={svc.id || idx} className="flex items-center justify-between gap-4 p-5">
                            <div className="min-w-0 space-y-1.5">
                                <h4 className="text-base font-extrabold font-display leading-snug line-clamp-2">{svc.name}</h4>
                                <div className="flex flex-wrap items-center gap-2">
                                    <OrganicBadge tone="recessed">{svc.categoryLabel}</OrganicBadge>
                                    <span className="font-metric text-xs font-bold px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                                        ₹{svc.price || "50"}
                                    </span>
                                </div>
                            </div>
                            <button
                                onClick={() => handleAutoServiceRequest(svc)}
                                className="organic-btn-primary min-h-[48px] px-4 text-xs shrink-0"
                            >
                                <span>{lang === "EN" ? "Apply" : "आवेदन"}</span>
                                <ArrowRight size={16} />
                            </button>
                        </DairyCard>
                    ))}
                </div>
            )}
        </div>
    )
}
