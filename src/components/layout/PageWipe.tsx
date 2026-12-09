/* ------------------------------------------------------------------
   Route change: brand columns cover the screen, then sweep away in a
   stagger to reveal the new page. The swap and scroll-to-top happen
   underneath. Skipped on first load (keeps first paint fast), on hash
   jumps, and for reduced-motion users.
------------------------------------------------------------------- */
import { useRef } from "react";
import { useLocation } from "react-router-dom";
import { gsap, useGSAP, MOTION_OK } from "../../lib/motion";

const COLS = ["#6F2B90", "#F36F21", "#FAC5A6", "#6F2B90", "#2A0F3D"];

export default function PageWipe() {
    const { pathname } = useLocation();
    const ref = useRef<HTMLDivElement>(null);
    const prev = useRef<string | null>(null);

    useGSAP(() => {
        const from = prev.current;
        prev.current = pathname;
        if (from === null || from === pathname) return;
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            const cols = gsap.utils.toArray<HTMLElement>("[data-wipe]");
            gsap.timeline()
                .set(ref.current, { autoAlpha: 1 })
                .set(cols, { scaleY: 1, transformOrigin: "50% 0%" })
                .to(cols, { scaleY: 0, duration: 0.6, ease: "expo.inOut", stagger: { each: 0.05, from: "start" }, delay: 0.08 })
                .set(ref.current, { autoAlpha: 0 });
        });
        return () => mm.revert();
    }, { dependencies: [pathname], scope: ref });

    return (
        <div ref={ref} aria-hidden="true" className="pointer-events-none invisible fixed inset-0 z-[70] flex">
            {COLS.map((c, i) => (
                <span key={i} data-wipe className="h-full flex-1" style={{ background: c, transform: "scaleY(0)" }} />
            ))}
        </div>
    );
}
