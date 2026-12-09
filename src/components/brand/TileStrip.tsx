/* A single row of brand tiles between sections. As it scrolls past,
   each tile's inner shape turns 90° in sequence, like a mechanical counter. */
import { useRef } from "react";
import Tile, { tileAt } from "./Tile";
import { gsap, useGSAP, MOTION_OK } from "../../lib/motion";

type Props = { count?: number; offset?: number; className?: string };

export default function TileStrip({ count = 12, offset = 0, className = "" }: Props) {
    const ref = useRef<HTMLDivElement>(null);

    useGSAP(() => {
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            const shapes = gsap.utils.toArray<SVGGElement>("[data-tile-shape]", ref.current);
            gsap.to(shapes, {
                rotation: 90,
                svgOrigin: "50 50",
                ease: "none",
                stagger: 0.08,
                scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: 0.6 },
            });
        });
        return () => mm.revert();
    }, { scope: ref });

    return (
        <div ref={ref} aria-hidden="true" className={`grid w-full overflow-hidden ${className}`}
            style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
            {Array.from({ length: count }, (_, i) => <Tile key={i} {...tileAt(i + offset)} />)}
        </div>
    );
}
