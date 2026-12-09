/* Headline that rises line by line out of a mask when it scrolls into view. */
import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, useGSAP, MOTION_OK } from "../../lib/motion";

type Props = { as?: ElementType; children: ReactNode; className?: string; delay?: number; immediate?: boolean };

export default function Reveal({ as: Tag = "h2", children, className = "", delay = 0, immediate = false }: Props) {
    const ref = useRef<HTMLElement>(null);

    useGSAP(() => {
        const el = ref.current;
        if (!el) return;
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            let split: SplitText | undefined;
            // Wait for fonts so lines are measured with the real typeface.
            document.fonts.ready.then(() => {
                if (!el.isConnected) return;
                split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "reveal-line" });
                gsap.from(split.lines, {
                    yPercent: 110,
                    duration: 1,
                    stagger: 0.09,
                    delay,
                    scrollTrigger: immediate ? undefined : { trigger: el, start: "top 88%", once: true },
                });
            });
            return () => split?.revert();
        });
        return () => mm.revert();
    }, { scope: ref });

    return <Tag ref={ref} className={className}>{children}</Tag>;
}
