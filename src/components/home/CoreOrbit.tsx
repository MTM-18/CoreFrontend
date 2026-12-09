/* ------------------------------------------------------------------
   Signature moment 2: "The Core orbit".
   The logo's rings become the branch map: Istanbul in the centre,
   Aleppo, Damascus and Diyala on the rings around it. On scroll the
   rings draw themselves and the branch dots travel into place.
   Flat SVG: light, sharp on every screen, works in both themes.
------------------------------------------------------------------- */
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import Reveal from "../brand/Reveal";
import { gsap, useGSAP, MOTION_OK } from "../../lib/motion";

type Branch = { id: "aleppo" | "damascus" | "diyala"; country: "sy" | "iq"; r: number; angle: number };
// Angles roughly follow the real bearing from Istanbul (south-east), spread for legibility.
const BRANCHES: Branch[] = [
    { id: "aleppo", country: "sy", r: 120, angle: 128 },
    { id: "damascus", country: "sy", r: 190, angle: 150 },
    { id: "diyala", country: "iq", r: 255, angle: 108 },
];
const C = 300; // centre of the 600×600 viewBox
const pos = (r: number, deg: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) };
};

export default function CoreOrbit() {
    const { t } = useTranslation();
    const ref = useRef<HTMLElement>(null);
    const [active, setActive] = useState<Branch["id"] | null>(null);

    useGSAP(() => {
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            const tl = gsap.timeline({
                scrollTrigger: { trigger: "[data-orbit-svg]", start: "top 80%", end: "center 45%", scrub: 0.8 },
            });
            tl.from("[data-orbit-ring]", { drawSVG: "0%", duration: 1, stagger: 0.15, ease: "none" }, 0)
                .from("[data-orbit-core]", { scale: 0, transformOrigin: "50% 50%", duration: 0.4, ease: "back.out(2)" }, 0)
                .from("[data-orbit-branch]", { rotation: -110, svgOrigin: `${C} ${C}`, duration: 1, stagger: 0.12, ease: "power2.out" }, 0.25)
                .from("[data-orbit-label]", { autoAlpha: 0, y: 8, duration: 0.3, stagger: 0.1 }, 1);
            gsap.from("[data-orbit-row]", { y: 20, autoAlpha: 0, duration: 0.8, stagger: 0.08, scrollTrigger: { trigger: "[data-orbit-list]", start: "top 85%", once: true } });
        });
        return () => mm.revert();
    }, { scope: ref });

    const rows: { id: string; city: string; country: string; branch?: Branch["id"]; hq?: boolean }[] = [
        { id: "istanbul", city: t("home2.cities.istanbul"), country: t("home2.countries.tr"), hq: true },
        ...BRANCHES.map((b) => ({ id: b.id, city: t(`home2.cities.${b.id}`), country: t(`home2.countries.${b.country}`), branch: b.id })),
    ];

    return (
        <section ref={ref} className="relative overflow-hidden border-y border-c-line bg-c-surface">
            <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-20 md:grid-cols-2 md:gap-16 md:px-8 md:py-28">
                <div>
                    <Reveal className="font-display text-2xl font-bold tracking-tight text-c-ink md:text-4xl">{t("home2.orbitTitle")}</Reveal>
                    <p className="mt-5 max-w-md text-base leading-relaxed text-c-muted md:text-lg">{t("home2.orbitBody")}</p>
                    <ul data-orbit-list className="mt-10 border-b border-c-line">
                        {rows.map((r) => (
                            <li key={r.id} data-orbit-row>
                                <button type="button" onMouseEnter={() => setActive(r.branch ?? null)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(r.branch ?? null)} onBlur={() => setActive(null)} onClick={() => setActive(r.branch ?? null)}
                                    className="flex w-full items-baseline justify-between gap-4 border-t border-c-line py-4 text-start">
                                    <span className={`font-display text-lg font-semibold transition-colors md:text-xl ${active && active === r.branch ? "text-c-orange" : "text-c-ink"}`}>{r.city}</span>
                                    <span className="text-sm text-c-muted">{r.hq ? `${t("home2.hq")} · ` : ""}{r.country}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>

                <svg data-orbit-svg viewBox="0 0 600 600" style={{ direction: "ltr" }} className="mx-auto w-full max-w-[520px]" role="img" aria-label={t("home2.orbitTitle")}>
                    {[120, 190, 255].map((r) => (
                        <circle key={r} data-orbit-ring cx={C} cy={C} r={r} fill="none" stroke="rgb(var(--c-purple))" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray={r === 255 ? "2 7" : undefined} transform={`rotate(-90 ${C} ${C})`} />
                    ))}
                    {BRANCHES.map((b) => {
                        const p = pos(b.r, b.angle);
                        const on = active === b.id;
                        return (
                            <g key={b.id} data-orbit-branch>
                                <circle cx={p.x} cy={p.y} r={on ? 26 : 18} fill="#F36F21" fillOpacity={on ? 0.2 : 0.12} style={{ transition: "r .4s, fill-opacity .4s" }} />
                                <circle cx={p.x} cy={p.y} r="8" fill={on ? "#F36F21" : "rgb(var(--c-purple))"} style={{ transition: "fill .3s" }} />
                            </g>
                        );
                    })}
                    {BRANCHES.map((b) => {
                        const p = pos(b.r, b.angle);
                        return (
                            <text key={b.id} data-orbit-label x={p.x + 18} y={p.y + 5} fontSize="17" fontWeight="600" fill="rgb(var(--c-ink))" style={{ fontFamily: "inherit" }}>
                                {t(`home2.cities.${b.id}`)}
                            </text>
                        );
                    })}
                    <g data-orbit-core>
                        <circle cx={C} cy={C} r="46" fill="#6F2B90" />
                        {/* The "C" of the logo: an open ring around the core */}
                        <path d={`M${C + 26} ${C - 22}A34 34 0 1 0 ${C + 26} ${C + 22}`} fill="none" stroke="#F36F21" strokeWidth="9" strokeLinecap="round" />
                        <circle cx={C} cy={C} r="8" fill="#FAC5A6" />
                    </g>
                    <text data-orbit-label x={C} y={C + 76} textAnchor="middle" fontSize="18" fontWeight="700" fill="rgb(var(--c-ink))" style={{ fontFamily: "inherit" }}>{t("home2.cities.istanbul")}</text>
                </svg>
            </div>
        </section>
    );
}
