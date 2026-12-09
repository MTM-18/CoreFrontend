import { useEffect, useMemo, useRef, useState } from "react";
import PageHero from "../../brand/PageHero";
import { gsap, useGSAP, MOTION_OK } from "../../../lib/motion";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import type { ComponentType, ReactNode } from "react";
import { useCmsItems } from "../../../cms/useCmsItems";
import {
    FaBrain,
    FaBriefcase,
    FaBullhorn,
    FaCalculator,
    FaCamera,
    FaCode,
    FaCouch,
    FaFeatherAlt,
    FaHandshake,
    FaHeartbeat,
    FaIndustry,
    FaLaptopCode,
    FaPenNib,
    FaRocket,
    FaStar,
    FaShoppingCart,
    FaTasks,
    FaTruck,
    FaUsers,
    FaVideo,
} from "react-icons/fa";

const program1Logos = Object.values(
    import.meta.glob("/src/assets/logo/studentLogos/program1/*.{png,jpg,jpeg,webp,svg}", {
        eager: true,
        import: "default",
    })
) as string[];

const program2Logos = Object.values(
    import.meta.glob("/src/assets/logo/studentLogos/program2/*.{png,jpg,jpeg,webp,svg}", {
        eager: true,
        import: "default",
    })
) as string[];

const program3Logos = Object.values(
    import.meta.glob("/src/assets/logo/studentLogos/program3/*.{png,jpg,jpeg,webp,svg}", {
        eager: true,
        import: "default",
    })
) as string[];

type TabKey = "vocational" | "advanced" | "internship" | "entrepreneurship";
type Stat = { value: string; label: string };
type Quote = { name: string; text: string };
type Stage = { title: string; desc: string };

function SectionCard({ title, children }: { title?: string; children: ReactNode }) {
    return (
        <section className="rounded-[20px] border border-c-line bg-c-card p-5 md:rounded-[24px] md:p-8">
            {title ? <h3 className="mb-5 font-display text-lg font-bold tracking-tight text-c-ink md:text-xl">{title}</h3> : null}
            {children}
        </section>
    );
}

function SimpleGrid({
                        items,
                        icons,
                    }: {
    items: string[];
    icons: Array<ComponentType<{ className?: string }>>;
}) {
    return (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((label, index) => {
                const Icon = icons[index] ?? icons[icons.length - 1];
                return (
                    <div
                        key={`${label}-${index}`}
                        className="flex items-center gap-3 rounded-2xl  p-4 "
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-c-purple/10 text-c-purple">
                            <Icon className="text-base" />
                        </div>
                        <span className="text-sm font-medium leading-6 text-c-ink">{label}</span>
                    </div>
                );
            })}
        </div>
    );
}

function StatsGrid({ stats }: { stats: Stat[] }) {
    return (
        <dl className="grid grid-cols-2 gap-x-6 xl:grid-cols-3">
            {stats.map((stat, index) => (
                <div key={`${stat.label}-${index}`} className="flex flex-col-reverse border-t border-c-line py-4">
                    <dt className="mt-1 text-sm leading-snug text-c-muted">{stat.label}</dt>
                    <dd className="font-display text-2xl font-bold tracking-tight text-c-purple">{stat.value}</dd>
                </div>
            ))}
        </dl>
    );
}

function LogoGrid({ logos }: { logos: string[] }) {
    return (
        <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-3 sm:overflow-visible lg:grid-cols-4 xl:grid-cols-5">
            {logos.map((src, index) => (
                <div
                    key={`${src}-${index}`}
                    className="flex h-32 w-32 shrink-0 snap-start items-center justify-center rounded-2xl border border-c-line bg-white p-4 sm:h-auto sm:w-auto sm:aspect-square"
                >
                    <img
                        src={src}
                        alt={`logo-${index + 1}`}
                        loading="lazy"
                        decoding="async"
                        className="max-h-full max-w-full object-contain"
                    />
                </div>
            ))}
        </div>
    );
}

