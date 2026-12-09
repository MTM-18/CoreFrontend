import { useState } from "react";
import { FaCloudArrowUp, FaFileExcel } from "react-icons/fa6";
import { saveItem, uploadMedia } from "../../cms/api";
import { certificateProgramLabel, certificateProgramOptions, normalizeCertificateLookup } from "../../cms/certificates";
import { emptyCmsItem, type CmsItem } from "../../cms/types";
import SelectMenu from "../../components/ui/SelectMenu";
import { readSpreadsheetRows, parseCertificateRows } from "./certificateSheet";

export function BulkCertificateImport({
    token,
    programs,
    onImported,
}: {
    token: string;
    programs: string[];
    onImported: (items: CmsItem[]) => void;
}) {
    const [program, setProgram] = useState("");
    const [newCertificateName, setNewCertificateName] = useState("");
    const [sheetFile, setSheetFile] = useState<File | null>(null);
    const [pdfFiles, setPdfFiles] = useState<File[]>([]);
    const [status, setStatus] = useState("");
    const [importing, setImporting] = useState(false);

    const importRows = async () => {
        const certificateName = newCertificateName.trim() || program;
        if (!sheetFile || !certificateName) {
            setStatus("Enter a certificate name and upload an Excel or CSV file first.");
            return;
        }
        try {
            setImporting(true);
            setStatus("Reading spreadsheet...");
            const rows = parseCertificateRows(await readSpreadsheetRows(sheetFile), certificateName, programs);
            if (rows.length === 0) throw new Error("No student names were found in the spreadsheet.");

            const uploadedByName = new Map<string, string>();
            for (const file of pdfFiles) {
                setStatus(`Uploading ${file.name}...`);
                const key = normalizeCertificateLookup(file.name.replace(/\.[^.]+$/, ""));
                uploadedByName.set(key, await uploadMedia(file, "certificate", token));
            }

            const savedItems: CmsItem[] = [];
            for (const [index, row] of rows.entries()) {
                const matchedFile = uploadedByName.get(normalizeCertificateLookup(row.fullName));
                const filePath = matchedFile || row.filePath;
                const saved = await saveItem({
                    ...emptyCmsItem("certificates"),
                    title_en: row.fullName,
                    title_ar: row.fullName,
                    birthdate: row.birthdate,
                    program: row.program,
                    certificate_type: certificateProgramLabel(row.program),
                    media_path: filePath && !/^https?:\/\//i.test(filePath) ? filePath : "",
                    external_url: /^https?:\/\//i.test(filePath) ? filePath : "",
                    published: Boolean(row.birthdate && filePath),
                    sort_order: index,
                }, token);
                savedItems.push(saved);
            }
            onImported(savedItems);
            const ready = savedItems.filter((item) => item.published).length;
            setStatus(`Imported ${savedItems.length} students. ${ready} are ready for verification.`);
        } catch (error) {
            setStatus(error instanceof Error ? error.message : "Bulk import failed.");
        } finally {
            setImporting(false);
        }
    };

    return (
        <section className="admin-bulk-import">
            <div>
                <span className="admin-filter-kicker">Bulk certificates</span>
                <h3>Upload student names, birthdates, and PDFs</h3>
                <p>Use Excel or CSV columns like Full Name, Birthdate, Program, and Certificate Path. PDFs are matched by student name.</p>
            </div>
            <div className="admin-bulk-grid">
                <label>
                    <span>Existing certificate type (optional)</span>
                    <SelectMenu
                        dark
                        value={program}
                        onChange={setProgram}
                        placeholder="No existing type selected"
                        options={[
                            { value: "", label: "No existing type selected" },
                            ...certificateProgramOptions(programs),
                        ]}
                    />
                </label>
                <label>
                    <span>New certificate name</span>
                    <input
                        value={newCertificateName}
                        onChange={(event) => setNewCertificateName(event.target.value)}
                        placeholder="Interior Design"
                    />
                </label>
                <label className="admin-file-picker">
                    <span>Excel / CSV file</span>
                    <strong><FaFileExcel /> {sheetFile?.name || "Choose spreadsheet"}</strong>
                    <input type="file" accept=".xlsx,.xls,.csv" onChange={(event) => setSheetFile(event.target.files?.[0] || null)} />
                </label>
                <label className="admin-file-picker">
                    <span>Certificate PDFs</span>
                    <strong><FaCloudArrowUp /> {pdfFiles.length ? `${pdfFiles.length} PDFs selected` : "Choose PDFs"}</strong>
                    <input type="file" accept="application/pdf" multiple onChange={(event) => setPdfFiles(Array.from(event.target.files || []))} />
                </label>
                <button type="button" className="admin-primary" disabled={importing} onClick={importRows}>
                    <FaCloudArrowUp /> {importing ? "Importing..." : "Import bulk"}
                </button>
            </div>
            {status && <div className="admin-bulk-status">{status}</div>}
        </section>
    );
}
