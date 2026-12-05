import { CheckCircle2, ArrowRight } from "lucide-react"
import { DairyCard } from "../common/OrganicUI"

export default function NeetCounsellingTab({
    lang,
    neetFormSubmitted,
    setNeetFormSubmitted,
    neetRank,
    setNeetRank,
    neetCategory,
    setNeetCategory,
    neetPhone,
    setNeetPhone,
    handleNeetCounsellingSubmit
}) {
    return (
        <div className="space-y-6 animate-organic-in text-left pb-24">
            <div className="space-y-1">
                <h2 className="text-2xl font-extrabold font-display">
                    {lang === "EN" ? "NEET UG Counselling Assistance" : "नीट यूजी काउंसलिंग सहायता"}
                </h2>
                <p className="text-sm text-[var(--text-muted)]">
                    {lang === "EN"
                        ? "Enter your details to request custom choice-filling templates and professional guidance."
                        : "कस्टम चॉइस-फिलिंग टेम्पलेट और पेशेवर मार्गदर्शन के लिए अपने विवरण दर्ज करें।"}
                </p>
            </div>

            <DairyCard className="p-6 md:p-8 max-w-xl mx-auto space-y-6">
                {neetFormSubmitted ? (
                    <div className="text-center py-6 space-y-5">
                        <div className="w-16 h-16 bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center rounded-[22px] mx-auto">
                            <CheckCircle2 size={32} />
                        </div>
                        <h3 className="text-xl font-extrabold font-display">Counselling Request Submitted!</h3>
                        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                            Your NEET Counselling guidance request has been registered. You are being redirected to chat with Krishna Emitra on WhatsApp to receive choice templates.
                        </p>
                        <button onClick={() => setNeetFormSubmitted(false)} className="organic-btn-primary">
                            Submit Another Response
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleNeetCounsellingSubmit} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[var(--text-muted)] ml-1">NEET All India Rank (AIR) *</label>
                            <input
                                type="number"
                                value={neetRank}
                                onChange={e => setNeetRank(e.target.value)}
                                placeholder="e.g. 15430"
                                className="organic-input w-full text-sm font-metric"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[var(--text-muted)] ml-1">Counselling Category *</label>
                                <select
                                    value={neetCategory}
                                    onChange={e => setNeetCategory(e.target.value)}
                                    className="organic-input w-full text-sm cursor-pointer"
                                >
                                    <option value="GEN">General (UR)</option>
                                    <option value="OBC">OBC-NCL</option>
                                    <option value="EWS">EWS</option>
                                    <option value="SC">SC</option>
                                    <option value="ST">ST</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[var(--text-muted)] ml-1">WhatsApp Phone Number *</label>
                                <input
                                    type="tel"
                                    value={neetPhone}
                                    onChange={e => setNeetPhone(e.target.value)}
                                    placeholder="10-digit number"
                                    className="organic-input w-full text-sm font-metric"
                                    required
                                />
                            </div>
                        </div>

                        <button type="submit" className="organic-btn-primary w-full">
                            <span>Get Counselling Guidance</span>
                            <ArrowRight size={18} />
                        </button>
                    </form>
                )}
            </DairyCard>
        </div>
    )
}
