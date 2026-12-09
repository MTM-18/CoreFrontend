import { useRef } from "react";
import SectionHead from "../../brand/SectionHead";
import { gsap, useGSAP, MOTION_OK } from "../../../lib/motion";
import { useTranslation } from "react-i18next";

import CoreProLogoWhite from "../../../assets/sections/coreprowhite.png";
import CoreAcademyLogoWhite from "../../../assets/sections/coreacademywhite.png";
import CoreVenturesLogoWhite from "../../../assets/sections/coreventureslabwhite.png";
import CorePodcastLogoWhite from "../../../assets/sections/coretalkwhite.png";
import CoreInternLogoWhite from "../../../assets/sections/coreinternwhite.png";
import CoreConsultingLogoWhite from "../../../assets/sections/coreconsultingwhite.png";
import CoreProLogo from "../../../assets/sections/corepro.png";
import CoreAcademyLogo from "../../../assets/sections/coreacademy.png";
import CoreVenturesLogo from "../../../assets/sections/coreventureslab.png";
import CorePodcastLogo from "../../../assets/sections/coretalk.png";
import CoreInternLogo from "../../../assets/sections/coreintern.png";
import CoreConsultingLogo from "../../../assets/sections/coreconsulting.png";
import { useTheme } from "../../../context/ThemeContext";

type SectionItem = {
    id: string;
    logo: string; // white version, for dark theme
    color: string; // colour version, for light theme
};

const SECTIONS: SectionItem[] = [
    { id: "corePro", logo: CoreProLogoWhite, color: CoreProLogo },
    { id: "coreAcademy", logo: CoreAcademyLogoWhite, color: CoreAcademyLogo },
    { id: "coreVentures", logo: CoreVenturesLogoWhite, color: CoreVenturesLogo },
    { id: "corePodcast", logo: CorePodcastLogoWhite, color: CorePodcastLogo },
    { id: "coreIntern", logo: CoreInternLogoWhite, color: CoreInternLogo },
    { id: "coreConsulting", logo: CoreConsultingLogoWhite, color: CoreConsultingLogo },
];

export default function OurSectionsTable() {
    const { t } = useTranslation();
    const { theme } = useTheme();
    const ref = useRef<HTMLElement>(null);

    useGSAP(() => {
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            gsap.from("[data-unit]", { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.07, scrollTrigger: { trigger: ref.current, start: "top 75%", once: true } });
        });
        return () => mm.revert();
    }, { scope: ref });

    return (
        <section ref={ref} className="border-t border-c-line bg-c-surface py-16 md:py-24">
            <div className="mx-auto max-w-7xl px-5 md:px-8">
                <SectionHead title={t("aboutPage.valuesSection.title")} />
                <ul className="grid gap-px overflow-hidden rounded-[20px] border border-c-line bg-c-line sm:grid-cols-2 lg:grid-cols-3">
                    {SECTIONS.map((s) => {
                        const title = t(`aboutPage.valuesSection.items.${s.id}.title`, { defaultValue: "" });
                        const body = t(`aboutPage.valuesSection.items.${s.id}.body`, { defaultValue: "" });
                        return (
                            <li key={s.id} data-unit className="flex flex-col bg-c-card p-6 md:p-8">
                                <div className="flex h-16 items-center">
                                    <img src={theme === "dark" ? s.logo : s.color} alt={title} loading="lazy" decoding="async" className="max-h-14 w-auto max-w-[70%] object-contain" />
                                </div>
                                <p className="mt-6 whitespace-pre-line text-[15px] leading-relaxed text-c-muted">{body}</p>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
