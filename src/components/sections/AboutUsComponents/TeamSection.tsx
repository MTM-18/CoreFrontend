import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { useCmsItems } from "../../../cms/useCmsItems";
import SectionHead from "../../brand/SectionHead";
import { gsap, useGSAP, MOTION_OK } from "../../../lib/motion";

export default function TeamSection() {
    const { t, i18n } = useTranslation();
    const lang: "ar" | "en" = i18n.language?.startsWith("ar") ? "ar" : "en";
    const team = useCmsItems("team");
    const ref = useRef<HTMLElement>(null);

    useGSAP(() => {
        if (!team.length) return;
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            gsap.from("[data-member]", { y: 36, autoAlpha: 0, duration: 0.9, stagger: 0.05, scrollTrigger: { trigger: "[data-team-grid]", start: "top 80%", once: true } });
        });
        return () => mm.revert();
    }, { scope: ref, dependencies: [team.length] });

    if (!team.length) return null;

    return (
        <section ref={ref} className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
            <SectionHead title={t("aboutPage.team.title")} lead={t("aboutPage.team.subtitle")} />
            <ul data-team-grid className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
                {team.map((m, index) => {
                    const name = lang === "ar" ? m.title_ar : m.title_en;
                    const role = lang === "ar" ? m.subtitle_ar : m.subtitle_en;
                    return (
                        <li key={m.id} data-member className="group">
                            <div className="relative aspect-[4/5] overflow-hidden rounded-[16px] bg-c-surface">
                                <img src={m.image_path} alt={name} className="h-full w-full object-cover transition-transform duration-700 ease-expo group-hover:scale-[1.04]"
                                    loading={index < 4 ? "eager" : "lazy"} decoding="async" />
                            </div>
                            <h3 className="mt-3 text-[15px] font-bold leading-snug text-c-ink md:text-base">{name}</h3>
                            {role && <p className="mt-0.5 text-sm leading-snug text-c-muted">{role}</p>}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
