import { useEffect, useState, type FormEvent } from "react";
import PageHero from "../components/brand/PageHero";
import { useTranslation } from "react-i18next";
import { FaCertificate, FaCircleCheck, FaDownload } from "react-icons/fa6";

import { listCertificatePrograms, verifyCertificate, type CertificateVerificationResult } from "../cms/api";
import { certificateProgramLabel, type CertificateProgramOption } from "../cms/certificates";
import PageShell from "../components/layout/PageShell";
import SelectMenu from "../components/ui/SelectMenu";

export default function CertificatesPage() {
    const { i18n } = useTranslation();
    const isAr = i18n.language.startsWith("ar");
    const [programs, setPrograms] = useState<CertificateProgramOption[]>([]);
    const [program, setProgram] = useState("");
    const [fullName, setFullName] = useState("");
    const [birthdate, setBirthdate] = useState("");
    const [loading, setLoading] = useState(false);
    const [programsLoading, setProgramsLoading] = useState(true);
    const [error, setError] = useState("");
    const [certificate, setCertificate] = useState<CertificateVerificationResult | null>(null);
    const [previewReady, setPreviewReady] = useState(false);

    useEffect(() => {
        let active = true;
        listCertificatePrograms()
            .then((items) => {
                if (!active) return;
                setPrograms(items);
                setProgram((current) => current || items[0]?.value || "");
            })
            .catch(() => {
                if (active) setPrograms([]);
            })
            .finally(() => {
                if (active) setProgramsLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        try {
            setLoading(true);
            setError("");
            setCertificate(null);
            setPreviewReady(false);
            setCertificate(await verifyCertificate({ program, fullName, birthdate }));
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : "Unable to verify this certificate.");
        } finally {
            setLoading(false);
        }
    };

    const clearVerifiedCertificate = () => {
        setCertificate(null);
        setPreviewReady(false);
        setError("");
    };

    return (
        <PageShell>
            <section
                dir={isAr ? "rtl" : "ltr"}
                className="min-h-screen px-5 pb-16 text-c-ink md:px-8"
            >
                <div className="mx-auto grid w-full max-w-5xl gap-8">
                    <PageHero contained seed={19} title={isAr ? "التحقق من الشهادات" : "Certificate verification"}
                        lead={isAr ? "اختر اسم الشهادة، ثم أدخل الاسم الكامل وتاريخ الميلاد للوصول إلى الشهادة الرسمية." : "Choose the certificate name, then enter your full name and birthdate to access the official certificate."} />

                    <div className="relative z-30 w-full rounded-[1.4rem] border border-c-line bg-c-card p-5 sm:p-7">
                        <form className="grid gap-4 lg:grid-cols-[1.15fr_1fr_.8fr_auto] lg:items-end" onSubmit={submit}>
                            <label className="grid gap-2 text-sm font-semibold text-c-ink">
                                <span>{isAr ? "اسم الشهادة" : "Certificate name"}</span>
                                <SelectMenu
                                    value={program}
                                    onChange={(value) => {
                                        clearVerifiedCertificate();
                                        setProgram(value);
                                    }}
                                    placeholder={programsLoading ? (isAr ? "جاري تحميل الشهادات..." : "Loading certificates...") : (isAr ? "اختر الشهادة" : "Choose a certificate")}
                                    options={programs}
                                    dark
                                />
                            </label>

                            <label className="grid gap-2 text-sm font-semibold text-c-ink">
                                <span>{isAr ? "الاسم الكامل" : "Full name"}</span>
                                <input
                                    value={fullName}
                                    onChange={(event) => {
                                        clearVerifiedCertificate();
                                        setFullName(event.target.value);
                                    }}
                                    placeholder={isAr ? "الاسم الأول واسم العائلة" : "First and last name"}
                                    className="min-h-12 rounded-full border border-c-line bg-c-card px-5 py-3 text-sm text-c-ink outline-none transition placeholder:text-c-muted hover:border-core-accent/50 focus:border-core-accent focus:ring-4 focus:ring-core-accent/15"
                                    required
                                />
                            </label>

                            <label className="grid gap-2 text-sm font-semibold text-c-ink">
                                <span>{isAr ? "تاريخ الميلاد" : "Birthdate"}</span>
                                <input
                                    type="date"
                                    value={birthdate}
                                    onChange={(event) => {
                                        clearVerifiedCertificate();
                                        setBirthdate(event.target.value);
                                    }}
                                    className="min-h-12 rounded-full border border-c-line bg-c-card px-5 py-3 text-sm text-c-ink outline-none transition hover:border-core-accent/50 focus:border-core-accent focus:ring-4 focus:ring-core-accent/15"
                                    required
                                />
                            </label>

                            <button
                                type="submit"
                                disabled={loading || programsLoading || programs.length === 0}
                                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-c-orange px-6 py-3 text-sm font-bold text-[#1E1424] transition hover:shadow-[0_18px_44px_rgba(243,123,39,0.25)] disabled:cursor-wait disabled:opacity-60"
                            >
                                <FaCertificate />
                                {loading ? (isAr ? "جاري التحقق..." : "Verifying...") : (isAr ? "تحقق" : "Verify")}
                            </button>
                        </form>

                        {!programsLoading && programs.length === 0 && (
                            <div className="mt-4 rounded-2xl border border-core-accent/20 bg-core-accent/10 p-4 text-sm text-c-ink">
                                {isAr ? "ستظهر الشهادات بعد إضافتها في لوحة التحكم." : "Certificates will appear after they are added in the CMS."}
                            </div>
                        )}

                        {error && (
                            <div className="mt-4 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm font-medium text-red-700 dark:text-red-200">
                                {isAr ? "لم يتم العثور على شهادة بهذه البيانات." : error}
                            </div>
                        )}
                    </div>

                    {certificate && (
                        <div className="relative z-10 w-full overflow-hidden rounded-[1.4rem] border border-c-line bg-c-card text-c-ink ">
                            <div className="flex flex-col gap-4 border-b border-c-line p-5 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-start gap-3">
                                    <FaCircleCheck className="mt-1 shrink-0 text-xl text-emerald-600 dark:text-emerald-400" />
                                    <div>
                                        <h2 className="text-lg font-semibold">
                                            {isAr ? "تم التحقق من الشهادة" : "Certificate verified"}
                                        </h2>
                                        <dl className="mt-3 grid gap-2 text-sm text-c-muted sm:grid-cols-3">
                                            <div>
                                                <dt className="text-c-muted">{isAr ? "الاسم" : "Name"}</dt>
                                                <dd className="font-semibold text-c-ink">{certificate.full_name}</dd>
                                            </div>
                                            <div>
                                                <dt className="text-c-muted">{isAr ? "الشهادة" : "Certificate"}</dt>
                                                <dd className="font-semibold text-c-ink">{certificateProgramLabel(certificate.certificate_type || certificate.program)}</dd>
                                            </div>
                                            <div>
                                                <dt className="text-c-muted">{isAr ? "تاريخ الإصدار" : "Issue date"}</dt>
                                                <dd className="font-semibold text-c-ink">{certificate.issued_at}</dd>
                                            </div>
                                        </dl>
                                    </div>
                                </div>
                                {certificate.file_url && (
                                    <a
                                        href={certificate.file_url}
                                        download
                                        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-core-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-core-brand"
                                    >
                                        <FaDownload className="text-xs" />
                                        {isAr ? "تحميل الشهادة" : "Download"}
                                    </a>
                                )}
                            </div>
                            {certificate.file_url && (
                                <div className={`relative bg-c-surface transition-[height,padding] duration-300 ${previewReady ? "min-h-[44rem] p-3" : "h-0 overflow-hidden p-0"}`}>
                                    <iframe
                                        title={isAr ? "عرض الشهادة" : "Certificate preview"}
                                        src={`${certificate.file_url}#toolbar=0&navpanes=0`}
                                        className={`h-[44rem] w-full rounded-xl border border-c-line bg-white transition-opacity duration-300 ${previewReady ? "opacity-100" : "opacity-0"}`}
                                        loading="lazy"
                                        onLoad={() => setPreviewReady(true)}
                                    />
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </section>
        </PageShell>
    );
}
