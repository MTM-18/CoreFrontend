import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { listItems } from "../../../cms/api";

import FallbackImage from "../../../assets/logo/fullColorLogo.svg";
import Reveal from "../../brand/Reveal";
import { gsap, useGSAP, MOTION_OK } from "../../../lib/motion";

type NewsItem = {
    id: string;
    title: string;
    body: string | null;
    image_path: string | null;
    published_at: string;
};

type NewsApiItem = {
    id?: unknown;
    title?: unknown;
    body?: unknown;
    image_path?: unknown;
    published_at?: unknown;
};

type NewsApiResponse = {
    ok?: boolean;
    items?: NewsApiItem[];
};

function nullableString(value: unknown): string | null {
    return typeof value === "string" ? value : null;
}

function formatDate(iso: string, lang: "ar" | "en") {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return new Intl.DateTimeFormat(lang === "ar" ? "ar" : "en", {
        month: "long",
        year: "numeric",
    }).format(d);
}

export default function NewsSection() {
    const { t, i18n } = useTranslation();

    const lang: "ar" | "en" = i18n.language?.startsWith("ar") ? "ar" : "en";

    const [items, setItems] = useState<NewsItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [open, setOpen] = useState<string>("");
    const ref = useRef<HTMLElement>(null);

    useEffect(() => {
        const controller = new AbortController();

        (async () => {
            try {
                setLoading(true);
                setError("");

                if (import.meta.env.DEV) {
                    const localItems = await listItems("news");
                    setItems(localItems.slice(0, 4).map((item) => ({
                        id: item.id,
                        title: lang === "ar" ? item.title_ar : item.title_en,
                        body: lang === "ar" ? item.body_ar : item.body_en,
                        image_path: item.image_path || null,
                        published_at: item.published_at,
                    })));
                    return;
                }

                const res = await fetch(`/api/news.php?limit=4&lang=${lang}`, {
                    signal: controller.signal,
                    headers: { Accept: "application/json" },
                });

                const data = await res.json() as NewsApiResponse;

                if (!res.ok || !data?.ok) {
                    setError("Failed to load news");
                    setItems([]);
                    return;
                }

                const mapped: NewsItem[] = (data.items ?? []).map((n) => ({
                    id: String(n.id),
                    title: String(n.title ?? ""),
                    body: nullableString(n.body),
                    image_path: nullableString(n.image_path),
                    published_at: String(n.published_at ?? ""),
                }));

                setItems(mapped);
            } catch (error: unknown) {
                if (error instanceof DOMException && error.name === "AbortError") return;
                setError("Failed to load news");
                setItems([]);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        })();

        return () => controller.abort();
    }, [lang]);

    useEffect(() => setOpen(""), [items, lang]);

    useGSAP(() => {
        if (loading || !items.length) return;
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            gsap.from("[data-news-card]", { y: 40, autoAlpha: 0, duration: 1, stagger: 0.08, scrollTrigger: { trigger: ref.current, start: "top 75%", once: true } });
        });
        return () => mm.revert();
    }, { scope: ref, dependencies: [loading, items.length] });

    if (!loading && (!items.length || error)) return null;

    const [lead, ...rest] = items;

    const image = (n: NewsItem, cls: string) => (
        <img
            src={n.image_path || FallbackImage}
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
            className={`${cls} ${n.image_path ? "object-cover" : "object-contain p-10"}`}
            onError={(e) => { e.currentTarget.src = FallbackImage; e.currentTarget.className = `${cls} object-contain p-10`; }}
        />
    );

    const Body = ({ n, clamp }: { n: NewsItem; clamp: string }) => {
        if (!n.body) return null;
        const expanded = open === n.id;
        return (
            <>
                <p className={`mt-3 text-[15px] leading-relaxed text-c-muted ${expanded ? "" : clamp}`}>{n.body}</p>
                {n.body.length > 120 && (
                    <button type="button" onClick={() => setOpen(expanded ? "" : n.id)} aria-expanded={expanded}
                        className="mt-3 min-h-11 text-sm font-bold text-c-ink underline decoration-c-orange decoration-2 underline-offset-4">
                        {expanded ? t("home2.showLess") : t("home2.readMore")}
                    </button>
                )}
            </>
        );
    };

    const Meta = ({ n, isNew }: { n: NewsItem; isNew?: boolean }) => (
        <div className="flex items-center gap-3 text-sm text-c-muted">
            <time dateTime={n.published_at}>{formatDate(n.published_at, lang)}</time>
            {isNew && <span className="rounded-full bg-c-orange px-2.5 py-0.5 text-xs font-bold text-[#1E1424]">{t("homePage.newsSection.tagNew")}</span>}
        </div>
    );

    return (
        <section ref={ref} className="py-20 md:py-28">
            <div className="mx-auto max-w-7xl px-5 md:px-8">
                <div className="mb-8 flex items-end justify-between gap-4 md:mb-12">
                    <Reveal className="font-display text-2xl font-bold tracking-tight text-c-ink md:text-4xl">{t("homePage.newsSection.title")}</Reveal>
                    {items.length > 1 && <span className="text-sm text-c-muted lg:hidden" aria-hidden="true">{t("home2.swipe")}</span>}
                </div>

                {loading && (
                    <div className="grid gap-6 lg:grid-cols-[1.35fr,1fr]">
                        <div className="aspect-[4/3] animate-pulse rounded-[20px] bg-c-surface" />
                        <div className="hidden space-y-4 lg:block">{[0, 1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-c-surface" />)}</div>
                    </div>
                )}

                {!loading && lead && (
                    <>
                        {/* Phones and tablets: cards you swipe sideways, the next one peeking in. */}
                        <ul className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
                            {items.map((n, i) => (
                                <li key={`m-${n.id}`} data-news-card className="w-[82%] max-w-sm shrink-0 snap-start sm:w-[46%]">
                                    <article>
                                        <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-c-surface">{image(n, "absolute inset-0 h-full w-full")}</div>
                                        <div className="mt-4"><Meta n={n} isNew={i === 0} /></div>
                                        <h3 className="mt-2 text-lg font-bold leading-snug text-c-ink">{n.title}</h3>
                                        <Body n={n} clamp="line-clamp-3" />
                                    </article>
                                </li>
                            ))}
                        </ul>

                        {/* Desktop: one lead story, the rest as a quiet list. */}
                        <div className="hidden gap-12 lg:grid lg:grid-cols-[1.35fr,1fr]">
                            <article data-news-card className="group">
                                <div className="relative aspect-[16/10] overflow-hidden rounded-[24px] bg-c-surface">
                                    {image(lead, "absolute inset-0 h-full w-full transition-transform duration-700 ease-expo group-hover:scale-[1.03]")}
                                </div>
                                <div className="mt-6"><Meta n={lead} isNew /></div>
                                <h3 className="mt-3 max-w-2xl font-display text-2xl font-bold md:text-3xl leading-tight tracking-tight text-c-ink">{lead.title}</h3>
                                <Body n={lead} clamp="line-clamp-3 max-w-2xl" />
                            </article>
                            <ul className="border-t border-c-line">
                                {rest.map((n) => (
                                    <li key={`d-${n.id}`} data-news-card className="border-b border-c-line py-6">
                                        <article className="grid grid-cols-[120px,1fr] gap-5">
                                            <div className="relative aspect-square overflow-hidden rounded-xl bg-c-surface">{image(n, "absolute inset-0 h-full w-full")}</div>
                                            <div className="min-w-0">
                                                <Meta n={n} />
                                                <h3 className="mt-1.5 text-lg font-bold leading-snug text-c-ink">{n.title}</h3>
                                                <Body n={n} clamp="line-clamp-2" />
                                            </div>
                                        </article>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </>
                )}
            </div>
        </section>
    );
}
