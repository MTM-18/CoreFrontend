import { useTranslation } from "react-i18next";
import PageHero from "../../brand/PageHero";

const WHY_KEYS = ["creativeEnvironment", "networking", "easyAccess", "events"] as const;

export default function WorkspaceWhyChoose() {
    const { t } = useTranslation();

    return (
        <>
            <PageHero title={t("workspacePage.whyChoose.title")} lead={t("workspacePage.whyChoose.subtitle")} seed={8} />
            <section className="mx-auto max-w-7xl px-5 pb-12 md:px-8 md:pb-20">
                <ol className="grid border-t border-c-line sm:grid-cols-2 lg:grid-cols-4">
                    {WHY_KEYS.map((key, i) => (
                        <li key={key} className="flex gap-4 border-b border-c-line py-6 sm:pe-6 lg:border-b-0 lg:py-8">
                            <span dir="ltr" className="text-sm font-bold tabular-nums text-c-orange">0{i + 1}</span>
                            <span className="text-lg font-bold leading-snug text-c-ink">{t(`workspacePage.whyChoose.items.${key}`)}</span>
                        </li>
                    ))}
                </ol>
            </section>
        </>
    );
}
