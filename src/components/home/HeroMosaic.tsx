/* ------------------------------------------------------------------
   Signature moment 1: "From pieces to a whole".
   The section pins. While you scroll, 16 loose tiles slide, turn and
   lock into a mosaic; then the four centre tiles open like doors onto
   a photo of Core graduates and the headline changes.
   Reduced motion: the finished state is shown straight away.
------------------------------------------------------------------- */
import { useRef } from "react";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Tile, { tileAt } from "../brand/Tile";
import { gsap, useGSAP, MOTION_OK } from "../../lib/motion";
import Photo from "../../assets/display/11.webp";

const GRID = 4;
const DOORS = [5, 6, 9, 10]; // centre 2×2
// Deterministic "loose" positions (percent of a tile), so it looks designed, not random.
// Phones get a tighter spread so pieces never cover the headline.
const loose = (i: number, spread = 1) => ({
    xPercent: (((i * 37) % 9) - 4) * 38 * spread,
    yPercent: (((i * 53) % 9) - 4) * 34 * spread * (spread < 1 ? 0.7 : 1) + (spread < 1 ? 20 : 0),
    rotation: (((i * 29) % 7) - 3) * 14,
    scale: 0.62 + ((i * 17) % 5) * 0.06,
});

export default function HeroMosaic() {
    const { t, i18n } = useTranslation();
    const isAr = i18n.language.startsWith("ar");
    const root = useRef<HTMLElement>(null);

    useGSAP(() => {
        const mm = gsap.matchMedia();

        mm.add({ motion: MOTION_OK, desktop: "(min-width: 768px)" }, (ctx) => {
            const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
            const tiles = gsap.utils.toArray<HTMLElement>("[data-hero-tile]");
            const doors = DOORS.map((i) => tiles[i]);

            if (!motion) {
                gsap.set(doors, { scaleX: 0 });
                gsap.set("[data-hero-a]", { autoAlpha: 0 });
                gsap.set("[data-hero-b]", { autoAlpha: 1, yPercent: 0 });
                gsap.set("[data-hero-hint]", { autoAlpha: 0 });
                return;
            }

            // Intro on load (not scroll-linked): pieces appear, already loose.
            tiles.forEach((el, i) => gsap.set(el, loose(i, desktop ? 1 : 0.55)));
            gsap.set("[data-hero-photo-wrap]", { autoAlpha: 0 });
            gsap.from("[data-hero-tile-inner]", { autoAlpha: 0, scale: 0.4, duration: 1.1, stagger: { each: 0.035, from: "random" }, delay: 0.15 });
            gsap.from("[data-hero-intro]", { y: 28, autoAlpha: 0, duration: 1, stagger: 0.08, delay: 0.1 });

            const tl = gsap.timeline({
                defaults: { ease: "power3.inOut" },
                scrollTrigger: {
                    trigger: root.current,
                    start: "top top",
                    end: desktop ? "+=160%" : "+=120%",
                    pin: true,
                    scrub: 0.8,
                    anticipatePin: 1,
                },
            });

            tl.to("[data-hero-hint]", { autoAlpha: 0, duration: 0.2 }, 0)
                .to(tiles, { x: 0, y: 0, xPercent: 0, yPercent: 0, rotation: 0, scale: 1, duration: 1, stagger: { each: 0.02, from: "edges" } }, 0)
                .to("[data-hero-tile] [data-tile-shape]", { rotation: 90, svgOrigin: "50 50", duration: 1, stagger: 0.015 }, 0.1)
                .to("[data-hero-a]", { yPercent: -40, autoAlpha: 0, duration: 0.35 }, 0.95)
                .fromTo("[data-hero-b]", { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.4 }, 1.1)
                .set("[data-hero-photo-wrap]", { autoAlpha: 1 }, 1.1)
                .to([doors[0], doors[2]], { scaleX: 0, transformOrigin: isAr ? "right center" : "left center", duration: 0.5 }, 1.15)
                .to([doors[1], doors[3]], { scaleX: 0, transformOrigin: isAr ? "left center" : "right center", duration: 0.5 }, 1.15)
                .fromTo("[data-hero-photo]", { scale: 1.25 }, { scale: 1, duration: 0.7, ease: "power2.out" }, 1.15)
                .to({}, { duration: 0.25 }); // short hold before releasing the pin
        });

        return () => mm.revert();
    }, { scope: root, dependencies: [isAr], revertOnUpdate: true });

    return (
        <section ref={root} className="relative -mt-16 h-[100svh] min-h-[600px] overflow-hidden md:-mt-[72px]">
            <div className="relative mx-auto grid h-full max-w-7xl grid-rows-[auto,1fr] items-center gap-6 px-5 pb-8 pt-24 md:grid-cols-[1.05fr,1fr] md:grid-rows-1 md:gap-12 md:px-8 md:pt-[72px]">
                {/* Copy */}
                <div className="relative z-10">
                    <h1 className="relative font-display text-[clamp(2rem,7.5vw,3.75rem)] font-bold leading-[1.04] tracking-[-0.03em] text-c-ink md:leading-[1.02]">
                        <span data-hero-a className="block">
                            <span data-hero-intro className="block">{t("home2.heroA")}</span>
                        </span>
                        <span data-hero-b className="invisible absolute inset-x-0 top-0 block opacity-0">
                            {t("home2.heroB").split(" ").map((w, i, arr) => (
                                <span key={i} className={i === arr.length - 1 ? "text-c-orange" : ""}>{w}{i < arr.length - 1 ? " " : ""}</span>
                            ))}
                        </span>
                    </h1>
                    <p data-hero-intro className="mt-5 max-w-md text-base leading-relaxed text-c-muted md:mt-7 md:text-lg">{t("home2.heroSub")}</p>
                    <div data-hero-intro className="mt-6 flex flex-wrap items-center gap-3 md:mt-9">
                        <NavLink to="/programs" className="inline-flex h-12 items-center rounded-full bg-c-orange px-6 text-[15px] font-bold text-[#1E1424] transition-colors hover:bg-[#ff8640]">
                            {t("home2.heroPrimary")}
                        </NavLink>
                        <NavLink to="/about" className="group inline-flex h-12 items-center gap-2 px-2 text-[15px] font-semibold text-c-ink">
                            <span className="border-b-2 border-c-ink/20 pb-0.5 transition-colors group-hover:border-c-orange">{t("home2.heroSecondary")}</span>
                        </NavLink>
                    </div>
                </div>

                {/* Mosaic */}
                <div className="relative mx-auto aspect-square w-[min(88vw,44svh)] md:w-[min(44vw,70vh)]">
                    <div data-hero-photo-wrap className="absolute left-1/4 top-1/4 h-1/2 w-1/2 overflow-hidden">
                        <img data-hero-photo src={Photo} alt={t("home2.photoAlt")} className="h-full w-full object-cover" fetchPriority="high" decoding="async" />
                    </div>
                    <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${GRID}, 1fr)` }}>
                        {Array.from({ length: GRID * GRID }, (_, i) => (
                            <div key={i} data-hero-tile className="relative will-change-transform">
                                <div data-hero-tile-inner className="h-full w-full">
                                    <Tile {...tileAt(i)} className="h-full w-full" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div data-hero-hint aria-hidden="true" className="absolute bottom-5 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-c-muted">
                {t("home2.scroll")}
                <span className="relative block h-8 w-px overflow-hidden bg-c-line">
                    <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollhint_1.6s_ease-in-out_infinite] bg-c-orange" />
                </span>
            </div>
        </section>
    );
}
