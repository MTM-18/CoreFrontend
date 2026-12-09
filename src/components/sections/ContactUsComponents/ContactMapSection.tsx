import { useTranslation } from "react-i18next";
import SectionHead from "../../brand/SectionHead";

const LAT_LNG = "41.0117259,28.6544683";
const CORE_ISTANBUL_MAP_EMBED = `https://www.google.com/maps?q=${LAT_LNG}&z=17&output=embed`;
const CORE_ISTANBUL_MAP_LINK = `https://www.google.com/maps/search/?api=1&query=${LAT_LNG}`;

export default function ContactMapSection() {
    const { t } = useTranslation();

    return (
        <section className="mx-auto max-w-7xl px-5 pb-16 md:px-8 md:pb-24">
            <SectionHead
                title={t("contactPage.map.title")}
                lead={t("contactPage.map.subtitle")}
                action={
                    <a href={CORE_ISTANBUL_MAP_LINK} target="_blank" rel="noopener noreferrer"
                        className="inline-flex h-12 shrink-0 items-center self-start rounded-full bg-c-orange px-6 text-[15px] font-bold text-[#1E1424] transition-colors hover:bg-[#ff8640] md:self-auto">
                        {t("home2.openMaps")}
                    </a>
                }
            />
            <div className="overflow-hidden rounded-[20px] border border-c-line bg-c-surface md:rounded-[28px]">
                <div className="relative aspect-[4/5] w-full sm:aspect-[16/9]">
                    <iframe className="absolute inset-0 h-full w-full" src={CORE_ISTANBUL_MAP_EMBED} style={{ border: 0 }} loading="lazy"
                        allowFullScreen referrerPolicy="no-referrer-when-downgrade" title={t("contactPage.map.title")} />
                </div>
            </div>
        </section>
    );
}
