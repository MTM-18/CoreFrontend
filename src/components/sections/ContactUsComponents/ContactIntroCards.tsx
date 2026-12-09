import { useTranslation } from "react-i18next";
import PageHero from "../../brand/PageHero";

/* Contact details as large rows you can act on: tap to call, tap to email. */
export default function ContactIntroCards() {
    const { t } = useTranslation();
    const phone = t("contactPage.cards.phone.primary");
    const email = t("contactPage.cards.email.primary");

    const rows = [
        { key: "phone", label: t("contactPage.cards.phone.label"), value: phone, href: `tel:${phone.replace(/\s+/g, "")}`, ltr: true },
        { key: "email", label: t("contactPage.cards.email.label"), value: email, href: `mailto:${email}`, ltr: true },
        { key: "hours", label: t("contactPage.cards.hours.label"), value: `${t("contactPage.cards.hours.primary")} · ${t("contactPage.cards.hours.secondary")}` },
        { key: "address", label: t("home2.address"), value: `${t("footer.location.line1")} ${t("footer.location.line2")} ${t("footer.location.line3")}`, ltr: true, small: true },
    ];

    return (
        <>
            <PageHero title={t("contactPage.intro.title")} lead={t("contactPage.intro.subtitle")} seed={11} />
            <section className="mx-auto max-w-7xl px-5 pb-12 md:px-8 md:pb-20">
                <dl className="border-t border-c-line">
                    {rows.map((r) => {
                        const value = (
                            <span dir={r.ltr ? "ltr" : undefined} className={`font-display font-bold tracking-tight text-c-ink ${r.small ? "text-base md:text-xl" : "text-xl md:text-3xl"}`}>
                                {r.value}
                            </span>
                        );
                        return (
                            <div key={r.key} className="grid gap-1 border-b border-c-line py-6 md:grid-cols-[220px,1fr] md:items-baseline md:gap-8 md:py-8">
                                <dt className="text-sm font-semibold text-c-muted">{r.label}</dt>
                                <dd>
                                    {r.href ? (
                                        <a href={r.href} className="group inline-flex items-baseline gap-3">
                                            <span className="border-b-2 border-transparent transition-colors group-hover:border-c-orange">{value}</span>
                                            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" className="shrink-0 text-c-orange transition-transform group-hover:translate-x-1 rtl:-scale-x-100"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
                                        </a>
                                    ) : value}
                                </dd>
                            </div>
                        );
                    })}
                </dl>
            </section>
        </>
    );
}
