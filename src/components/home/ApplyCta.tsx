/* Closing call to action: one big line, one orange button, a few tiles. */
import { useRef } from "react";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Tile, { tileAt } from "../brand/Tile";
import Reveal from "../brand/Reveal";
import { useMagnet } from "../../lib/useMagnet";
import { gsap, useGSAP, MOTION_OK } from "../../lib/motion";

export default function ApplyCta() {
    const { t } = useTranslation();
    const ref = useRef<HTMLElement>(null);
    const btn = useMagnet<HTMLAnchorElement>(0.3);

    useGSAP(() => {
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            // The lone tile "fits in" to complete the corner, the last piece.
            gsap.from("[data-cta-piece]", {
                xPercent: 140, yPercent: -120, rotation: 90, ease: "power3.out",
                scrollTrigger: { trigger: ref.current, start: "top 75%", end: "top 30%", scrub: 0.8 },
            });
        });
        return () => mm.revert();
    }, { scope: ref });

    return (
        <section ref={ref} className="mx-auto max-w-7xl px-5 pt-20 md:px-8 md:pt-32">
            <div className="grid items-end gap-10 md:grid-cols-[1fr,auto]">
                <div>
                    <Reveal className="max-w-3xl font-display text-[clamp(1.875rem,6vw,3.5rem)] font-extrabold leading-[1.04] tracking-[-0.03em] text-c-ink">{t("home2.ctaTitle")}</Reveal>
                    <p className="mt-5 max-w-md text-base text-c-muted md:text-lg">{t("home2.ctaBody")}</p>
                    <div className="mt-8 flex flex-wrap items-center gap-3">
                        <NavLink ref={btn} to="/programs" className="inline-flex h-14 items-center rounded-full bg-c-orange px-8 text-base font-bold text-[#1E1424] transition-colors hover:bg-[#ff8640]">{t("home2.ctaPrimary")}</NavLink>
                        <NavLink to="/contact" className="inline-flex h-14 items-center rounded-full border border-c-line px-7 text-base font-semibold text-c-ink transition-colors hover:border-c-ink">{t("home2.ctaSecondary")}</NavLink>
                    </div>
                </div>
                <div aria-hidden="true" className="grid w-40 grid-cols-3 md:w-56">
                    {Array.from({ length: 9 }, (_, i) =>
                        i === 2 ? <div key={i} data-cta-piece><Tile {...tileAt(1)} /></div> : i === 0 || i === 1 || i === 3 || i === 4 || i === 6 ? <Tile key={i} {...tileAt(i + 7)} /> : <div key={i} />,
                    )}
                </div>
            </div>
        </section>
    );
}
