/* Numbers count up once when they arrive. One big number leads; the rest sit
   in a quiet grid with hairlines (no icon boxes, no equal cards). */
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import Reveal from "../brand/Reveal";
import { gsap, useGSAP, MOTION_OK } from "../../lib/motion";

type Stat = { key: string; value: number; plus?: boolean; money?: boolean };
const STATS: Stat[] = [
    { key: "programs", value: 27 },
    { key: "graduates", value: 600, plus: true },
    { key: "startups", value: 67 },
    { key: "partners", value: 60 },
    { key: "experts", value: 100, plus: true },
    { key: "donors", value: 10 },
    { key: "investments", value: 5, money: true },
];

export default function StatsSection() {
    const { t, i18n } = useTranslation();
    const isAr = i18n.language.startsWith("ar");
    const ref = useRef<HTMLElement>(null);
    const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

    useGSAP(() => {
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
                const end = Number(el.dataset.count);
                const obj = { v: 0 };
                el.textContent = "0";
                gsap.to(obj, {
                    v: end, duration: 2, ease: "power3.out",
                    onUpdate: () => { el.textContent = fmt(obj.v); },
                    scrollTrigger: { trigger: el, start: "top 90%", once: true },
                });
            });
            gsap.from("[data-stat]", { y: 24, autoAlpha: 0, duration: 0.9, stagger: 0.06, scrollTrigger: { trigger: "[data-stat-grid]", start: "top 85%", once: true } });
        });
        return () => mm.revert();
    }, { scope: ref });

    const suffix = (s: Stat) => (s.money ? (isAr ? " مليون دولار" : "M") : s.plus ? "+" : "");

    return (
        <section ref={ref} className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-32">
            <div className="grid gap-12 md:grid-cols-12 md:gap-8">
                <div className="md:col-span-5">
                    <Reveal className="font-display text-2xl font-bold tracking-tight text-c-ink md:text-4xl">{t("home2.statsTitle")}</Reveal>
                    <div className="mt-8 md:mt-12">
                        <div className="font-display text-[clamp(3.5rem,14vw,6.5rem)] font-bold leading-none tracking-[-0.05em] text-c-purple" dir="ltr" style={{ textAlign: isAr ? "right" : "left" }}>
                            <span data-count={5000}>5,000</span><span className="text-c-orange">+</span>
                        </div>
                        <p className="mt-3 max-w-xs text-base text-c-muted">{t("homePage.achievements.items.beneficiaries")}. {t("home2.statsLead")}</p>
                    </div>
                </div>
                <dl data-stat-grid className="grid grid-cols-2 gap-x-6 self-end sm:grid-cols-3 md:col-span-7 md:col-start-6">
                    {STATS.map((s) => (
                        <div key={s.key} data-stat className="flex flex-col-reverse border-t border-c-line py-5 md:py-7">
                            <dt className="mt-2 text-sm leading-snug text-c-muted">{t(`homePage.achievements.items.${s.key}`)}</dt>
                            <dd className="font-display text-2xl font-bold tracking-tight text-c-ink md:text-3xl" dir={s.money && isAr ? "rtl" : "ltr"} style={{ textAlign: isAr ? "right" : "left" }}>
                                {s.money && !isAr && "$"}<span data-count={s.value}>{fmt(s.value)}</span>{suffix(s)}
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}
