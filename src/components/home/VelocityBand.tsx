/* ------------------------------------------------------------------
   Two rows of big words drifting in opposite directions. Scrolling
   pushes them faster, and scrolling back up reverses them; they ease
   back to a slow drift when you stop. Static for reduced motion.
------------------------------------------------------------------- */
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import Tile, { tileAt } from "../brand/Tile";
import { gsap, ScrollTrigger, useGSAP, MOTION_OK } from "../../lib/motion";

const BASE = 1.4; // % of one copy per second at rest

function Row({ words, seed, tone }: { words: string[]; seed: number; tone: string }) {
    // One "copy" is the word list twice, so it is always wider than a phone or desktop screen.
    const copy = [...words, ...words];
    const cell = (k: string, w: string, i: number) => (
        <span key={k} className="flex shrink-0 items-center gap-5 pe-5 md:gap-8 md:pe-8">
            <span className={`whitespace-nowrap font-display text-[32px] font-bold leading-none tracking-tight md:text-[64px] ${tone}`}>{w}</span>
            <Tile {...tileAt(seed + i)} className="block h-7 w-7 shrink-0 md:h-11 md:w-11" />
        </span>
    );
    return (
        <div data-vb-row aria-hidden="true" className="flex w-max will-change-transform" dir="ltr">
            <div className="flex">{copy.map((w, i) => cell(`a${i}`, w, i))}</div>
            <div className="flex">{copy.map((w, i) => cell(`b${i}`, w, i))}</div>
        </div>
    );
}

export default function VelocityBand() {
    const { t, i18n } = useTranslation();
    const ref = useRef<HTMLElement>(null);
    const raw = t("home2.band", { returnObjects: true });
    const list = Array.isArray(raw) ? (raw as string[]) : ["Learn", "Build", "Launch", "Connect"];
    // Rows are laid out left to right; Arabic reads right to left, so flip the order.
    const words = i18n.language.startsWith("ar") ? [...list].reverse() : list;

    useGSAP(() => {
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            const rows = gsap.utils.toArray<HTMLElement>("[data-vb-row]");
            const wrap = gsap.utils.wrap(-50, 0);
            const pos: number[] = rows.map((_, i) => (i ? -25 : 0));
            let boost = 0; // extra speed from scrolling, decays to 0
            let dir = 1;

            const st = ScrollTrigger.create({
                trigger: ref.current,
                start: "top bottom",
                end: "bottom top",
                onUpdate: (self) => {
                    const v = self.getVelocity();
                    dir = self.direction;
                    boost = Math.min(Math.abs(v) / 120, 14);
                },
            });

            const tick = (_t: number, dt: number) => {
                if (!st.isActive) return;
                const s = dt / 1000;
                boost *= Math.pow(0.04, s); // smooth decay
                const speed = (BASE + boost) * dir * s;
                rows.forEach((row, i) => {
                    pos[i] = wrap(pos[i] + (i ? speed : -speed));
                    gsap.set(row, { xPercent: pos[i] });
                });
            };
            gsap.ticker.add(tick);
            return () => gsap.ticker.remove(tick);
        });
        return () => mm.revert();
    }, { scope: ref });

    return (
        <section ref={ref} className="overflow-hidden border-y border-c-line py-10 md:py-16">
            <p className="sr-only">{t("home2.bandLabel")}</p>
            <div dir="ltr" className="flex flex-col items-start gap-4 md:gap-6">
                <Row words={words} seed={1} tone="text-c-ink" />
                <Row words={[...words].reverse()} seed={7} tone="text-c-purple" />
            </div>
        </section>
    );
}
