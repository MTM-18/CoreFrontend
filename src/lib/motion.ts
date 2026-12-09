/* ------------------------------------------------------------------
   One motion system for the whole site.
   - Register GSAP plugins once.
   - Shared eases and durations so everything feels the same.
   - Every scroll effect is created inside `gsap.matchMedia()` with
     MOTION_OK, so visitors who ask for reduced motion get the final
     state immediately.
------------------------------------------------------------------- */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin);

// Mobile browsers resize the viewport when the address bar hides; don't
// recalculate every pinned section on that (it causes jumps).
ScrollTrigger.config({ ignoreMobileResize: true });

gsap.defaults({ ease: "expo.out", duration: 0.9 });

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const DESKTOP = "(min-width: 768px)";
export const EASE = "expo.out";

export { gsap, ScrollTrigger, SplitText, DrawSVGPlugin, useGSAP };
