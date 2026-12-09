import { useTranslation } from "react-i18next";
import SectionHead from "../../brand/SectionHead";
import LogoLoop from "../../brand/LogoLoop";
import { DONORS } from "../../brand/donors";

export default function DonorsSection() {
    const { t } = useTranslation();
    const logos = DONORS.map((d) => ({ id: d.id, src: d.image, name: t(`aboutPage.donors.list.${d.id}.name`) }));

    return (
        <section className="overflow-x-hidden border-t border-c-line py-16 md:py-24">
            <div className="mx-auto max-w-7xl px-5 md:px-8">
                <SectionHead className="!mb-8" title={t("aboutPage.donors.title")} lead={t("aboutPage.donors.subtitle")} />
            </div>
            <LogoLoop logos={logos} showNames />
        </section>
    );
}
