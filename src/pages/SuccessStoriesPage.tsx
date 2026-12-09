import { useState } from "react";
import PageHero from "../components/brand/PageHero";
import { useTranslation } from "react-i18next";
import { FaPlay, FaXmark } from "react-icons/fa6";

import { useCmsItemsState } from "../cms/useCmsItems";
import PageShell from "../components/layout/PageShell";
import SearchFilterBar from "../components/ui/SearchFilterBar";

function driveEmbedUrl(url: string) {
    const pathMatch = url.match(/drive\.google\.com\/file\/d\/([^/?#]+)/);
    const queryMatch = url.match(/[?&]id=([^&#]+)/);
    const fileId = pathMatch?.[1] || queryMatch?.[1];
    return fileId ? `https://drive.google.com/file/d/${fileId}/preview` : null;
}

const filterIds = (value: string) => value.split(",").map((id) => id.trim()).filter(Boolean);

export default function SuccessStoriesPage() {
    const { i18n } = useTranslation();
    const lang = i18n.language.startsWith("ar") ? "ar" : "en";
    const isAr = lang === "ar";
    const [activeVideo, setActiveVideo] = useState<string | null>(null);
    const [search, setSearch] = useState("");
    const [activeFilter, setActiveFilter] = useState("all");
    const storiesState = useCmsItemsState("stories");
    const filtersState = useCmsItemsState("filters");
    const cmsStories = storiesState.items;
    const cmsFilters = filtersState.items.filter((filter) => filter.program === "stories");
    const isLoading = storiesState.loading || filtersState.loading;
    const loadError = storiesState.error || filtersState.error;
    const isStale = storiesState.stale || filtersState.stale;
    const filters = cmsFilters.map((filter) => ({
        id: filter.id,
        label: lang === "ar" ? filter.title_ar : filter.title_en,
    }));
    const filterLabelById = new Map(filters.map((filter) => [filter.id, filter.label]));
    const stories = cmsStories.map((story) => ({
        id: story.id,
        name: { en: story.title_en, ar: story.title_ar },
        program: filterIds(story.filter_id).map((id) => filterLabelById.get(id)).filter(Boolean).join(" / ") || story.subtitle_en || story.program,
        quote: { en: story.body_en, ar: story.body_ar },
        link: story.media_path || story.external_url,
        image: story.image_path,
        imagePosition: "object-center",
        filterIds: filterIds(story.filter_id),
    }));
    const selectedFilter = activeFilter === "all" || filters.some((filter) => filter.id === activeFilter)
        ? activeFilter
        : "all";
    const normalizedSearch = search.trim().toLocaleLowerCase();
    const visibleStories = stories.filter((story) => {
        const text = `${story.name[lang]} ${story.program} ${story.quote[lang]}`.toLocaleLowerCase();
        return (selectedFilter === "all" || story.filterIds.includes(selectedFilter)) && (!normalizedSearch || text.includes(normalizedSearch));
    });

    return (
        <PageShell>
            <section
                dir={isAr ? "rtl" : "ltr"}
                className="min-h-screen px-5 pb-16 text-c-ink md:px-8"
            >
                <div className="mx-auto w-full max-w-7xl">
                    <PageHero contained seed={13} title={isAr ? "القصص الملهمة" : "Inspiring Stories"}
                        lead={isAr ? "تعرفوا إلى تجارب خريجينا، والمهارات التي اكتسبوها، والخطوات التي بدأوا بها رحلتهم المهنية." : "Meet our graduates and discover the skills, confidence, and practical steps that shaped their professional journeys."} />

                    <SearchFilterBar
                        search={search}
                        onSearch={setSearch}
                        searchPlaceholder={isAr ? "ابحث في القصص الملهمة" : "Search inspiring stories"}
                        filter={selectedFilter}
                        onFilter={setActiveFilter}
                        filterPlaceholder={isAr ? "كل التصنيفات" : "All filters"}
                        options={[
                            { value: "all", label: isAr ? "كل التصنيفات" : "All filters" },
                            ...filters.map((filter) => ({ value: filter.id, label: filter.label })),
                        ]}
                    />

                    {loadError && isStale && (
                        <p className="mt-5 rounded-2xl border border-core-accent/30 bg-core-accent/10 px-4 py-3 text-sm text-core-textDark/75 dark:text-white/75">
                            {isAr ? "نعرض آخر نسخة محفوظة لأن الاتصال بالمحتوى تعثر مؤقتاً." : "Showing the last saved stories while the CMS connection recovers."}
                        </p>
                    )}

                    {isLoading && stories.length === 0 && (
                        <p className="mt-8 text-center text-core-textDark/60 dark:text-white/60">
                            {isAr ? "جاري تحميل القصص الملهمة..." : "Loading inspiring stories..."}
                        </p>
                    )}

                    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {visibleStories.map((story) => (
                            <button
                                type="button"
                                key={story.id}
                                onClick={() => setActiveVideo(story.link)}
                                className="group isolate block overflow-hidden rounded-[1.4rem] bg-white/70 text-start shadow-[0_18px_45px_rgba(31,10,45,0.12)] transition-shadow duration-300 hover:shadow-[0_22px_55px_rgba(31,10,45,0.2)] dark:bg-[#1b0b20]"
                                style={{ transform: "translateZ(0)" }}
                            >
                                <div className="relative aspect-[4/4.4] overflow-hidden bg-c-surface">
                                    <img
                                        src={story.image}
                                        alt=""
                                        aria-hidden="true"
                                        className={`absolute inset-0 h-full w-full scale-110 object-cover blur-xl md:hidden ${story.imagePosition}`}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                    <div className="absolute inset-0 bg-black/20 md:hidden" />
                                    <img
                                        src={story.image}
                                        alt={story.name[lang]}
                                        className={`relative h-full w-full object-contain md:object-cover ${story.imagePosition}`}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#1b0b20] via-black/20 via-35% to-transparent" />

                                    <span className="absolute start-4 top-4 rounded-full bg-[#1E1424]/70 px-3 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-white shadow-lg md:start-5 md:top-5">
                                        {story.program}
                                    </span>

                                    <span className="absolute bottom-4 end-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-core-brand shadow-[0_12px_32px_rgba(0,0,0,0.38)] transition group-hover:scale-105">
                                        <FaPlay className="ms-1 text-sm" />
                                    </span>
                                </div>

                                <div className="relative bg-white/70 p-4 dark:bg-[#1b0b20]">
                                    <h2 className="text-base font-semibold text-core-textDark dark:text-white">
                                        {story.name[lang]}
                                    </h2>
                                    {story.quote[lang] && (
                                        <p className="mt-2 line-clamp-3 border-s-2 border-core-accent ps-3 text-xs italic leading-5 text-core-textDark/75 dark:text-white/80">
                                            &ldquo;{story.quote[lang]}&rdquo;
                                        </p>
                                    )}
                                </div>
                            </button>
                        ))}
                    </div>
                    {visibleStories.length === 0 && stories.length > 0 && (
                        <p className="mt-8 text-center text-core-textDark/60 dark:text-white/60">
                            {isAr ? "لا توجد نتائج." : "No matching inspiring stories."}
                        </p>
                    )}
                    {!isLoading && stories.length === 0 && loadError && (
                        <p className="mt-8 text-center text-core-textDark/60 dark:text-white/60">
                            {isAr ? "تعذر تحميل القصص الآن. يرجى المحاولة لاحقاً." : "Stories could not be loaded right now. Please try again shortly."}
                        </p>
                    )}
                </div>
            </section>
            {activeVideo && (
                <div className="fixed inset-0 z-[100] grid place-items-center bg-[#09040c]/90 p-4 " onClick={() => setActiveVideo(null)}>
                    <div className="relative w-full max-w-5xl rounded-[2rem] bg-gradient-to-br from-core-brand via-[#552451] to-core-accent p-[2px] shadow-[0_35px_110px_rgba(0,0,0,.75)]" onClick={(event) => event.stopPropagation()}>
                        <div className="relative overflow-hidden rounded-[calc(2rem-2px)] border border-c-line bg-[#0d0710] p-3 sm:p-4">
                            <button type="button" className="absolute end-5 top-5 z-20 flex h-10 w-10 items-center justify-center text-core-accent transition hover:text-c-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-core-accent" onClick={() => setActiveVideo(null)} aria-label={isAr ? "إغلاق" : "Close video"}><FaXmark className="text-2xl drop-shadow-[0_4px_14px_rgba(0,0,0,.7)]" /></button>
                            <div className="overflow-hidden rounded-2xl border border-c-line bg-black shadow-inner">
                                {activeVideo.includes("youtube.com") || activeVideo.includes("youtu.be") ? (
                                    <iframe title="Inspiring story video" src={activeVideo.replace("watch?v=", "embed/").replace("youtu.be/", "www.youtube.com/embed/")} className="aspect-video w-full" allow="autoplay; encrypted-media; picture-in-picture" loading="lazy" allowFullScreen />
                                ) : activeVideo.includes("drive.google.com") && driveEmbedUrl(activeVideo) ? (
                                    <iframe title="Success story media" src={driveEmbedUrl(activeVideo) || undefined} className="aspect-video w-full bg-black" allow="autoplay; fullscreen" loading="lazy" allowFullScreen />
                                ) : activeVideo.includes("drive.google.com/drive/folders/") ? (
                                    <div className="grid min-h-80 place-items-center px-6 py-16 text-center text-c-ink">
                                        <div className="max-w-lg">
                                            <h3 className="text-xl font-semibold">This is a Google Drive folder link</h3>
                                            <p className="mt-3 text-sm leading-7 text-c-muted">
                                                Open the video file inside the folder, choose Share, and paste the individual file link ending in /file/d/.../view.
                                            </p>
                                            <a href={activeVideo} target="_blank" rel="noreferrer" className="mt-6 inline-flex rounded-full bg-core-accent px-5 py-3 text-sm font-semibold text-white">
                                                Open Drive folder
                                            </a>
                                        </div>
                                    </div>
                                ) : (
                                    <video src={activeVideo} className="max-h-[85vh] w-full" controls autoPlay playsInline />
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </PageShell>
    );
}
