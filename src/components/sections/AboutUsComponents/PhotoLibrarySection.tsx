import { useTranslation } from "react-i18next";
import { useCmsItems } from "../../../cms/useCmsItems";
import SectionHead from "../../brand/SectionHead";

/* Photo library: uneven grid (first photo large) instead of equal boxes. */
export default function PhotoLibrarySection() {
    const { t, i18n } = useTranslation();
    const lang = i18n.language?.startsWith("ar") ? "ar" : "en";
    const gallery = useCmsItems("gallery");
    if (!gallery.length) return null;

    return (
        <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
            <SectionHead title={t("aboutPage.gallery.title")} lead={t("aboutPage.gallery.subtitle")} />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
                {gallery.map((item, i) => {
                    const caption = lang === "ar" ? item.title_ar : item.title_en;
                    return (
                        <figure key={item.id} className={i === 0 ? "col-span-2 row-span-2" : ""}>
                            <div className={`overflow-hidden rounded-[16px] bg-c-surface ${i === 0 ? "aspect-square" : "aspect-[4/3]"}`}>
                                <img src={item.image_path} alt={caption} className="h-full w-full object-cover" loading="lazy" decoding="async" />
                            </div>
                            {caption && <figcaption className="mt-2 text-sm text-c-muted">{caption}</figcaption>}
                        </figure>
                    );
                })}
            </div>
        </section>
    );
}
