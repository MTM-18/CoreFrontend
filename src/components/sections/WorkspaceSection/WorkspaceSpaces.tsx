import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { gsap, useGSAP, MOTION_OK } from "../../../lib/motion";

import { useCmsItems } from "../../../cms/useCmsItems";
import sharedImg from "../../../assets/display/5.webp";
import meetingImg from "../../../assets/display/W3.webp";
import trainingImg from "../../../assets/display/3.webp";
import officesImg from "../../../assets/display/W5.webp";
import cafeImg from "../../../assets/display/coworking.webp";

type SpaceId = "shared" | "meeting" | "training" | "offices" | "cafe";

type Space = {
    id: SpaceId;
    image: string;
    tagKeys: string[];
};

const SPACES: Space[] = [
    {
        id: "shared",
        image: sharedImg,
        tagKeys: [
            "highSpeedInternet",
            "creativeSpaces",
            "hotDrinks",
            "laserPrinting",
        ],
    },
    {
        id: "meeting",
        image: meetingImg,
        tagKeys: [
            "bigTv",
            "laserPrinting",
            "whiteboard",
        ],
    },
    {
        id: "training",
        image: trainingImg,
        tagKeys: [
            "bigTv",
            "laserPrinting",
            "whiteboard",
        ],
    },
    {
        id: "offices",
        image: officesImg,
        tagKeys: [
            "technicalSupport",
            "laserPrinting",
            "whiteboard",
            "logisticalSupport",
            "highSpeedInternet",
        ],
    },
    {
        id: "cafe",
        image: cafeImg,
        tagKeys: [
            "hotColdDrinks",
            "snacks",
            "youthFriendly",
        ],
    },
];

// Card tones in the brand rhythm; text colour follows each tone.
const TONES = [
    { bg: "bg-c-card border border-c-line", ink: "text-c-ink", sub: "text-c-muted", tag: "border-c-line text-c-muted" },
    { bg: "bg-[#FAC5A6]", ink: "text-[#1E1424]", sub: "text-[#1E1424]/75", tag: "border-[#1E1424]/20 text-[#1E1424]/80" },
    { bg: "bg-[#6F2B90]", ink: "text-white", sub: "text-white/80", tag: "border-white/25 text-white/85" },
    { bg: "bg-c-card border border-c-line", ink: "text-c-ink", sub: "text-c-muted", tag: "border-c-line text-c-muted" },
    { bg: "bg-[#F36F21]", ink: "text-[#1E1424]", sub: "text-[#1E1424]/80", tag: "border-[#1E1424]/20 text-[#1E1424]/85" },
];

/* The spaces stack like the homepage program cards: each sticks, the next slides over it. */
export default function WorkspaceSpaces() {
    const { t } = useTranslation();
    const ref = useRef<HTMLElement>(null);
    const cmsImages = useCmsItems("workspace_images");
    const imageBySpace = new Map(
        cmsImages
            .filter((item) => item.program && item.image_path)
            .map((item) => [item.program as SpaceId, item.image_path]),
    );

    useGSAP(() => {
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            const cards = gsap.utils.toArray<HTMLElement>("[data-space]");
            cards.forEach((card, i) => {
                const next = cards[i + 1];
                if (!next) return;
                gsap.to(card.querySelector("[data-space-body]"), {
                    scale: 0.92, filter: "brightness(0.75)", ease: "none",
                    scrollTrigger: { trigger: next, start: "top 65%", end: "top 15%", scrub: true },
                });
            });
        });
        return () => mm.revert();
    }, { scope: ref });

    return (
        <section ref={ref} className="mx-auto max-w-7xl px-4 pb-16 md:px-8 md:pb-24">
            <div className="flex flex-col gap-6 md:gap-10">
                {SPACES.map((space, i) => {
                    const tone = TONES[i % TONES.length];
                    return (
                        <article key={space.id} data-space className="sticky" style={{ top: `calc(80px + ${i * 12}px)` }}>
                            <div data-space-body className={`origin-top overflow-hidden rounded-[20px] will-change-transform md:rounded-[28px] ${tone.bg}`}>
                                <div className="grid md:min-h-[58vh] md:grid-cols-2">
                                    <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto">
                                        <img src={imageBySpace.get(space.id) || space.image} alt={t(`workspacePage.spaces.${space.id}.imgAlt`)}
                                            className="absolute inset-0 h-full w-full object-cover" loading="lazy" decoding="async" />
                                    </div>
                                    <div className="flex flex-col p-6 md:p-12">
                                        <span dir="ltr" className={`self-start text-sm font-semibold tabular-nums ${tone.sub}`}>
                                            {String(i + 1).padStart(2, "0")} / {String(SPACES.length).padStart(2, "0")}
                                        </span>
                                        <h2 className={`mt-5 font-display text-2xl font-bold leading-tight tracking-tight md:mt-auto md:text-4xl ${tone.ink}`}>
                                            {t(`workspacePage.spaces.${space.id}.title`)}
                                        </h2>
                                        <p className={`mt-3 max-w-md text-[15px] leading-relaxed md:mt-4 md:text-base ${tone.sub}`}>
                                            {t(`workspacePage.spaces.${space.id}.description`)}
                                        </p>
                                        <ul className="mt-6 flex flex-wrap gap-2">
                                            {space.tagKeys.map((tagKey) => (
                                                <li key={tagKey} className={`rounded-full border px-3 py-1 text-sm ${tone.tag}`}>
                                                    {t(`workspacePage.spaces.tags.${tagKey}`)}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}
