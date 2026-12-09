import { useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Logo from "../brand/Logo";
import Tile, { tileAt } from "../brand/Tile";
import TileStrip from "../brand/TileStrip";
import { gsap, useGSAP, MOTION_OK } from "../../lib/motion";

const PAGES = [
    { to: "/about", key: "nav.about" },
    { to: "/programs", key: "nav.product" },
    { to: "/workspace", key: "nav.workspace" },
    { to: "/stories", key: "nav.stories" },
    { to: "/podcast", key: "nav.podcast" },
    { to: "/reports", key: "nav.reports" },
    { to: "/certificates", key: "nav.certificates" },
    { to: "/contact", key: "nav.contact" },
];

export default function Footer() {
    const { t, i18n } = useTranslation();
    const lang: "ar" | "en" = i18n.language?.startsWith("ar") ? "ar" : "en";
    const ref = useRef<HTMLElement>(null);

    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

    const onSubscribe = async (e: React.FormEvent) => {
        e.preventDefault();
        setMsg(null);
        const clean = email.trim().toLowerCase();
        if (!clean) {
            setMsg({ type: "err", text: t("footer.newsletterErrorEmpty") });
            return;
        }
        setLoading(true);
        try {
            const res = await fetch("/api/newsletter_subscribe.php", {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify({ email: clean, lang }),
            });
            const data = await res.json().catch(() => null);
            if (!res.ok || !data?.ok) {
                setMsg({ type: "err", text: data?.message || t("footer.newsletterErrorGeneric") });
                return;
            }
            setMsg({ type: "ok", text: data?.message || t("footer.newsletterSuccess") });
            setEmail("");
        } catch {
            setMsg({ type: "err", text: t("footer.newsletterErrorNetwork") });
        } finally {
            setLoading(false);
        }
    };

    // The mosaic assembles as the footer arrives: the page ends the way it began.
    useGSAP(() => {
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            gsap.from("[data-footer-tile]", {
                scale: 0.4,
                rotation: (i) => (i % 2 ? 90 : -90),
                opacity: 0,
                duration: 1,
                stagger: { each: 0.05, from: "end" },
                scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
            });
        });
        return () => mm.revert();
    }, { scope: ref });

    return (
        <footer ref={ref} className="relative mt-24 overflow-hidden bg-[#2A0F3D] text-[#EDE3F2] dark:bg-[#0D0613]">
            <TileStrip count={16} offset={5} />
            <div className="core-glow opacity-70" />

            <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-14 md:px-8 md:pt-20">
                <div className="grid gap-12 md:grid-cols-12">
                    <div className="md:col-span-5">
                        <Logo forceWhite className="h-11 w-auto" />
                        <p className="mt-6 max-w-sm text-xl font-semibold leading-snug text-white md:text-2xl">{t("footer.title")}</p>
                        <form className="mt-8 max-w-sm" onSubmit={onSubscribe}>
                            <label htmlFor="footer-email" className="text-sm text-[#CDBAD8]">{t("footer.newsletterTitle")}</label>
                            <div className="mt-3 flex gap-2">
                                <input id="footer-email" type="email" required disabled={loading} value={email} onChange={(e) => setEmail(e.target.value)}
                                    placeholder={t("footer.newsletterPlaceholder")}
                                    className="h-12 min-w-0 flex-1 rounded-full border border-white/20 bg-white/5 px-5 text-base text-white placeholder:text-white/45 focus:border-[#F36F21] focus:outline-none" />
                                <button type="submit" disabled={loading} className="h-12 shrink-0 rounded-full bg-[#F36F21] px-5 text-sm font-bold text-[#1E1424] transition-colors hover:bg-[#ff8640] disabled:opacity-60">
                                    {loading ? t("footer.newsletterLoading") : t("footer.newsletterButton")}
                                </button>
                            </div>
                            {msg && <p role="status" className={`mt-2 text-sm ${msg.type === "ok" ? "text-[#9be3b8]" : "text-[#ffb08a]"}`}>{msg.text}</p>}
                        </form>
                    </div>

                    <nav aria-label="Footer" className="md:col-span-3">
                        <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#CDBAD8]">{t("footer.pagesTitle")}</h3>
                        <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-1">
                            {PAGES.map((p) => <li key={p.to}><NavLink to={p.to} className="text-[15px] text-white/85 transition-colors hover:text-[#F36F21]">{t(p.key)}</NavLink></li>)}
                        </ul>
                    </nav>

                    <div className="md:col-span-4">
                        <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#CDBAD8]">{t("footer.locationTitle")}</h3>
                        <address dir="ltr" className="mt-5 text-[15px] not-italic leading-relaxed text-white/85 rtl:text-right">
                            {t("footer.location.line1")}<br />{t("footer.location.line2")}<br />{t("footer.location.line3")}
                        </address>
                        <div className="mt-5 flex flex-col gap-1 text-[15px]">
                            <a href={`mailto:${t("footer.officeEmail")}`} className="text-white transition-colors hover:text-[#F36F21]">{t("footer.officeEmail")}</a>
                            <a href={`tel:${t("footer.officePhone")}`} dir="ltr" className="text-white transition-colors hover:text-[#F36F21]">{t("footer.officePhone")}</a>
                        </div>
                        <div className="mt-8 grid w-48 grid-cols-4" aria-hidden="true">
                            {Array.from({ length: 8 }, (_, i) => <span key={i} data-footer-tile className="block"><Tile {...tileAt(i + 9)} /></span>)}
                        </div>
                    </div>
                </div>

                <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-white/55 md:flex-row md:items-center md:justify-between">
                    <span>{t("footer.copyright")}</span>
                    <NavLink to="/links" className="transition-colors hover:text-[#F36F21]">corebhub.com/links</NavLink>
                </div>
            </div>
        </footer>
    );
}
