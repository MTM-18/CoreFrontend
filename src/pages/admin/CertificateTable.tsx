import { Fragment, useMemo, useState } from "react";
import { FaEye, FaPen, FaTrash } from "react-icons/fa6";
import { certificateProgramLabel } from "../../cms/certificates";
import { type CmsItem } from "../../cms/types";

export function CertificateTable({
    items,
    loading,
    onEdit,
    onDelete,
}: {
    items: CmsItem[];
    loading: boolean;
    onEdit: (item: CmsItem) => void;
    onDelete: (item: CmsItem) => void;
}) {
    const programs = useMemo(() => {
        const unique = new Set(items.map((item) => item.program || "No program"));
        return [...unique].sort((a, b) => a.localeCompare(b));
    }, [items]);
    const [activeProgram, setActiveProgram] = useState("all");
    const [previewId, setPreviewId] = useState("");
    const visiblePrograms = activeProgram === "all" ? programs : programs.filter((program) => program === activeProgram);
    const countFor = (program: string) => items.filter((item) => (item.program || "No program") === program).length;
    const labelFor = (program: string) => certificateProgramLabel(
        items.find((item) => (item.program || "No program") === program && item.certificate_type)?.certificate_type || program,
    );

    return (
        <div className="admin-certificate-groups">
            <div className="admin-certificate-tabs" aria-label="Filter certificate type">
                <button type="button" className={activeProgram === "all" ? "active" : ""} onClick={() => setActiveProgram("all")}>
                    All <span>{items.length}</span>
                </button>
                {programs.map((program) => (
                    <button type="button" className={activeProgram === program ? "active" : ""} key={program} onClick={() => setActiveProgram(program)}>
                        {labelFor(program)} <span>{countFor(program)}</span>
                    </button>
                ))}
            </div>

            {visiblePrograms.map((program) => {
                const programItems = items.filter((item) => (item.program || "No program") === program);
                const published = programItems.filter((item) => item.published).length;
                const missingBirthdates = programItems.length - published;
                const groupLabel = labelFor(program);
                return (
                    <section className="admin-certificate-section" key={program}>
                        <div className="admin-certificate-heading">
                            <div>
                                <h3>{groupLabel}</h3>
                                <p>{programItems.length} certificates · {published} published · {missingBirthdates} need birthdate</p>
                            </div>
                        </div>
                        <div className="admin-table-wrap">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Birthdate</th>
                                        <th>File</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {programItems.map((item) => {
                                        const fileUrl = item.file_url || item.media_path || item.external_url;
                                        return (
                                            <Fragment key={item.id}>
                                                <tr>
                                                    <td>
                                                        <strong>{item.title_en || item.title_ar || "Untitled certificate"}</strong>
                                                    </td>
                                                    <td>{item.birthdate || <span className="admin-muted">No birthdate</span>}</td>
                                                    <td>
                                                        {fileUrl
                                                            ? <a href={fileUrl} target="_blank" rel="noreferrer">PDF</a>
                                                            : <span className="admin-muted">No file</span>}
                                                    </td>
                                                    <td>
                                                        <span className={`admin-table-status ${item.published ? "published" : "draft"}`}>
                                                            {item.published ? "Published" : "Needs birthdate"}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <div className="admin-table-actions">
                                                            {fileUrl && (
                                                                <button type="button" onClick={() => setPreviewId((current) => current === item.id ? "" : item.id)}><FaEye /> Preview</button>
                                                            )}
                                                            <button type="button" onClick={() => onEdit({ ...item, shorts: item.shorts || [] })}><FaPen /> Edit</button>
                                                            <button
                                                                type="button"
                                                                className="danger"
                                                                disabled={loading}
                                                                onClick={() => onDelete(item)}
                                                            >
                                                                <FaTrash /> Delete
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                                {fileUrl && previewId === item.id && (
                                                    <tr className="admin-preview-row">
                                                        <td colSpan={5}>
                                                            <iframe title={`Certificate preview for ${item.title_en}`} src={`${fileUrl}#toolbar=0&navpanes=0`} />
                                                        </td>
                                                    </tr>
                                                )}
                                            </Fragment>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </section>
                );
            })}
        </div>
    );
}
