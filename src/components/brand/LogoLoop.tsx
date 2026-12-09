/* ------------------------------------------------------------------
   Endless logo strip. GSAP drives it so hovering (or touching) slows
   it to a stop smoothly instead of freezing. Faded edges, white logo
   boxes in both themes (most partner logos are made for white).
   Reduced motion: a still, horizontally scrollable row.
------------------------------------------------------------------- */
import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "../../lib/motion";

export type LoopLogo = { id: string; src: string; name: string };

export default function LogoLoop({ logos, showNames = false, seconds = 32 }: { logos: LoopLogo[]; showNames?: boolean; seconds?: number }) {
    const ref = useRef<HTMLDivElement>(null);

    useGSAP(() => {
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            const tween = gsap.to("[data-loop-track]", { xPercent: -50, duration: seconds, ease: "none", repeat: -1 });
            const el = ref.current!;
            const slow = () => gsap.to(tween, { timeScale: 0, duration: 0.6, overwrite: true });
            const go = () => gsap.to(tween, { timeScale: 1, duration: 0.8, overwrite: true });
            el.addEventListener("pointerenter", slow);
            el.addEventListener("pointerleave", go);
            return () => { el.removeEventListener("pointerenter", slow); el.removeEventListener("pointerleave", go); };
        });
        return () => mm.revert();
    }, { scope: ref });

    const item = (l: LoopLogo, k: string) => (
        <li key={k} className="w-[150px] shrink-0 sm:w-[190px]">
            <div className="flex h-20 items-center justify-center rounded-[14px] border border-c-line bg-white px-4 py-3 sm:h-24">
                <img src={l.src} alt={l.name} className="h-full w-full object-contain" loading="lazy" decoding="async" draggable={false} />
            </div>
            {showNames && <p className="mt-3 text-center text-sm leading-snug text-c-muted">{l.name}</p>}
        </li>
    );

    return (
        <div ref={ref} className="overflow-x-auto [scrollbar-width:none] motion-safe:overflow-hidden [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
            <div data-loop-track dir="ltr" className="flex w-max">
                <ul className="flex gap-4 pe-4 md:gap-5 md:pe-5">{logos.map((l) => item(l, `a-${l.id}`))}</ul>
                <ul className="flex gap-4 pe-4 md:gap-5 md:pe-5" aria-hidden="true">{logos.map((l) => item(l, `b-${l.id}`))}</ul>
            </div>
        </div>
    );
}
