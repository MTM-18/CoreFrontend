import { useTranslation } from "react-i18next";
import { FaArrowUpRightFromSquare } from "react-icons/fa6";
import { useRef } from "react";

import coreLogo from "../assets/logo/fullWhiteLogo.svg";
import { LinkIcon } from "../cms/linkIcons";
import { useCmsItemsState } from "../cms/useCmsItems";
import type { CmsItem } from "../cms/types";
import Tile, { tileAt } from "../components/brand/Tile";
import { gsap, useGSAP, MOTION_OK } from "../lib/motion";

function safeHref(value: string) {
    const link = value.trim();
    if (/^(https?:\/\/|mailto:|tel:)/i.test(link)) return link;
    if (link.startsWith("/") && !link.startsWith("//")) return link;
    return "#";
}

function opensNewTab(item: CmsItem) {
    return /^https?:\/\//i.test(item.external_url);
}

/* Link-in-bio page: always on the brand purple, in both themes, like the footer.
   Big tap targets, one column, the tile cluster as the signature. */
export default function LinksPage() {
    const { i18n } = useTranslation();
    const isAr = i18n.language.startsWith("ar");
    const { items, loading, error, stale, reload } = useCmsItemsState("links");
    const ref = useRef<HTMLElement>(null);

    useGSAP(() => {
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            gsap.from("[data-lk-tile]", { scale: 0.3, rotation: (i) => (i % 2 ? 90 : -90), autoAlpha: 0, duration: 1, stagger: 0.06 });
            gsap.from("[data-lk-head] > *", { y: 18, autoAlpha: 0, duration: 0.8, stagger: 0.08, delay: 0.15 });
        });
        return () => mm.revert();
    }, { scope: ref });

    // Rows arrive from the CMS after mount, so they animate on their own.
    useGSAP(() => {
        if (!items.length) return;
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            gsap.from("[data-lk-row]", { y: 24, autoAlpha: 0, duration: 0.7, stagger: 0.06, delay: 0.3 });
        });
        return () => mm.revert();
    }, { scope: ref, dependencies: [items.length] });

    const lang = (
        <div className="flex gap-1 rounded-full border border-white/15 p-1" aria-label={isAr ? "اختيار اللغة" : "Language selector"}>
            {(["en", "ar"] as const).map((l) => {
                const on = (l === "ar") === isAr;
                return (
                    <button key={l} type="button" onClick={() => i18n.changeLanguage(l)} aria-pressed={on}
                        className={`h-9 min-w-[44px] rounded-full px-3 text-sm font-bold transition-colors ${on ? "bg-white text-[#2A0F3D]" : "text-white/70 hover:text-white"}`}>
                        {l === "en" ? "EN" : "ع"}
                    </button>
                );
            })}
        </div>
    );

    return (
        <main ref={ref} dir={isAr ? "rtl" : "ltr"} className="dark core-glow relative min-h-[100svh] overflow-hidden bg-[#2A0F3D] text-white dark:bg-[#0D0613]">
            <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[560px] flex-col px-5 pb-8 pt-6">
                <div className="flex items-center justify-between">
                    <a href="/home" aria-label={isAr ? "العودة إلى موقع كور إسطنبول" : "Go to the Core Istanbul website"}>
                        <img src={coreLogo} alt="Core Istanbul" className="h-9 w-auto" />
                    </a>
                    {lang}
                </div>

                <div aria-hidden="true" className="mt-12 grid w-[132px] grid-cols-3 gap-1.5">
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                        <div key={i} data-lk-tile className={i === 2 || i === 3 ? "invisible" : ""}>
                            <Tile {...tileAt(i * 3 + 5)} className="block aspect-square w-full" />
                        </div>
                    ))}
                </div>

                <header data-lk-head className="mt-6">
                    <h1 className="font-display text-[28px] font-bold leading-[1.1] tracking-tight md:text-[34px]">
                        {isAr ? "كل ما يهمك، في مكان واحد" : "Everything that matters, in one place."}
                    </h1>
                    <p className="mt-3 text-[15px] leading-relaxed text-white/75 md:text-base">
                        {isAr ? "اكتشف منصاتنا ومجتمعنا وآخر ما نقدمه." : "Explore our platforms, community, and latest opportunities."}
                    </p>
                </header>

                <div className="mt-8 flex flex-col gap-3" aria-live="polite">
                    {loading && items.length === 0 && [0, 1, 2].map((k) => (
                        <div key={k} className="h-[72px] animate-pulse rounded-2xl bg-white/10" />
                    ))}

                    {!loading && items.length === 0 && !error && (
                        <div className="rounded-2xl border border-white/15 p-6 text-center">
                            <LinkIcon iconKey="link" />
                            <strong className="mt-2 block text-lg">{isAr ? "قريباً" : "Links coming soon"}</strong>
                            <span className="text-white/70">{isAr ? "نعمل على إضافة روابطنا هنا." : "We’re preparing our official links."}</span>
                        </div>
                    )}

                    {items.map((item) => {
                        const href = safeHref(item.external_url);
                        const ext = opensNewTab(item);
                        return (
                            <a key={item.id} data-lk-row href={href} target={ext ? "_blank" : undefined} rel={ext ? "noreferrer noopener" : undefined}
                                className="group flex min-h-[72px] items-center gap-4 rounded-2xl bg-white p-3 pe-5 text-[#1E1424] transition-transform duration-300 ease-expo hover:-translate-y-0.5 active:scale-[0.98]">
                                <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#6F2B90] text-xl text-white">
                                    {item.image_path ? <img src={item.image_path} alt="" className="h-full w-full bg-white object-contain p-1.5" /> : <LinkIcon iconKey={item.icon_key} />}
                                </span>
                                <span className="min-w-0 flex-1 break-words text-base font-bold">
                                    {(isAr ? item.title_ar : item.title_en) || item.title_en || item.title_ar}
                                </span>
                                <FaArrowUpRightFromSquare aria-hidden="true" className="shrink-0 text-sm text-[#F36F21] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100" />
                            </a>
                        );
                    })}

                    {error && (
                        <button type="button" onClick={reload} className="min-h-[48px] rounded-2xl border border-white/20 px-4 text-sm font-semibold text-white/85">
                            {stale
                                ? (isAr ? "نعرض آخر نسخة محفوظة. اضغط للمحاولة مجدداً." : "Showing the last saved version. Tap to retry.")
                                : (isAr ? "تعذر تحميل الروابط. حاول مجدداً." : "Links could not load. Try again.")}
                        </button>
                    )}
                </div>

                <footer className="mt-auto flex items-center gap-4 pt-12 text-sm font-semibold text-white/60">
                    <span className="h-px flex-1 bg-white/15" />
                    <p>{isAr ? "بيت الشغف" : "Home of Passion"}</p>
                    <span className="h-px flex-1 bg-white/15" />
                </footer>
            </div>
        </main>
    );
}