function SectorsGrid({
                         items,
                         icons,
                     }: {
    items: string[];
    icons: Array<ComponentType<{ className?: string }>>;
}) {
    return (
        <div className="flex gap-4 overflow-x-auto px-1 pb-1 snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-2 md:gap-y-6 md:gap-x-8 md:overflow-visible md:justify-items-center xl:grid-cols-3">
            {items.map((label, index) => {
                const Icon = icons[index] ?? icons[icons.length - 1];

                return (
                    <div
                        key={`${label}-${index}`}
                        className="flex w-[calc(50%_-_0.5rem)] min-w-[calc(50%_-_0.5rem)] shrink-0 snap-start flex-col items-center justify-center md:w-auto md:min-w-0"
                    >
                        <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-3xl bg-c-purple/10 text-c-purple">
                            <Icon className="h-8 w-8" />
                        </div>

                        <span className="text-center text-sm font-semibold leading-5 text-c-ink">
                            {label}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}

function StagesTimeline({ stages }: { stages: Stage[] }) {
    return (
        <ol>
            {stages.map((stage, index) => (
                <li key={`${stage.title}-${index}`} className="relative flex gap-5 pb-7 last:pb-0">
                    {index < stages.length - 1 && <span aria-hidden="true" className="absolute bottom-0 top-11 w-px bg-c-line ltr:left-5 rtl:right-5" />}
                    <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-c-orange text-sm font-bold tabular-nums text-[#1E1424]">{index + 1}</span>
                    <div className="pt-1.5">
                        <h4 className="text-base font-bold text-c-ink">{stage.title}</h4>
                        <p className="mt-1.5 text-[15px] leading-relaxed text-c-muted">{stage.desc}</p>
                    </div>
                </li>
            ))}
        </ol>
    );
}

function QuotesGrid({ quotes }: { quotes: Quote[] }) {
    return (
        <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-2 md:overflow-visible">
            {quotes.map((quote, index) => (
                <div
                    key={`${quote.name}-${index}`}
                    className="w-[88%] min-w-[88%] shrink-0 snap-start rounded-2xl border border-c-line bg-c-card p-5 md:w-auto md:min-w-0 md:shrink"
                >
                    <p className="text-sm leading-7 text-c-ink">
                        "{quote.text}"
                    </p>
                    <div className="mt-3 text-sm font-semibold text-c-ink">
                        {quote.name}
                    </div>
                </div>
            ))}
        </div>
    );
}

export default function ProgramsPage() {
    const { t, i18n } = useTranslation();
    const isAr = i18n.language.startsWith("ar");
    const baseKey = "coreProPage";
    const [active, setActive] = useState<TabKey>("vocational");
    const cmsTestimonials = useCmsItems("program_testimonials");
    const rootRef = useRef<HTMLElement>(null);

    // New tab content rises in, block by block.
    useGSAP(() => {
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            gsap.from("[data-prog-panel] > *", { y: 24, autoAlpha: 0, duration: 0.7, stagger: 0.06 });
        });
        return () => mm.revert();
    }, { scope: rootRef, dependencies: [active], revertOnUpdate: true });

    const tabRefs = useRef<Record<TabKey, HTMLButtonElement | null>>({
        vocational: null,
        advanced: null,
        internship: null,
        entrepreneurship: null,
    });

    useEffect(() => {
        const el = tabRefs.current[active];
        el?.parentElement?.scrollTo({ left: el.offsetLeft - 20, behavior: "smooth" });
    }, [active]);

    const getArray = <T,>(key: string): T[] => {
        const value = t(key, { returnObjects: true });
        return Array.isArray(value) ? (value as T[]) : [];
    };

    const tabs = useMemo(
        () => [
            { key: "vocational" as const, label: t(`${baseKey}.tabs.vocational`) },
            { key: "advanced" as const, label: t(`${baseKey}.tabs.advanced`) },
            { key: "internship" as const, label: t(`${baseKey}.tabs.internship`) },
            { key: "entrepreneurship" as const, label: t(`${baseKey}.tabs.entrepreneurship`) },
        ],
        [t]
    );

    const allLogos = useMemo(() => [...program1Logos, ...program2Logos, ...program3Logos], []);

    return (
        <div dir={isAr ? "rtl" : "ltr"}>
            <PageHero title={t(`${baseKey}.title`)} lead={t(`${baseKey}.subtitle`)} seed={4} />
            <section ref={rootRef} className="mx-auto w-full max-w-7xl px-5 pb-8 md:px-8">

            <div className="sticky top-16 z-20 -mx-5 mb-8 border-b border-c-line bg-c-bg/85 px-5 backdrop-blur-md md:static md:bg-transparent md:backdrop-blur-none md:mx-0 md:px-0">
                <div role="tablist" aria-label={t(`${baseKey}.title`)} className="flex gap-6 overflow-x-auto [scrollbar-width:none] md:gap-10 [&::-webkit-scrollbar]:hidden">
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            ref={(el) => { tabRefs.current[tab.key] = el; }}
                            type="button"
                            role="tab"
                            aria-selected={active === tab.key}
                            onClick={() => setActive(tab.key)}
                            className={`relative shrink-0 whitespace-nowrap py-4 text-[15px] font-semibold transition-colors md:text-base ${active === tab.key ? "text-c-ink" : "text-c-muted hover:text-c-ink"}`}
                        >
                            {tab.label}
                            <span aria-hidden="true" className={`absolute inset-x-0 -bottom-px h-[3px] rounded-full bg-c-orange transition-transform duration-500 ease-expo ${active === tab.key ? "scale-x-100" : "scale-x-0"}`} />
                        </button>
                    ))}
                </div>
            </div>

            <div data-prog-panel role="tabpanel" className="space-y-4 md:space-y-6">
                {active === "vocational" && (
                    <Vocational
                        t={t}
                        getArray={getArray}
                        baseKey={baseKey}
                        cmsTestimonials={cmsTestimonials
                            .filter((item) => item.program === "technical-vocational")
                            .map((item) => ({
                                name: isAr ? item.title_ar : item.title_en,
                                text: isAr ? item.body_ar : item.body_en,
                            }))}
                    />
                )}

                {active === "entrepreneurship" && (
                    <Entrepreneurship t={t} getArray={getArray} baseKey={baseKey} logos={allLogos} />
                )}

                {active === "advanced" && (
                    <AdvancedVocational t={t} getArray={getArray} baseKey={baseKey} />
                )}

                {active === "internship" && (
                    <InternshipProgram isAr={isAr} />
                )}
            </div>
            </section>
        </div>
    );
}

function Vocational({
                        t,
                        getArray,
                        baseKey,
                        cmsTestimonials,
}: {
    t: TFunction;
    getArray: <T,>(key: string) => T[];
    baseKey: string;
    cmsTestimonials: Quote[];
}) {
    const sectors = getArray<string>(`${baseKey}.vocational.sectors`);
    const stats = getArray<Stat>(`${baseKey}.vocational.stats`);

    return (
        <div className="space-y-4">
            <SectionCard>
                <h2 className="text-xl font-medium text-c-ink md:text-[22px]">
                    {t(`${baseKey}.vocational.title`)}
                </h2>
                <p className="mt-3 text-sm leading-7 text-c-ink">
                    <span className="font-semibold text-c-ink">{t(`${baseKey}.vocational.aboutTitle`)}: </span>
                    {t(`${baseKey}.vocational.about`)}
                </p>
            </SectionCard>

            <SectionCard title={t(`${baseKey}.vocational.sectorsTitle`)}>
                <SectorsGrid
                    items={sectors}
                    icons={[FaBullhorn, FaShoppingCart, FaPenNib, FaCamera, FaCode, FaCalculator, FaVideo, FaTasks, FaCouch, FaFeatherAlt]}
                />
            </SectionCard>

            <SectionCard title={t(`${baseKey}.vocational.achievementsTitle`)}>
                <StatsGrid stats={stats} />
            </SectionCard>

            {cmsTestimonials.length > 0 && (
                <SectionCard title={t(`${baseKey}.vocational.testimonialsTitle`)}>
                    <QuotesGrid quotes={cmsTestimonials} />
                </SectionCard>
            )}
        </div>
    );
}

function AdvancedVocational({
                                t,
                                getArray,
                                baseKey,
}: {
    t: TFunction;
    getArray: <T,>(key: string) => T[];
    baseKey: string;
}) {
    const sectors = getArray<string>(`${baseKey}.vocational.sectors`);

    return (
        <div className="space-y-4">
            <SectionCard>
                <h2 className="text-xl font-semibold text-c-ink">
                    {t(`${baseKey}.advanced.title`)}
                </h2>
                <p className="mt-3 text-sm leading-7 text-c-ink">
                    <span className="font-semibold text-c-ink">{t(`${baseKey}.advanced.aboutTitle`)}: </span>
                    {t(`${baseKey}.advanced.about`)}
                </p>
            </SectionCard>

            <SectionCard title={t(`${baseKey}.vocational.sectorsTitle`)}>
                <SectorsGrid
                    items={sectors}
                    icons={[FaBullhorn, FaShoppingCart, FaPenNib, FaCamera, FaCode, FaCalculator, FaVideo, FaTasks, FaCouch, FaFeatherAlt]}
                />
            </SectionCard>
        </div>
    );
}

function Entrepreneurship({
                              t,
                              getArray,
                              baseKey,
                              logos,
}: {
    t: TFunction;
    getArray: <T,>(key: string) => T[];
    baseKey: string;
    logos: string[];
}) {
    const includes = getArray<string>(`${baseKey}.entrepreneurship.includes`);
    const stats = getArray<Stat>(`${baseKey}.entrepreneurship.stats`);
    const sectors = getArray<string>(`${baseKey}.entrepreneurship.sectors`);
    const stages = getArray<Stage>(`${baseKey}.entrepreneurship.stages`);

    return (
        <div className="space-y-4">
            <SectionCard>
                <h2 className="text-xl font-semibold text-c-ink">
                    {t(`${baseKey}.entrepreneurship.title`)}
                </h2>
                <p className="mt-3 text-sm leading-7 text-c-ink">
                    <span className="font-semibold text-c-ink">{t(`${baseKey}.entrepreneurship.aboutTitle`)}: </span>
                    {t(`${baseKey}.entrepreneurship.about`)}
                </p>
            </SectionCard>

            <SectionCard title={t(`${baseKey}.entrepreneurship.includesTitle`)}>
                <SimpleGrid items={includes} icons={[FaRocket, FaHandshake, FaRocket, FaHandshake]} />
            </SectionCard>

            <SectionCard title={t(`${baseKey}.entrepreneurship.achievementsTitle`)}>
                <StatsGrid stats={stats} />
            </SectionCard>

            <SectionCard title={t(`${baseKey}.entrepreneurship.sectorsTitle`)}>
                <SectorsGrid items={sectors} icons={[FaTruck, FaIndustry, FaShoppingCart, FaBrain, FaLaptopCode, FaHeartbeat]} />
            </SectionCard>

            <SectionCard title={t(`${baseKey}.entrepreneurship.cohortsTitle`)}>
                <LogoGrid logos={logos} />
            </SectionCard>

            <SectionCard title={t(`${baseKey}.entrepreneurship.stagesTitle`)}>
                <StagesTimeline stages={stages} />
            </SectionCard>
        </div>
    );
}

const INTERNSHIP_CONTENT = {
    en: {
        title: "Training and Workplace Immersion Program",
        intro: "Core Istanbul's practical training program gives youth, students, and graduates the opportunity to gain real professional experience in a structured work environment. Participants contribute to training programs, project management, marketing, design, monitoring and evaluation, and communication with beneficiaries and partners.",
        goal: "The program develops practical skills and improves readiness for the labor market through an applied experience that combines learning, responsibility, and teamwork.",
        offersTitle: "What does the program offer?",
        offers: [
            "Real work experience inside an entrepreneurial and educational organization.",
            "Practical training across multiple fields based on organizational needs.",
            "Development of communication, organization, time management, and teamwork skills.",
            "Opportunities to contribute to programs and projects serving youth and the community.",
            "Supervision and ongoing support from the Core Istanbul team.",
            "A training certificate after successfully completing the program.",
        ],
        fieldsTitle: "Training fields",
        fields: [
            "Program and project management",
            "Marketing and content creation",
            "Graphic design",
            "Photography and video editing",
            "Monitoring and evaluation",
            "Partnerships and relations",
            "Administrative support and coordination",
        ],
    },
    ar: {
        title: "برنامج المعايشة والتدريب",
        intro: "يقدّم برنامج التدريب العملي في Core Istanbul فرصة للشباب والطلاب والخريجين لاكتساب خبرة مهنية حقيقية داخل بيئة عمل احترافية، من خلال المشاركة في تنفيذ البرامج التدريبية، إدارة المشاريع، التسويق، التصميم، المتابعة والتقييم، والتواصل مع المستفيدين والشركاء.",
        goal: "يهدف البرنامج إلى تطوير مهارات المتدربين العملية، وتعزيز جاهزيتهم لسوق العمل، من خلال تجربة تطبيقية تجمع بين التعلم، المسؤولية، والعمل ضمن فريق.",
        offersTitle: "ماذا يقدّم البرنامج؟",
        offers: [
            "تجربة عمل حقيقية داخل مؤسسة ريادية وتعليمية.",
            "تدريب عملي في مجالات متعددة حسب الاحتياج.",
            "تطوير مهارات التواصل، التنظيم، إدارة الوقت، والعمل الجماعي.",
            "فرصة للمشاركة في برامج ومشاريع تخدم الشباب والمجتمع.",
            "إشراف ومتابعة من فريق Core Istanbul.",
            "شهادة تدريب عند إتمام فترة التدريب بنجاح.",
        ],
        fieldsTitle: "مجالات التدريب",
        fields: [
            "إدارة البرامج والمشاريع",
            "التسويق وصناعة المحتوى",
            "التصميم الجرافيكي",
            "التصوير والمونتاج",
            "المتابعة والتقييم",
            "العلاقات والشراكات",
            "الدعم الإداري والتنسيق",
        ],
    },
};

function InternshipProgram({ isAr }: { isAr: boolean }) {
    const content = isAr ? INTERNSHIP_CONTENT.ar : INTERNSHIP_CONTENT.en;
    const fieldIcons = [FaBriefcase, FaBullhorn, FaPenNib, FaVideo, FaTasks, FaHandshake, FaUsers];

    return (
        <div className="space-y-4">
            <SectionCard>
                <div>
                    <h2 className="text-xl font-semibold text-c-ink md:text-2xl">
                        {content.title}
                    </h2>
                    <p className="mt-4 text-sm leading-8 text-c-ink">
                        {content.intro}
                    </p>
                    <p className="mt-3 text-sm leading-8 text-c-ink">
                        {content.goal}
                    </p>
                </div>
            </SectionCard>

            <SectionCard title={content.offersTitle}>
                <div className="grid gap-3 md:grid-cols-2">
                    {content.offers.map((item) => (
                        <div
                            key={item}
                            className="flex items-start gap-3 rounded-2xl border border-black/8 bg-white/60 p-4 dark:border-white/10 dark:bg-white/5"
                        >
                            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-core-accent/15 text-core-accent">
                                <FaStar className="text-xs" />
                            </div>
                            <p className="text-sm leading-7 text-c-ink">{item}</p>
                        </div>
                    ))}
                </div>
            </SectionCard>

            <SectionCard title={content.fieldsTitle}>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {content.fields.map((field, index) => {
                        const Icon = fieldIcons[index] ?? FaBriefcase;
                        return (
                            <div
                                key={field}
                                className="flex items-center gap-3 rounded-2xl bg-core-brand/5 p-4 dark:bg-white/5"
                            >
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-core-brand text-white dark:bg-core-textAccent dark:text-black">
                                    <Icon />
                                </div>
                                <span className="text-sm font-semibold leading-6 text-c-ink">
                                    {field}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </SectionCard>
        </div>
    );
}
