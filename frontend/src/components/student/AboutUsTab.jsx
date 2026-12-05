import { MapPin, MessageSquare, ShieldCheck } from "lucide-react"
import { DairyCard, OrganicBadge } from "../common/OrganicUI"

export default function AboutUsTab({ lang, config }) {
    return (
        <div className="space-y-6 animate-organic-in text-left pb-24">
            <div className="space-y-1">
                <h2 className="text-2xl font-extrabold font-display">
                    {lang === "EN" ? "About Krishna Emitra Digital Seva" : "कृष्णा ई-मित्र डिजिटल सेवा के बारे में"}
                </h2>
                <p className="text-sm text-[var(--text-muted)]">
                    {lang === "EN" ? "Rajasthan students unified desk support." : "राजस्थान के छात्रों के लिए एकीकृत डिजिटल सहायता डेस्क।"}
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <DairyCard className="p-6 flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                        <div className="w-12 h-12 rounded-[18px] bg-[var(--info-soft)] text-[var(--info)] flex items-center justify-center">
                            <MapPin size={22} />
                        </div>
                        <h4 className="text-lg font-extrabold font-display">
                            {lang === "EN" ? "Center Location" : "केंद्र का स्थान"}
                        </h4>
                        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                            Ward No. 42, New Indra Colony,<br />Near Janki Tower, Sikar,<br />Rajasthan - 332001
                        </p>
                    </div>
                    <a
                        href="https://www.google.com/maps/search/?api=1&query=ward+no+42+new+indra+colony+near+janki+tower+Sikar+Rajasthan+332001"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="organic-btn-secondary w-full no-underline text-xs"
                    >
                        <MapPin size={16} />
                        <span>{lang === "EN" ? "Get Directions" : "दिशा-निर्देश प्राप्त करें"}</span>
                    </a>
                </DairyCard>

                <DairyCard className="p-6 flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                        <div className="w-12 h-12 rounded-[18px] bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center">
                            <ShieldCheck size={22} />
                        </div>
                        <h4 className="text-lg font-extrabold font-display">
                            {lang === "EN" ? "Our Commitment" : "हमारी प्रतिबद्धता"}
                        </h4>
                        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                            {lang === "EN"
                                ? "We ensure 100% secure form filings, instant status updates, and digital receipt delivery directly to your dashboard and WhatsApp."
                                : "हम 100% सुरक्षित फॉर्म भरने, तत्काल स्थिति अपडेट और सीधे आपके डैशबोर्ड व व्हाट्सएप पर डिजिटल रसीद वितरण सुनिश्चित करते हैं।"}
                        </p>
                    </div>
                    <OrganicBadge tone="soft" className="w-fit">
                        <ShieldCheck size={14} />
                        <span>{lang === "EN" ? "Safe & Secure" : "सुरक्षित और विश्वसनीय"}</span>
                    </OrganicBadge>
                </DairyCard>

                <DairyCard className="p-6 flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                        <div className="w-12 h-12 rounded-[18px] bg-[var(--accent-warm-soft)] text-[var(--accent-warm)] flex items-center justify-center">
                            <MessageSquare size={22} />
                        </div>
                        <h4 className="text-lg font-extrabold font-display">
                            {lang === "EN" ? "Direct WhatsApp Desk" : "सीधा व्हाट्सएप डेस्क"}
                        </h4>
                        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                            {lang === "EN"
                                ? "Need quick manual support? Directly message our desk to verify fees or document uploads."
                                : "त्वरित सहायता की आवश्यकता है? शुल्क या दस्तावेज़ अपलोड को सत्यापित करने के लिए हमारे डेस्क पर संदेश भेजें।"}
                        </p>
                    </div>
                    <a
                        href={`https://wa.me/${config.whatsapp_number || "916377964293"}?text=Hello%20Krishna%20Emitra!%20I%20need%20assistance.`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="organic-btn-primary w-full no-underline text-xs"
                    >
                        <MessageSquare size={16} />
                        <span>{lang === "EN" ? "Chat on WhatsApp" : "व्हाट्सएप पर चैट करें"}</span>
                    </a>
                </DairyCard>
            </div>
        </div>
    )
}
