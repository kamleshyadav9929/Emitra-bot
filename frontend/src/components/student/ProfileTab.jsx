import { Send, CheckCircle2 } from "lucide-react"
import { DairyCard, OrganicBadge } from "../common/OrganicUI"

export default function ProfileTab({
    lang,
    profileSavedMessage,
    editableProfile,
    setEditableProfile,
    notificationPrefs,
    setNotificationPrefs,
    handleSaveProfile,
    onLinkTelegram
}) {
    return (
        <div className="space-y-6 animate-organic-in text-left pb-24">
            <div className="space-y-1">
                <h2 className="text-2xl font-extrabold font-display">
                    {lang === "EN" ? "Profile & Subscription Settings" : "प्रोफ़ाइल एवं सदस्यता सेटिंग्स"}
                </h2>
                <p className="text-sm text-[var(--text-muted)]">
                    {lang === "EN" ? "Configure messaging channels and maintain contact parameters." : "संदेश भेजने वाले चैनलों को कॉन्फ़िगर करें।"}
                </p>
            </div>

            <DairyCard className="p-6 md:p-8 max-w-xl mx-auto space-y-6">
                {profileSavedMessage && (
                    <div className="p-4 bg-[var(--accent-soft)] text-[var(--accent-primary)] rounded-[18px] text-xs font-bold flex items-center gap-2">
                        <CheckCircle2 size={18} />
                        <span>{profileSavedMessage}</span>
                    </div>
                )}

                <form onSubmit={handleSaveProfile} className="space-y-5">
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-[var(--text-muted)] ml-1">Display Name</label>
                        <input
                            type="text"
                            value={editableProfile.name}
                            onChange={e => setEditableProfile({ ...editableProfile, name: e.target.value })}
                            className="organic-input w-full text-sm"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[var(--text-muted)] ml-1">Phone Number</label>
                            <input
                                type="text"
                                value={editableProfile.phone}
                                disabled
                                className="organic-input w-full text-sm font-metric opacity-60 cursor-not-allowed"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[var(--text-muted)] ml-1">Email (Optional)</label>
                            <input
                                type="email"
                                value={editableProfile.email}
                                onChange={e => setEditableProfile({ ...editableProfile, email: e.target.value })}
                                className="organic-input w-full text-sm"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[var(--text-muted)] ml-1">Social Category</label>
                            <select
                                value={editableProfile.category || "General"}
                                onChange={e => setEditableProfile({ ...editableProfile, category: e.target.value })}
                                className="organic-input w-full text-sm cursor-pointer"
                            >
                                {["General", "OBC", "SC", "ST", "EWS"].map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-[var(--text-muted)] ml-1">Telegram Bot Link Status</label>
                        {editableProfile.telegram_id ? (
                            <div className="p-4 bg-[var(--bg-recessed)] rounded-[18px] text-sm font-semibold flex items-center justify-between gap-3">
                                <span>
                                    Chat ID: <span className="font-metric font-bold text-[var(--accent-primary)]">{editableProfile.telegram_id}</span>
                                </span>
                                <OrganicBadge tone="soft">Connected</OrganicBadge>
                            </div>
                        ) : (
                            <div className="p-4 bg-[var(--bg-recessed)] rounded-[18px] text-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                <span className="text-[var(--text-muted)]">Receive alerts and check status on Telegram.</span>
                                <button type="button" onClick={onLinkTelegram} className="organic-btn-primary min-h-[44px] px-4 text-xs shrink-0">
                                    <Send size={16} />
                                    <span>{lang === "EN" ? "Link Telegram Bot" : "टेलीग्राम लिंक करें"}</span>
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="space-y-3 pt-2">
                        <h3 className="text-sm font-extrabold font-display">Alert Notifications Configuration</h3>
                        <label className="p-4 rounded-[18px] bg-[var(--bg-recessed)] flex items-center justify-between cursor-pointer">
                            <span className="text-sm font-semibold">Receive alerts via WhatsApp</span>
                            <input
                                type="checkbox"
                                checked={notificationPrefs.whatsapp}
                                onChange={e => setNotificationPrefs({ ...notificationPrefs, whatsapp: e.target.checked })}
                                className="w-5 h-5 accent-[var(--accent-primary)] cursor-pointer"
                            />
                        </label>
                        <label className="p-4 rounded-[18px] bg-[var(--bg-recessed)] flex items-center justify-between cursor-pointer">
                            <span className="text-sm font-semibold">Receive alerts via Telegram Bot</span>
                            <input
                                type="checkbox"
                                checked={notificationPrefs.telegram}
                                onChange={e => setNotificationPrefs({ ...notificationPrefs, telegram: e.target.checked })}
                                className="w-5 h-5 accent-[var(--accent-primary)] cursor-pointer"
                            />
                        </label>
                    </div>

                    <button type="submit" className="organic-btn-primary w-full">
                        Save Settings
                    </button>
                </form>
            </DairyCard>
        </div>
    )
}
