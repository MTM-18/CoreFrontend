/* ------------------------------------------------------------------
   Stacking cards: each card sticks under the navbar and the next card
   slides up over it. The card underneath shrinks and dims a little, so
   the stack reads as layers. Uses CSS sticky (smooth on phones) with
   GSAP only for the scale/dim, scrubbed to scroll.
------------------------------------------------------------------- */
import { useRef } from "react";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Tile, { type TileSpec } from "../brand/Tile";
import Reveal from "../brand/Reveal";
import { gsap, useGSAP, MOTION_OK } from "../../lib/motion";
import ProgramImg from "../../assets/display/entrepreneurship.webp";
import CoreProImg from "../../assets/display/corepro.png";
import WorkspaceImg from "../../assets/display/coworking.webp";
import ConsultingImg from "../../assets/display/consulting.png";

type Card = { id: string; to: string; img: string; tone: string; ink: string; sub: string; tile: TileSpec };

const CARDS: Card[] = [
    { id: "program", to: "/programs", img: ProgramImg, tone: "bg-[#6F2B90]", ink: "text-white", sub: "text-white/80", tile: { kind: "moon", bg: "peach", fg: "orange", fg2: "white" } },
    { id: "corePro", to: "/programs", img: CoreProImg, tone: "bg-[#FAC5A6]", ink: "text-[#1E1424]", sub: "text-[#1E1424]/75", tile: { kind: "tri", bg: "purple", fg: "orange", fg2: "peach" } },
    { id: "workspace", to: "/workspace", img: WorkspaceImg, tone: "bg-c-card border border-c-line", ink: "text-c-ink", sub: "text-c-muted", tile: { kind: "arch", bg: "orange", fg: "purple", fg2: "peach" } },
    { id: "consulting", to: "/contact", img: ConsultingImg, tone: "bg-[#F36F21]", ink: "text-[#1E1424]", sub: "text-[#1E1424]/80", tile: { kind: "eye", bg: "purple", fg: "orange", fg2: "peach" } },
];

export default function ServicesStack() {
    const { t } = useTranslation();
    const ref = useRef<HTMLElement>(null);

    useGSAP(() => {
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]");
            cards.forEach((card, i) => {
                const next = cards[i + 1];
                if (!next) return;
                gsap.to(card.querySelector("[data-stack-body]"), {
                    scale: 0.9,
                    filter: "brightness(0.72)",
                    ease: "none",
                    scrollTrigger: { trigger: next, start: "top 65%", end: "top 15%", scrub: true },
                });
            });
            gsap.utils.toArray<HTMLElement>("[data-stack-img]").forEach((img) => {
                gsap.fromTo(img, { scale: 1.15 }, { scale: 1, ease: "none", scrollTrigger: { trigger: img, start: "top bottom", end: "top 30%", scrub: true } });
            });
        });
        return () => mm.revert();
    }, { scope: ref });

    return (
        <section ref={ref} className="mx-auto max-w-7xl px-4 pb-10 pt-6 md:px-8 md:pb-24">
            <div className="mb-10 flex flex-col gap-3 px-1 md:mb-16 md:flex-row md:items-end md:justify-between">
                <Reveal className="font-display text-2xl font-bold tracking-tight text-c-ink md:text-4xl">{t("home2.servicesTitle")}</Reveal>
                <p className="max-w-sm text-base text-c-muted">{t("home2.servicesLead")}</p>
            </div>

            <div className="flex flex-col gap-6 md:gap-10">
                {CARDS.map((c, i) => (
                    <article key={c.id} data-stack-card className="sticky" style={{ top: `calc(80px + ${i * 14}px)` }}>
                        <div data-stack-body className={`origin-top overflow-hidden rounded-[20px] will-change-transform md:rounded-[28px] ${c.tone}`}>
                            <div className="grid md:min-h-[62vh] md:grid-cols-2">
                                <div className="flex flex-col p-6 md:p-12">
                                    <div className="flex items-center justify-between">
                                        <span dir="ltr" className={`text-sm font-semibold tabular-nums ${c.sub}`}>{String(i + 1).padStart(2, "0")} / {String(CARDS.length).padStart(2, "0")}</span>
                                        <Tile {...c.tile} className="h-10 w-10 md:h-14 md:w-14" />
                                    </div>
                                    <h3 className={`mt-6 font-display text-2xl font-bold leading-tight tracking-tight md:mt-auto md:text-4xl ${c.ink}`}>
                                        {t(`homePage.servicesSection.cards.${c.id}.title`)}
                                    </h3>
                                    <p className={`mt-3 max-w-md text-[15px] leading-relaxed md:mt-4 md:text-base ${c.sub}`}>
                                        {t(`homePage.servicesSection.cards.${c.id}.body`)}
                                    </p>
                                    <NavLink to={c.to} className={`group mt-6 inline-flex items-center gap-2 self-start text-[15px] font-bold md:mt-8 ${c.ink}`}>
                                        <span className="border-b-2 border-current pb-0.5">{t("home2.learnMore")}</span>
                                        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" className="transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
                                    </NavLink>
                                </div>
                                <div className="relative order-first aspect-[16/10] overflow-hidden md:order-none md:aspect-auto">
                                    <img data-stack-img src={c.img} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                                </div>
                            </div>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}
