/* ------------------------------------------------------------------
   Testimonials: one voice at a time, large, on a purple brand band.
   Arrows (and swipe on phones) move between quotes; the new quote rises
   in. No auto-advance, so people can read at their own pace.
------------------------------------------------------------------- */
import { useRef, useState, type PointerEvent } from "react";
import { useTranslation } from "react-i18next";
import { useCmsItems } from "../../../cms/useCmsItems";
import Tile from "../../brand/Tile";
import { gsap, useGSAP, MOTION_OK } from "../../../lib/motion";

function Arrow({ dir }: { dir: "prev" | "next" }) {
    return (
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" className="rtl:-scale-x-100">
            <path d={dir === "next" ? "M3 10h13M11 5l5 5-5 5" : "M17 10H4M9 5l-5 5 5 5"} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

export default function TestimonialsSection() {
    const { t, i18n } = useTranslation();
    const lang = i18n.language?.startsWith("ar") ? "ar" : "en";
    const isAr = lang === "ar";
    const items = useCmsItems("home_testimonials").slice(0, 5);
    const [index, setIndex] = useState(0);
    const ref = useRef<HTMLElement>(null);
    const startX = useRef<number | null>(null);

    const count = items.length;
    const current = items[Math.min(index, Math.max(count - 1, 0))];

    // Quote rises in whenever it changes.
    useGSAP(() => {
        if (!current) return;
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            gsap.fromTo("[data-quote]", { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.06 });
        });
        return () => mm.revert();
    }, { scope: ref, dependencies: [index, lang, current?.id] });

    // Band and tiles arrive on first view.
    useGSAP(() => {
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            gsap.from("[data-t-tile]", {
                scale: 0, rotation: (i) => (i % 2 ? 90 : -90), duration: 1, stagger: 0.08,
                scrollTrigger: { trigger: ref.current, start: "top 75%", once: true },
            });
        });
        return () => mm.revert();
    }, { scope: ref, dependencies: [count] });

    if (count === 0 || !current) return null;

    const go = (step: number) => setIndex((i) => (i + step + count) % count);
    const onDown = (e: PointerEvent) => { if (e.pointerType !== "mouse") startX.current = e.clientX; };
    const onUp = (e: PointerEvent) => {
        if (startX.current === null) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) < 50) return;
        // In Arabic the reading direction flips, so a right swipe means "next".
        go((dx < 0) !== isAr ? 1 : -1);
    };

    const quote = (lang === "ar" ? current.body_ar : current.body_en) || "";
    const name = lang === "ar" ? current.title_ar : current.title_en;
    const role = lang === "ar" ? current.subtitle_ar : current.subtitle_en;
    const size = quote.length > 260 ? "text-lg md:text-[1.4rem]" : quote.length > 140 ? "text-xl md:text-[1.65rem]" : "text-[1.4rem] md:text-[2rem]";

    return (
        <section ref={ref} className="relative overflow-hidden bg-[#6F2B90] dark:bg-[#2A0F3D]">
            {/* `dark` makes the theme tokens inside resolve to their light-on-dark values. */}
            <div className="dark relative mx-auto grid max-w-7xl gap-10 px-5 py-20 text-c-ink md:grid-cols-12 md:gap-8 md:px-8 md:py-28">
                <div className="flex flex-col md:col-span-4">
                    <h2 className="font-display text-2xl font-bold tracking-tight md:text-4xl">{t("homePage.testimonials.title")}</h2>
                    <p className="mt-3 max-w-xs text-base text-[#E9D9F2]">{t("homePage.testimonials.subtitle")}</p>

                    <div className="mt-8 hidden grid-cols-3 md:grid md:mt-auto md:w-40" aria-hidden="true">
                        <span data-t-tile className="block"><Tile kind="moon" bg="orange" fg="purple" fg2="peach" /></span>
                        <span data-t-tile className="block"><Tile kind="dots" bg="peach" fg="purple" fg2="purple" /></span>
                        <span />
                        <span />
                        <span data-t-tile className="block"><Tile kind="tri" bg="peach" fg="orange" fg2="purple" /></span>
                        <span data-t-tile className="block"><Tile kind="half" bg="orange" fg="peach" fg2="purple" /></span>
                    </div>
                </div>

                <div className="md:col-span-8" onPointerDown={onDown} onPointerUp={onUp} style={{ touchAction: "pan-y" }}>
                    <figure aria-live="polite">
                        <Tile kind="eye" bg="orange" fg="purple" fg2="peach" className="h-12 w-12 md:h-16 md:w-16" />
                        <blockquote data-quote className={`mt-6 font-display font-semibold leading-[1.25] tracking-tight text-white md:mt-8 ${size}`}>
                            {quote}
                        </blockquote>
                        <figcaption data-quote className="mt-8 flex items-center gap-4">
                            {current.image_path && (
                                <img src={current.image_path} alt="" width={56} height={56} loading="lazy" decoding="async" className="h-14 w-14 rounded-full object-cover ring-2 ring-[#F36F21]" />
                            )}
                            <div>
                                <div className="text-base font-bold text-white">{name}</div>
                                {role && <div className="text-sm text-[#E9D9F2]">{role}</div>}
                            </div>
                        </figcaption>
                    </figure>

                    {count > 1 && (
                        <div className="mt-10 flex items-center gap-3 border-t border-white/20 pt-6">
                            <span dir="ltr" className="me-auto text-sm font-semibold tabular-nums text-[#E9D9F2]">
                                {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                            </span>
                            <button type="button" onClick={() => go(-1)} aria-label={t("home2.prev")}
                                className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:border-[#F36F21] hover:bg-[#F36F21] hover:text-[#1E1424]">
                                <Arrow dir="prev" />
                            </button>
                            <button type="button" onClick={() => go(1)} aria-label={t("home2.next")}
                                className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F36F21] text-[#1E1424] transition-colors hover:bg-[#ff8640]">
                                <Arrow dir="next" />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
