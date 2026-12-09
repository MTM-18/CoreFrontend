import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LogoLoop from "../brand/LogoLoop";
import { DONORS } from "../brand/donors";

/* Quiet trust strip on the homepage: a small label, then the partner logos looping. */
export default function DonorsStrip() {
    const { t } = useTranslation();
    const logos = DONORS.map((d) => ({ id: d.id, src: d.image, name: t(`aboutPage.donors.list.${d.id}.name`) }));

    return (
        <section className="py-12 md:py-16">
            <div className="mx-auto mb-6 flex max-w-7xl items-baseline justify-between gap-4 px-5 md:px-8">
                <h2 className="text-sm font-bold text-c-muted">{t("home2.donorsTitle")}</h2>
                <Link to="/about" className="text-sm font-semibold text-c-ink underline decoration-c-orange decoration-2 underline-offset-4">
                    {t("home2.donorsAll")}
                </Link>
            </div>
            <LogoLoop logos={logos} seconds={28} />
        </section>
    );
}
