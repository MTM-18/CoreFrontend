import { useEffect, useRef, useState } from "react";
import PageHero from "../components/brand/PageHero";
import { useTranslation } from "react-i18next";
import { FaChevronLeft, FaChevronRight, FaPlay, FaYoutube } from "react-icons/fa";
import { FaXmark } from "react-icons/fa6";
import PageShell from "../components/layout/PageShell";
import { useCmsItems } from "../cms/useCmsItems";

type LocalizedText = { en: string; ar: string };

type Episode = {
    number: number;
    videoId: string;
    title: LocalizedText;
    guest: LocalizedText;
    description: LocalizedText;
};

type PodcastShort = {
    videoId: string;
    episode: number;
    title: LocalizedText;
};

const thumbnailUrl = (videoId: string) => `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

function youtubeId(url: string) {
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([^?&/]+)/);
    return match?.[1] || url;
}

export default function PodcastPage() {
    const { i18n } = useTranslation();
    const lang = i18n.language.startsWith("ar") ? "ar" : "en";
    const isAr = lang === "ar";
    const cmsEpisodes = useCmsItems("podcasts");
    const episodes: Episode[] = cmsEpisodes.map((episode, index) => ({
        number: index + 1,
        videoId: youtubeId(episode.external_url || episode.media_path),
        title: { en: episode.title_en, ar: episode.title_ar },
        guest: { en: episode.subtitle_en, ar: episode.subtitle_ar },
        description: { en: episode.body_en, ar: episode.body_ar },
    }));
    const cmsShorts: PodcastShort[] = cmsEpisodes.flatMap((episode, episodeIndex) =>
        (episode.shorts || []).map((short) => ({
            videoId: youtubeId(short.youtube_url),
            episode: episodeIndex + 1,
            title: { en: short.title_en, ar: short.title_ar },
        }))
    );
    const shorts = cmsShorts;
    const [playingId, setPlayingId] = useState<string | null>(null);
    const [activeVideoId, setActiveVideoId] = useState("");
    const [activeShort, setActiveShort] = useState<PodcastShort | null>(null);
    const shortsRef = useRef<HTMLDivElement | null>(null);
    const shortsDragRef = useRef({
        active: false,
        moved: false,
        startX: 0,
        startScrollLeft: 0,
        lastX: 0,
        lastTime: 0,
        velocity: 0,
        pointerId: -1,
    });
    const suppressShortClickRef = useRef(false);
    const activeEpisode = episodes.find((episode) => episode.videoId === activeVideoId) ?? episodes[0];
    const activeEpisodeShorts = activeEpisode
        ? shorts.filter((short) => short.episode === activeEpisode.number)
        : [];

    const selectEpisode = (videoId: string) => {
        setActiveVideoId(videoId);
        setActiveShort(null);
        if (shortsRef.current) shortsRef.current.scrollLeft = 0;
    };

    useEffect(() => {
        if (!activeShort) return;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setActiveShort(null);
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", onKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [activeShort]);

    const scrollShorts = (direction: -1 | 1) => {
        shortsRef.current?.scrollBy({
            left: direction * Math.min(window.innerWidth * 0.72, 720),
            behavior: "smooth",
        });
    };

    const startShortsDrag = (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.pointerType !== "mouse" || event.button !== 0 || !shortsRef.current) return;

        shortsDragRef.current = {
            active: true,
            moved: false,
            startX: event.clientX,
            startScrollLeft: shortsRef.current.scrollLeft,
            lastX: event.clientX,
            lastTime: event.timeStamp,
            velocity: 0,
            pointerId: event.pointerId,
        };
        shortsRef.current.style.scrollSnapType = "none";
        shortsRef.current.style.scrollBehavior = "auto";
    };

    const moveShortsDrag = (event: React.PointerEvent<HTMLDivElement>) => {
        const drag = shortsDragRef.current;
        if (!drag.active || !shortsRef.current) return;

        const distance = event.clientX - drag.startX;
        if (Math.abs(distance) > 5 && !drag.moved) {
            drag.moved = true;
            shortsRef.current.setPointerCapture(event.pointerId);
        }
        shortsRef.current.scrollLeft = drag.startScrollLeft - distance;

        const elapsed = event.timeStamp - drag.lastTime;
        if (elapsed > 0) {
            const instantVelocity = (drag.lastX - event.clientX) / elapsed;
            drag.velocity = drag.velocity * 0.7 + instantVelocity * 0.3;
            drag.lastX = event.clientX;
            drag.lastTime = event.timeStamp;
        }
    };

    const finishShortsDrag = () => {
        const drag = shortsDragRef.current;
        if (!drag.active) return;

        drag.active = false;
        if (shortsRef.current?.hasPointerCapture(drag.pointerId)) {
            shortsRef.current.releasePointerCapture(drag.pointerId);
        }

        const carousel = shortsRef.current;
        if (carousel) {
            carousel.style.scrollBehavior = "smooth";
            carousel.scrollBy({ left: drag.velocity * 280, behavior: "smooth" });
            window.setTimeout(() => {
                carousel.style.scrollSnapType = "";
                carousel.style.scrollBehavior = "";
            }, 350);
        }

        if (drag.moved) {
            suppressShortClickRef.current = true;
            window.setTimeout(() => {
                suppressShortClickRef.current = false;
            }, 0);
        }
    };

    const openShort = (short: PodcastShort) => {
        if (!suppressShortClickRef.current) setActiveShort(short);
    };

    return (
        <PageShell>
            <section
                className="mx-auto w-full max-w-7xl overflow-hidden px-5 pb-16 md:px-8"
                dir={isAr ? "rtl" : "ltr"}
            >
                <PageHero contained seed={17} title={isAr ? "حوارات ملهمة وتجارب حقيقية" : "Real stories. Practical conversations."}
                    lead={isAr ? "بودكاست كور: لقاءات مع رواد أعمال وخبراء من مجتمعنا." : "The Core podcast: conversations with founders and experts from our community."} />

                {activeEpisode && <section className="mt-3">
                    <h2 className="mb-4 text-xl font-semibold text-c-ink md:text-2xl">
                        {isAr ? "أحدث الحلقات" : "Latest Episodes"}
                    </h2>

                    <div className="podcast-episode-layout overflow-hidden rounded-[24px] border border-c-line bg-c-surface shadow-[0_24px_70px_rgba(0,0,0,0.3)]">
                        <div className="aspect-video w-full bg-black">
                            {playingId === activeEpisode.videoId ? (
                                <iframe
                                    key={activeEpisode.videoId}
                                    src={`https://www.youtube-nocookie.com/embed/${activeEpisode.videoId}?rel=0&autoplay=1&playsinline=1`}
                                    title={activeEpisode.title[lang]}
                                    className="h-full w-full"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    referrerPolicy="strict-origin-when-cross-origin"
                                    allowFullScreen
                                />
                            ) : (
                                /* Poster first: the YouTube player (about 1 MB) loads only when someone presses play. */
                                <button type="button" onClick={() => setPlayingId(activeEpisode.videoId)} className="group relative block h-full w-full"
                                    aria-label={(isAr ? "تشغيل: " : "Play: ") + activeEpisode.title[lang]}>
                                    <img src={`https://i.ytimg.com/vi/${activeEpisode.videoId}/maxresdefault.jpg`} alt="" className="h-full w-full object-cover" decoding="async"
                                        onError={(e) => { const img = e.currentTarget; if (!img.src.includes("hqdefault")) img.src = thumbnailUrl(activeEpisode.videoId); }} />
                                    <span className="absolute inset-0 bg-black/20 transition-colors group-hover:bg-black/10" />
                                    <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-c-orange text-[#1E1424] shadow-lg transition-transform duration-300 group-hover:scale-110 md:h-20 md:w-20">
                                        <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
                                    </span>
                                </button>
                            )}
                        </div>

                        <aside className="podcast-episode-sidebar border-t border-c-line bg-c-surface">
                            <div className="bg-gradient-to-br from-white/[0.07] to-transparent p-5 sm:p-6 md:p-8">
                                <h3 className="max-w-4xl text-xl font-semibold leading-tight text-c-ink md:text-2xl">
                                    {activeEpisode.title[lang]}
                                </h3>
                                <p className="mt-3 text-sm font-semibold leading-6 text-c-ink">
                                    {isAr ? "الضيف: " : "Guest: "}
                                    {activeEpisode.guest[lang]}
                                </p>
                            </div>
                            <div>
                                <div className="border-t border-c-line px-5 py-4 text-sm font-semibold text-c-muted sm:px-6">
                                    {isAr ? "الحلقات التالية" : "Next Episodes"}
                                </div>
                                <div className="grid gap-px bg-c-card md:grid-cols-2">
                                    {episodes.map((episode) => {
                                        const isActive = episode.videoId === activeEpisode.videoId;
                                        return (
                                            <button
                                                key={episode.videoId}
                                                type="button"
                                                onClick={() => selectEpisode(episode.videoId)}
                                                className={[
                                                    "grid w-full grid-cols-[120px,minmax(0,1fr)] items-center gap-4 overflow-hidden bg-[#1a0b1b]/95 p-4 text-start transition sm:grid-cols-[170px,minmax(0,1fr)]",
                                                    isActive ? "bg-c-card shadow-[inset_0_3px_0_#f37b27]" : "hover:bg-c-card",
                                                ].join(" ")}
                                            >
                                                <div className="relative aspect-video overflow-hidden rounded-lg bg-black">
                                                    <img
                                                        src={thumbnailUrl(episode.videoId)}
                                                        alt=""
                                                        loading="lazy"
                                                        decoding="async"
                                                        className="h-full w-full object-cover"
                                                    />
                                                    <span className="absolute inset-0 grid place-items-center bg-black/15">
                                                        <span className="grid h-9 w-9 place-items-center rounded-full bg-red-600 text-[11px] text-white shadow-lg">
                                                            <FaPlay className="ms-0.5" />
                                                        </span>
                                                    </span>
                                                </div>
                                                <div className="min-w-0">
                                                    <h4 className="line-clamp-3 break-words text-sm font-semibold leading-6 text-c-ink sm:text-base">
                                                        {episode.title[lang]}
                                                    </h4>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </aside>
                    </div>
                </section>}

                {activeEpisode && activeEpisodeShorts.length > 0 && <section className="mt-14">
                    <div className="flex items-end justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2">
                                <FaYoutube className="text-2xl text-red-500" />
                                <h2 className="text-xl font-semibold text-c-ink md:text-2xl">
                                    {isAr ? "مقتطفات قصيرة" : "YouTube Shorts"}
                                </h2>
                            </div>
                            <p className="mt-2 text-sm text-c-ink">
                                {isAr
                                    ? "أفكار سريعة ولحظات مختارة من الحلقة المحددة."
                                    : "Quick ideas and selected moments from the selected episode."}
                            </p>
                        </div>
                        <div className="hidden items-center gap-2 sm:flex" dir="ltr">
                            <button
                                type="button"
                                onClick={() => scrollShorts(-1)}
                                aria-label={isAr ? "السابق" : "Previous Shorts"}
                                className="grid h-10 w-10 place-items-center rounded-full border border-c-line bg-c-card text-c-muted transition hover:bg-c-card hover:text-c-ink"
                            >
                                <FaChevronLeft />
                            </button>
                            <button
                                type="button"
                                onClick={() => scrollShorts(1)}
                                aria-label={isAr ? "التالي" : "Next Shorts"}
                                className="grid h-10 w-10 place-items-center rounded-full border border-c-line bg-c-card text-c-muted transition hover:bg-c-card hover:text-c-ink"
                            >
                                <FaChevronRight />
                            </button>
                        </div>
                    </div>

                    <div
                        ref={shortsRef}
                        dir="ltr"
                        onPointerDown={startShortsDrag}
                        onPointerMove={moveShortsDrag}
                        onPointerUp={finishShortsDrag}
                        onPointerCancel={finishShortsDrag}
                        onDragStart={(event) => event.preventDefault()}
                        className="mt-5 flex cursor-grab snap-x snap-proximity select-none gap-4 overflow-x-auto overscroll-x-contain scroll-smooth pb-5 touch-pan-x active:cursor-grabbing [scrollbar-color:rgba(255,255,255,0.25)_transparent] [scrollbar-width:thin]"
                    >
                        {activeEpisodeShorts.map((short) => (
                            <button
                                key={short.videoId}
                                type="button"
                                onClick={() => openShort(short)}
                                dir={isAr ? "rtl" : "ltr"}
                                className="group relative aspect-[9/16] w-[190px] shrink-0 snap-start overflow-hidden rounded-2xl border border-c-line bg-black shadow-lg transition duration-300 hover:-translate-y-1 hover:border-c-line sm:w-[220px]"
                            >
                                <img
                                    src={thumbnailUrl(short.videoId)}
                                    alt={short.title[lang]}
                                    loading="lazy"
                                    decoding="async"
                                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
                                <span className="absolute end-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-red-600 text-sm text-white shadow-lg transition group-hover:scale-110">
                                    <FaPlay className="ms-0.5" />
                                </span>
                                <div className="absolute inset-x-0 bottom-0 p-4">
                                    <span className="inline-flex items-center rounded-full bg-c-surface px-2.5 py-1 text-[10px] font-semibold text-c-ink ">
                                        {isAr ? `من الحلقة ${short.episode}` : `From Episode ${short.episode}`}
                                    </span>
                                    <h3 className="mt-3 line-clamp-3 text-sm font-semibold leading-5 text-c-ink">
                                        {short.title[lang]}
                                    </h3>
                                    <div className="mt-3 text-[11px] font-semibold text-c-muted">
                                        {isAr ? "تشغيل المقطع" : "Play Short"}
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </section>}
            </section>

            {activeShort && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={activeShort.title[lang]}
                    className="fixed inset-0 z-[100] grid place-items-center bg-c-surface p-4 "
                    onClick={() => setActiveShort(null)}
                >
                    <div
                        className="relative w-[min(94vw,calc((100dvh-6rem)*9/16))] max-w-[470px] rounded-[28px] bg-gradient-to-br from-core-brand via-fuchsia-600 to-core-accent p-[2px] shadow-[0_30px_100px_rgba(0,0,0,0.7)]"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="overflow-hidden rounded-[26px] bg-[#100617]">
                            <div className="flex items-center justify-between gap-4 px-4 py-3">
                                <div className="min-w-0">
                                    <h2 className="truncate text-sm font-semibold text-c-ink">
                                        {activeShort.title[lang]}
                                    </h2>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setActiveShort(null)}
                                    aria-label={isAr ? "إغلاق" : "Close"}
                                    className="grid h-8 w-8 shrink-0 place-items-center text-core-accent transition hover:text-c-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-core-accent"
                                >
                                    <FaXmark className="text-xl drop-shadow-[0_4px_14px_rgba(0,0,0,.7)]" />
                                </button>
                            </div>
                            <div className="aspect-[9/16] w-full bg-black">
                                <iframe
                                    src={`https://www.youtube-nocookie.com/embed/${activeShort.videoId}?autoplay=1&playsinline=1&rel=0`}
                                    title={activeShort.title[lang]}
                                    className="h-full w-full"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    referrerPolicy="strict-origin-when-cross-origin"
                                    loading="lazy"
                                    allowFullScreen
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </PageShell>
    );
}
