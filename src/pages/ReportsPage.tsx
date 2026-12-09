import { useState, type MouseEvent } from "react";
import PageHero from "../components/brand/PageHero";
import { useTranslation } from "react-i18next";
import {
    FaCalendarDays,
    FaDownload,
    FaEye,
    FaFileLines,
    FaFilePdf,
} from "react-icons/fa6";

import { useCmsItemsState } from "../cms/useCmsItems";
import PageShell from "../components/layout/PageShell";
import SearchFilterBar from "../components/ui/SearchFilterBar";

const filterIds = (value: string) => value.split(",").map((id) => id.trim()).filter(Boolean);
const reportFileUrl = (value: string) => value.trim();
const reportFileName = (title: string) => {
    const safeTitle = title.trim().replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, "-").toLowerCase();
    return `${safeTitle || "report"}.pdf`;
};
const googleDriveFileId = (url: string) => {
    const match = url.match(/drive\.google\.com\/file\/d\/([^/]+)/) || url.match(/[?&]id=([^&]+)/);
    return match?.[1] || "";
};
const reportDownloadUrl = (url: string) => {
    const driveId = googleDriveFileId(url);
    return driveId ? `https://drive.google.com/uc?export=download&id=${driveId}` : url;
};

export default function ReportsPage() {
    const { i18n } = useTranslation();
    const lang = i18n.language.startsWith("ar") ? "ar" : "en";
    const isAr = lang === "ar";
    const [search, setSearch] = useState("");
    const [activeFilter, setActiveFilter] = useState("all");
    const reportsState = useCmsItemsState("reports");
    const filtersState = useCmsItemsState("filters");
    const cmsReports = reportsState.items;
    const cmsFilters = filtersState.items.filter((filter) => filter.program === "reports");
    const isLoading = reportsState.loading || filtersState.loading;
    const loadError = reportsState.error || filtersState.error;
    const isStale = reportsState.stale || filtersState.stale;
    const reports = cmsReports.map((report) => ({
        id: report.id,
        title: { en: report.title_en, ar: report.title_ar },
        description: { en: report.body_en, ar: report.body_ar },
        cover: report.image_path,
        type: { en: report.subtitle_en || "Report", ar: report.subtitle_ar || "تقرير" },
        year: report.published_at.slice(0, 4),
        viewUrl: report.media_path || report.external_url,
        downloadUrl: report.media_path || report.external_url,
        filterIds: filterIds(report.filter_id),
    }));
    const filters = cmsFilters.map((filter) => ({
        id: filter.id,
        label: lang === "ar" ? filter.title_ar : filter.title_en,
    }));
    const selectedFilter = activeFilter === "all" || filters.some((filter) => filter.id === activeFilter)
        ? activeFilter
        : "all";
    const normalizedSearch = search.trim().toLocaleLowerCase();
    const visibleReports = reports.filter((report) => {
        const text = `${report.title[lang]} ${report.description[lang]} ${report.type[lang]}`.toLocaleLowerCase();
        return (selectedFilter === "all" || report.filterIds.includes(selectedFilter)) && (!normalizedSearch || text.includes(normalizedSearch));
    });

    const downloadReport = async (event: MouseEvent<HTMLElement>, url: string, filename: string) => {
        event.preventDefault();
        if (!url) return;

        try {
            const downloadUrl = reportDownloadUrl(url);
            if (/^https?:\/\//i.test(downloadUrl) && new URL(downloadUrl).origin !== window.location.origin) {
                const link = document.createElement("a");
                link.href = downloadUrl;
                link.download = filename;
                document.body.append(link);
                link.click();
                link.remove();
                return;
            }

            const response = await fetch(url);
            if (!response.ok) throw new Error("Report download failed");
            const blob = await response.blob();
            const objectUrl = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = objectUrl;
            link.download = filename;
            document.body.append(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(objectUrl);
        } catch {
            window.location.assign(reportDownloadUrl(url));
        }
    };

    return (
        <PageShell>
            <section
                dir={isAr ? "rtl" : "ltr"}
                className="min-h-screen px-5 pb-16 text-c-ink md:px-8"
            >
                <div className="mx-auto w-full max-w-7xl">
                    <PageHero contained seed={15} title={isAr ? "التقارير" : "Reports"}
                        lead={isAr ? "استكشف تقاريرنا، اطلع عليها مباشرة، أو نزّل نسخة للاحتفاظ بها." : "Explore our publications, view them online, or download a copy to keep."} />

                    <SearchFilterBar
                        search={search}
                        onSearch={setSearch}
                        searchPlaceholder={isAr ? "ابحث في التقارير" : "Search reports"}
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
                            {isAr ? "نعرض آخر نسخة محفوظة لأن الاتصال بالمحتوى تعثر مؤقتاً." : "Showing the last saved reports while the CMS connection recovers."}
                        </p>
                    )}

                    {isLoading && reports.length === 0 && (
                        <p className="mt-8 text-center text-core-textDark/60 dark:text-white/60">
                            {isAr ? "جاري تحميل التقارير..." : "Loading reports..."}
                        </p>
                    )}

                    <div className="mt-6 space-y-5">
                        {visibleReports.map((report, index) => {
                            const viewUrl = reportFileUrl(report.viewUrl);
                            const downloadUrl = reportFileUrl(report.downloadUrl);
                            const downloadName = reportFileName(report.title.en || report.title[lang]);
                            return (
                                <article
                                    key={report.id}
                                    className="dark group relative isolate overflow-hidden rounded-[1.75rem] border border-black/10 bg-gradient-to-br from-[#291034] via-[#552451] to-[#8b3d27] shadow-[0_18px_55px_rgba(31,10,45,0.1)] transition-shadow duration-300 hover:shadow-[0_24px_65px_rgba(31,10,45,0.18)] dark:border-white/10 sm:grid sm:grid-cols-[13rem_1fr] lg:grid-cols-[14rem_1fr]"
                                    style={{ transform: "translateZ(0)" }}
                                >
                                    <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_12%_15%,white_0,transparent_30%),radial-gradient(circle_at_88%_85%,#ff7b27_0,transparent_32%)]" />
                                    <div className="relative block min-h-72 overflow-hidden sm:min-h-0">
                                        {report.cover ? (
                                            <img
                                                src={report.cover}
                                                alt={`${report.title[lang]} cover`}
                                                className="absolute inset-0 h-full w-full object-cover object-top"
                                                loading={index === 0 ? "eager" : "lazy"}
                                                decoding="async"
                                            />
                                        ) : (
                                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/95 text-core-brand">
                                                <FaFilePdf className="text-6xl" />
                                                <span className="mt-4 text-4xl font-black tracking-tight">{report.year}</span>
                                                <span className="mt-2 px-6 text-center text-sm font-bold uppercase tracking-[0.18em] text-core-textDark/60">
                                                    {isAr ? "ØªÙ‚Ø±ÙŠØ±" : "Report"}
                                                </span>
                                            </div>
                                        )}
                                        <span className="absolute start-3 top-3 inline-flex items-center gap-2 rounded-full border border-c-line bg-c-surface px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-white ">
                                            <FaFilePdf />
                                            {isAr ? "تقرير كور" : "Core report"}
                                        </span>
                                    </div>

                                    <div className="relative flex flex-col justify-center p-5 text-c-ink sm:p-6 lg:px-8 lg:py-6">
                                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-core-accent">
                                            {isAr ? `الإصدار ${index + 1}` : `Publication ${String(index + 1).padStart(2, "0")}`}
                                        </p>
                                        <h2 className="mt-2 text-2xl font-semibold tracking-tight md:text-[1.65rem]">
                                            {report.title[lang]}
                                        </h2>
                                        <p className="mt-2 max-w-4xl text-sm leading-6 text-c-muted">
                                            {report.description[lang]}
                                        </p>

                                        <div className="mt-4 grid w-full max-w-4xl grid-cols-3 border-y border-c-line py-3">
                                            <div className="flex items-center gap-2.5 pe-3">
                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-c-line bg-c-card text-core-accent">
                                                    <FaFileLines />
                                                </span>
                                                <div>
                                                    <p className="text-[0.58rem] font-semibold uppercase tracking-[0.12em] text-c-muted">
                                                        {isAr ? "نوع التقرير" : "Report type"}
                                                    </p>
                                                    <p className="mt-0.5 text-xs font-medium text-c-ink">
                                                        {report.type[lang]}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2.5 border-x border-c-line px-3">
                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-c-line bg-c-card text-core-accent">
                                                    <FaFilePdf />
                                                </span>
                                                <div>
                                                    <p className="text-[0.58rem] font-semibold uppercase tracking-[0.12em] text-c-muted">
                                                        {isAr ? "الصيغة" : "Format"}
                                                    </p>
                                                    <p className="mt-0.5 text-xs font-medium text-c-ink">PDF</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2.5 ps-3">
                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-c-line bg-c-card text-core-accent">
                                                    <FaCalendarDays />
                                                </span>
                                                <div>
                                                    <p className="text-[0.58rem] font-semibold uppercase tracking-[0.12em] text-c-muted">
                                                        {isAr ? "السنة" : "Year"}
                                                    </p>
                                                    <p className="mt-0.5 text-xs font-medium text-c-ink">{report.year}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-4 flex w-full max-w-3xl flex-wrap gap-3">
                                            <a
                                                href={viewUrl || undefined}
                                                target="_blank"
                                                rel="noreferrer"
                                                aria-disabled={viewUrl ? undefined : true}
                                                onClick={(event) => {
                                                    if (!viewUrl) event.preventDefault();
                                                }}
                                                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-core-brand px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:brightness-110 aria-disabled:cursor-not-allowed aria-disabled:opacity-55 aria-disabled:hover:translate-y-0 aria-disabled:hover:brightness-100"
                                            >
                                                <FaEye />
                                                {isAr ? "عرض التقرير" : "View report"}
                                            </a>
                                            <a
                                                href={downloadUrl || undefined}
                                                download={downloadName}
                                                aria-disabled={downloadUrl ? undefined : true}
                                                onClick={(event) => downloadReport(event, downloadUrl, downloadName)}
                                                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border border-black/15 bg-white/70 px-5 py-3 text-sm font-semibold text-core-textDark transition hover:-translate-y-0.5 hover:border-core-accent aria-disabled:cursor-not-allowed aria-disabled:opacity-55 aria-disabled:hover:translate-y-0 aria-disabled:hover:border-black/15 dark:border-white/20 dark:bg-white/10 dark:text-white dark:aria-disabled:hover:border-white/20"
                                            >
                                                <FaDownload />
                                                {isAr ? "تنزيل" : "Download"}
                                            </a>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                    {visibleReports.length === 0 && reports.length > 0 && (
                        <p className="mt-8 text-center text-core-textDark/60 dark:text-white/60">
                            {isAr ? "لا توجد نتائج." : "No matching reports."}
                        </p>
                    )}
                    {!isLoading && reports.length === 0 && loadError && (
                        <p className="mt-8 text-center text-core-textDark/60 dark:text-white/60">
                            {isAr ? "تعذر تحميل التقارير الآن. يرجى المحاولة لاحقاً." : "Reports could not be loaded right now. Please try again shortly."}
                        </p>
                    )}
                </div>
            </section>
        </PageShell>
    );
}
