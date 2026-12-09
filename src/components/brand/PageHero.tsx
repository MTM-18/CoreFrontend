/* ------------------------------------------------------------------
   Shared header for inner pages: big title, one short lead, and a small
   cluster of brand tiles that turns and locks into place on load.
   One loud thing per screen: the title. The tiles are the signature.
------------------------------------------------------------------- */
import { useRef, type ReactNode } from "react";
import Tile, { tileAt } from "./Tile";
import Reveal from "./Reveal";
import { gsap, useGSAP, MOTION_OK } from "../../lib/motion";

/** `contained`: the page already provides max width and side padding. */
type Props = { title: ReactNode; lead?: ReactNode; seed?: number; children?: ReactNode; contained?: boolean };

// 3×2 cluster with two gaps, so it reads as "pieces", not a block.
const SLOTS = [0, 1, 2, 3, 4, 5];
const EMPTY = new Set([2, 3]);

export default function PageHero({ title, lead, seed = 0, children, contained = false }: Props) {
    const ref = useRef<HTMLElement>(null);

    useGSAP(() => {
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            gsap.from("[data-ph-tile]", { scale: 0.3, rotation: (i) => (i % 2 ? 90 : -90), autoAlpha: 0, duration: 1.1, stagger: 0.07, delay: 0.1 });
            gsap.from("[data-ph-tile] [data-tile-shape]", { rotation: -90, svgOrigin: "50 50", duration: 1.2, stagger: 0.07, delay: 0.25 });
            gsap.from("[data-ph-lead]", { y: 20, autoAlpha: 0, duration: 0.9, delay: 0.25 });
        });
        return () => mm.revert();
    }, { scope: ref });

    return (
        <header ref={ref} className={`relative pb-10 pt-10 md:pb-16 md:pt-20 ${contained ? "" : "mx-auto max-w-7xl px-5 md:px-8"}`}>
            <div className="flex items-start justify-between gap-6">
                <div className="min-w-0 max-w-3xl">
                    <Reveal as="h1" immediate className="font-display text-[clamp(1.875rem,6.5vw,3.5rem)] font-bold leading-[1.04] tracking-[-0.03em] text-c-ink">
                        {title}
                    </Reveal>
                    {lead && <p data-ph-lead className="mt-5 max-w-2xl text-base leading-relaxed text-c-muted md:mt-6 md:text-lg">{lead}</p>}
                    {children && <div data-ph-lead className="mt-7">{children}</div>}
                </div>
                <div aria-hidden="true" className="grid w-16 shrink-0 grid-cols-3 sm:w-24 md:w-36">
                    {SLOTS.map((i) => (EMPTY.has(i) ? <span key={i} /> : (
                        <span key={i} data-ph-tile className="block"><Tile {...tileAt(i + seed)} /></span>
                    )))}
                </div>
            </div>
        </header>
    );
}
