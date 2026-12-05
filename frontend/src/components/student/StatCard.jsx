import React from 'react'
import { motion } from "motion/react"
import useCountUp from "../../hooks/useCountUp"

const StatCard = ({ value, suffix, label, sublabel, icon: Icon, delay = 0 }) => {
    const { count, ref } = useCountUp(value)
    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2, delay }}
            className="organic-card p-5 flex items-center gap-4"
        >
            <div className="w-12 h-12 bg-[var(--accent-soft)] text-[var(--accent-primary)] rounded-[18px] flex items-center justify-center shrink-0">
                <Icon size={22} />
            </div>
            <div className="flex flex-col min-w-0">
                <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-metric font-bold tabular-nums tracking-tight text-[var(--text-primary)]">{count}</span>
                    {suffix && <span className="text-lg font-bold text-[var(--accent-primary)]">{suffix}</span>}
                </div>
                <span className="text-xs font-extrabold font-display text-[var(--text-primary)]">{label}</span>
                {sublabel && <span className="text-xs text-[var(--text-muted)] truncate">{sublabel}</span>}
            </div>
        </motion.div>
    )
}

export default StatCard
