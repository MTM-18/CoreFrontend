import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Reveal from "../../brand/Reveal";
import Tile from "../../brand/Tile";
import Poster from "../../../assets/display/22.webp";

const ABOUT_VIDEO_ID = "abZAhxDVUwk";

export default function AboutSection() {
    const { t } = useTranslation();
    // Load YouTube only when asked: saves ~1 MB and keeps phones fast.
    const [play, setPlay] = useState(false);

    return (
        <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-32">
            <div className="grid items-center gap-10 md:grid-cols-12 md:gap-12">
                <div className="md:col-span-5">
                    <Reveal className="font-display text-2xl font-bold tracking-tight text-c-ink md:text-4xl">{t("homePage.aboutSection.title")}</Reveal>
                    <p className="mt-6 text-base leading-relaxed text-c-muted md:text-lg">{t("homePage.aboutSection.body")}</p>
                    <div className="mt-8 flex flex-wrap gap-3">
                        <NavLink to="/about" className="inline-flex h-12 items-center rounded-full bg-c-ink px-6 text-[15px] font-bold text-c-bg transition-opacity hover:opacity-85">
                            {t("homePage.aboutSection.ctaPrimary")}
                        </NavLink>
                        <NavLink to="/contact" className="inline-flex h-12 items-center rounded-full border border-c-line px-6 text-[15px] font-semibold text-c-ink transition-colors hover:border-c-ink">
                            {t("homePage.aboutSection.ctaSecondary")}
                        </NavLink>
                    </div>
                </div>

                <div className="relative md:col-span-7">
                    <div className="relative aspect-video overflow-hidden rounded-[20px] bg-c-surface md:rounded-[28px]">
                        {play ? (
                            <iframe
                                className="absolute inset-0 h-full w-full"
                                src={`https://www.youtube-nocookie.com/embed/${ABOUT_VIDEO_ID}?rel=0&modestbranding=1&playsinline=1&autoplay=1`}
                                title="Core Istanbul introduction video"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                            />
                        ) : (
                            <button type="button" onClick={() => setPlay(true)} className="group absolute inset-0 h-full w-full" aria-label="Play the Core Istanbul introduction video">
                                <img src={Poster} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 ease-expo group-hover:scale-[1.03]" />
                                <span className="absolute inset-0 bg-[#1E1424]/25" />
                                <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-c-orange text-[#1E1424] transition-transform duration-500 ease-expo group-hover:scale-110 md:h-20 md:w-20">
                                    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
                                </span>
                            </button>
                        )}
                    </div>
                    <Tile kind="quarter" bg="purple" fg="peach" fg2="orange" className="absolute -bottom-5 h-14 w-14 ltr:-left-3 rtl:-right-3 md:-bottom-8 md:h-20 md:w-20 ltr:md:-left-8 rtl:md:-right-8" />
                </div>
            </div>
        </section>
    );
}
