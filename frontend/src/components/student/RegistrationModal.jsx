import React, { useState } from 'react';
import { motion, AnimatePresence } from "motion/react";
import { X, CheckCircle2, ArrowRight, ExternalLink } from "lucide-react";
import * as api from "../../api";

const RegistrationModal = ({ isOpen, onClose, exams, config }) => {
    const [formData, setFormData] = useState({ name: '', phone: '', exam: 'NONE' })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)

    const handleSubmit = async () => {
        if (!formData.name.trim()) { setError('Naam likhna zaroori hai'); return }
        if (!/^[6-9]\d{9}$/.test(formData.phone)) { setError('Sahi 10-digit Indian Number daalein'); return }

        setLoading(true)
        setError('')
        try {
            const data = await api.publicRegister(formData)
            if (data.success) {
                setSuccess(true)
            } else {
                setError(data.error)
            }
        } catch {
            setError('Registration failed. Phir se try karein.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/45 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.97 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="relative w-full max-w-lg bg-[var(--bg-surface)] text-[var(--text-primary)] p-6 md:p-10 shadow-[var(--shadow-dock)] rounded-[28px] z-10"
                    >
                        <button
                            onClick={onClose}
                            aria-label="Close"
                            className="absolute top-5 right-5 w-12 h-12 rounded-full bg-[var(--bg-recessed)] text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center justify-center border-0 cursor-pointer transition-transform active:scale-95"
                        >
                            <X size={20} />
                        </button>

                        {!success ? (
                            <div className="space-y-6">
                                <div className="space-y-1.5 pr-10">
                                    <h2 className="text-2xl md:text-3xl font-display font-extrabold tracking-tight">Abhi Register Karein</h2>
                                    <p className="font-hand text-xl text-[var(--accent-primary)]">Sahi updates sahi samay par milenge.</p>
                                </div>

                                <div className="space-y-4">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-[var(--text-muted)] ml-1">Aapka Naam</label>
                                        <input
                                            type="text"
                                            placeholder="Enter full name"
                                            className="organic-input w-full text-base"
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-[var(--text-muted)] ml-1">Phone Number (+91)</label>
                                        <input
                                            type="tel"
                                            placeholder="9876543210"
                                            className="organic-input w-full text-base font-metric"
                                            value={formData.phone}
                                            onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-[var(--text-muted)] ml-1">Exam Taiyari</label>
                                        <select
                                            className="organic-input w-full text-base cursor-pointer"
                                            value={formData.exam}
                                            onChange={e => setFormData({ ...formData, exam: e.target.value })}
                                        >
                                            <option value="NONE">Koi ek chunein...</option>
                                            <option value="ALL">Sabhi Exams</option>
                                            {exams.map(ex => <option key={ex.id} value={ex.name}>{ex.name}</option>)}
                                        </select>
                                    </div>
                                </div>

                                {error && (
                                    <p className="bg-[var(--danger-soft)] text-[var(--danger)] px-4 py-3 rounded-[16px] text-xs font-bold">
                                        {error}
                                    </p>
                                )}

                                <button
                                    onClick={handleSubmit}
                                    disabled={loading}
                                    className="organic-btn-primary w-full text-base"
                                >
                                    <span>{loading ? 'Processing...' : 'Complete Registration'}</span>
                                    <ArrowRight size={18} />
                                </button>
                            </div>
                        ) : (
                            <div className="text-center py-6 space-y-6">
                                <div className="w-16 h-16 bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center rounded-[22px] mx-auto">
                                    <CheckCircle2 size={34} />
                                </div>
                                <div className="space-y-2">
                                    <h2 className="text-2xl md:text-3xl font-display font-extrabold">Setup Done!</h2>
                                    <p className="text-[var(--text-muted)] text-sm leading-relaxed">
                                        Aapka registration ho gaya hai. Ab aap real-time updates aur priority services pa sakte hain.
                                    </p>
                                </div>
                                <a
                                    href={config.telegram_bot_url || "https://t.me/Kamlesh6377_bot"}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="organic-btn-primary w-full no-underline"
                                >
                                    <span>Open Telegram Bot</span>
                                    <ExternalLink size={18} />
                                </a>
                            </div>
                        )}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    )
}

export default RegistrationModal;
