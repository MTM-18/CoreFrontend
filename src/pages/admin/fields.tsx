import { useState, type ReactNode } from "react";
import { FaCloudArrowUp } from "react-icons/fa6";
import { uploadMedia } from "../../cms/api";

export function Field({ label, arabic, wide, children }: { label: string; arabic?: boolean; wide?: boolean; children: ReactNode }) {
    return <label className={`admin-field ${wide ? "admin-field-wide" : ""}`} dir={arabic ? "rtl" : "ltr"}><span>{label}</span>{children}</label>;
}

export function MediaField({
    label,
    value,
    kind,
    accept,
    token,
    onChange,
}: {
    label: string;
    value: string;
    kind: "image" | "document" | "certificate" | "video";
    accept: string;
    token: string;
    onChange: (value: string) => void;
}) {
    const [uploading, setUploading] = useState(false);
    return (
        <Field label={label} wide>
            <div className="admin-upload-row">
                <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={kind === "image" ? "Upload an image" : "Upload a file"} />
                <label className="admin-upload-button">
                    <FaCloudArrowUp /> {uploading ? "Uploading..." : "Choose file"}
                    <input
                        type="file"
                        accept={accept}
                        disabled={uploading}
                        onChange={async (event) => {
                            const file = event.target.files?.[0];
                            if (!file) return;
                            try {
                                setUploading(true);
                                onChange(await uploadMedia(file, kind, token));
                            } finally {
                                setUploading(false);
                                event.target.value = "";
                            }
                        }}
                    />
                </label>
            </div>
            {value && kind === "image" && <img className="admin-upload-preview" src={value} alt="Upload preview" />}
        </Field>
    );
}

export function ReportPdfField({
    mediaPath,
    token,
    onMediaChange,
}: {
    mediaPath: string;
    token: string;
    onMediaChange: (value: string) => void;
}) {
    const [uploading, setUploading] = useState(false);
    const [uploadStatus, setUploadStatus] = useState("");

    return (
        <Field label="PDF report file" wide>
            <div className="admin-upload-row">
                <input
                    value={mediaPath ? "PDF uploaded" : ""}
                    readOnly
                    placeholder="Choose a PDF report"
                />
                <label className="admin-upload-button">
                    <FaCloudArrowUp /> {uploading ? "Uploading..." : "Choose PDF"}
                    <input
                        type="file"
                        accept="application/pdf,.pdf"
                        disabled={uploading}
                        onChange={async (event) => {
                            const file = event.target.files?.[0];
                            if (!file) return;
                            try {
                                setUploading(true);
                                setUploadStatus("Uploading PDF...");
                                onMediaChange(await uploadMedia(file, "document", token));
                                setUploadStatus("PDF uploaded. Save the report to publish it.");
                            } catch (error) {
                                setUploadStatus(error instanceof Error ? error.message : "Unable to upload the PDF.");
                            } finally {
                                setUploading(false);
                                event.target.value = "";
                            }
                        }}
                    />
                </label>
            </div>
            {uploadStatus && <small className="admin-field-help">{uploadStatus}</small>}
        </Field>
    );
}
