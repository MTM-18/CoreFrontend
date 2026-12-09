import readXlsxFile from "read-excel-file/browser";
import { certificateProgramLabel, normalizeCertificateLookup } from "../../cms/certificates";

export type BulkCertificateRow = {
    fullName: string;
    birthdate: string;
    program: string;
    filePath: string;
};

export const cleanSpreadsheetValue = (value: unknown) => String(value ?? "").trim();
export const findColumnValue = (row: Record<string, unknown>, names: string[]) => {
    const entries = Object.entries(row);
    const found = entries.find(([key]) => {
        const normalized = key.toLocaleLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/gi, "");
        return names.some((name) => normalized.includes(name));
    });
    return cleanSpreadsheetValue(found?.[1]);
};
export const normalizeSpreadsheetDate = (value: unknown) => {
    if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
    if (typeof value === "number") {
        const excelEpoch = Date.UTC(1899, 11, 30);
        const date = new Date(excelEpoch + value * 24 * 60 * 60 * 1000);
        if (!Number.isNaN(date.getTime())) return date.toISOString().slice(0, 10);
    }
    const raw = cleanSpreadsheetValue(value);
    const match = raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
    if (match) {
        const first = Number(match[1]);
        const second = Number(match[2]);
        const year = Number(match[3].length === 2 ? `19${match[3]}` : match[3]);
        const month = first > 12 ? second : first;
        const day = first > 12 ? first : second;
        return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }
    return raw;
};
export const resolveCertificateProgram = (value: string, fallback: string, programs: string[]) => {
    if (!value) return fallback;
    const normalized = normalizeCertificateLookup(value);
    return programs.find((program) => (
        normalizeCertificateLookup(program) === normalized
        || normalizeCertificateLookup(certificateProgramLabel(program)) === normalized
    )) || value;
};
export const parseCsvLine = (line: string) => {
    const cells: string[] = [];
    let value = "";
    let quoted = false;
    for (let index = 0; index < line.length; index += 1) {
        const char = line[index];
        const next = line[index + 1];
        if (char === '"' && quoted && next === '"') {
            value += '"';
            index += 1;
        } else if (char === '"') {
            quoted = !quoted;
        } else if (char === "," && !quoted) {
            cells.push(value);
            value = "";
        } else {
            value += char;
        }
    }
    cells.push(value);
    return cells;
};
export const spreadsheetRowsToObjects = (rows: unknown[][]) => {
    const [headerRow, ...bodyRows] = rows;
    const headers = (headerRow || []).map((header, index) => cleanSpreadsheetValue(header) || `Column ${index + 1}`);
    return bodyRows.map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index] ?? ""])));
};
export const readSpreadsheetRows = async (file: File) => {
    if (/\.csv$/i.test(file.name)) {
        const lines = (await file.text()).split(/\r?\n/).filter((line) => line.trim());
        return spreadsheetRowsToObjects(lines.map(parseCsvLine));
    }
    return spreadsheetRowsToObjects(await readXlsxFile(file) as unknown as unknown[][]);
};
export const parseCertificateRows = (rows: Record<string, unknown>[], fallbackProgram: string, programs: string[]): BulkCertificateRow[] => {
    return rows.map((row) => {
        const fullName = findColumnValue(row, ["fullname", "name", "studentname", "الاسمالكامل", "الاسم"]);
        const birthdateKey = Object.keys(row).find((key) => {
            const normalized = key.toLocaleLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/gi, "");
            return ["dateofbirth", "birthdate", "dob", "تاريخالميلاد"].some((name) => normalized.includes(name));
        });
        const program = resolveCertificateProgram(findColumnValue(row, ["program", "certificatetype", "certificate", "course", "برنامج"]), fallbackProgram, programs);
        const filePath = findColumnValue(row, ["certificatepath", "filepath", "fileurl", "url", "link", "pdf"]);
        return {
            fullName,
            birthdate: normalizeSpreadsheetDate(birthdateKey ? row[birthdateKey] : ""),
            program,
            filePath,
        };
    }).filter((row) => row.fullName);
};
