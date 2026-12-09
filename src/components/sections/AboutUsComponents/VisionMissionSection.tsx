import { useTranslation } from "react-i18next";
import PageHero from "../../brand/PageHero";
import Tile from "../../brand/Tile";

export default function AboutHeroVisionMission() {
    const { t } = useTranslation();
    const items = [
        { key: "vision", tile: { kind: "eye", bg: "purple", fg: "orange", fg2: "peach" } as const },
        { key: "mission", tile: { kind: "tri", bg: "orange", fg: "purple", fg2: "purple" } as const },
    ];

    return (
        <>
            <PageHero title={t("aboutPage.hero.title")} lead={t("aboutPage.hero.body")} seed={2} />
            <section className="mx-auto max-w-7xl px-5 pb-16 md:px-8 md:pb-24">
                <div className="grid border-t border-c-line md:grid-cols-2">
                    {items.map((it, i) => (
                        <article key={it.key} className={`py-8 md:py-12 ${i === 0 ? "md:pe-12" : "border-t border-c-line md:border-s md:border-t-0 md:ps-12"}`}>
                            <div className="flex items-center gap-4">
                                <Tile {...it.tile} className="h-10 w-10 md:h-12 md:w-12" />
                                <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-c-muted">
                                    <span dir="ltr" className="me-2 tabular-nums">0{i + 1}</span>{t(`aboutPage.${it.key}.title`)}
                                </h2>
                            </div>
                            <p className="mt-5 font-display text-xl font-semibold leading-snug tracking-tight text-c-ink md:text-2xl">
                                {t(`aboutPage.${it.key}.body`)}
                            </p>
                        </article>
                    ))}
                </div>
            </section>
        </>
    );
}
