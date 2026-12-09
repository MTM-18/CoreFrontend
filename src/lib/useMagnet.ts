/* Gently pulls an element toward the cursor (desktop pointers only).
   Used on the main Apply button only, so it stays special. */
import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "./motion";

export function useMagnet<T extends HTMLElement>(strength = 0.35) {
    const ref = useRef<T>(null);
    useGSAP(() => {
        const el = ref.current;
        if (!el) return;
        const mm = gsap.matchMedia();
        mm.add(`${MOTION_OK} and (hover: hover) and (pointer: fine)`, () => {
            const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "expo.out" });
            const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "expo.out" });
            const move = (e: PointerEvent) => {
                const r = el.getBoundingClientRect();
                xTo((e.clientX - (r.left + r.width / 2)) * strength);
                yTo((e.clientY - (r.top + r.height / 2)) * strength);
            };
            const leave = () => { xTo(0); yTo(0); };
            el.addEventListener("pointermove", move);
            el.addEventListener("pointerleave", leave);
            return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
        });
        return () => mm.revert();
    }, { scope: ref });
    return ref;
}
