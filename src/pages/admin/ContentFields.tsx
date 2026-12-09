import { FaPlus, FaTrash } from "react-icons/fa6";
import { LINK_ICON_OPTIONS } from "../../cms/linkIconOptions";
import { type CmsItem } from "../../cms/types";
import SelectMenu from "../../components/ui/SelectMenu";
import { filterIds, joinFilterIds } from "./shared";
import { Field, MediaField, ReportPdfField } from "./fields";

export function ContentFields({
    item,
    token,
    filters,
    update,
}: {
    item: CmsItem;
    token: string;
    filters: CmsItem[];
    update: <K extends keyof CmsItem>(key: K, value: CmsItem[K]) => void;
}) {
    const bilingualTitle = (english: string, arabic: string) => (
        <>
            <Field label={english}><input value={item.title_en} onChange={(event) => update("title_en", event.target.value)} required /></Field>
            <Field label={arabic} arabic><input value={item.title_ar} onChange={(event) => update("title_ar", event.target.value)} required /></Field>
        </>
    );
    const bilingualBody = (english: string, arabic: string) => (
        <>
            <Field label={english}><textarea rows={5} value={item.body_en} onChange={(event) => update("body_en", event.target.value)} required /></Field>
            <Field label={arabic} arabic><textarea rows={5} value={item.body_ar} onChange={(event) => update("body_ar", event.target.value)} required /></Field>
        </>
    );
    const bilingualSubtitle = (english: string, arabic: string) => (
        <>
            <Field label={english}><input value={item.subtitle_en} onChange={(event) => update("subtitle_en", event.target.value)} required /></Field>
            <Field label={arabic} arabic><input value={item.subtitle_ar} onChange={(event) => update("subtitle_ar", event.target.value)} required /></Field>
        </>
    );
    const selectedFilterIds = filterIds(item.filter_id);
    const filterSelect = (
        <Field label="Filter categories" wide>
            {filters.length > 0 ? (
                <div className="admin-filter-options">
                    {filters.map((filter) => {
                        const checked = selectedFilterIds.includes(filter.id);
                        return (
                            <label className="admin-filter-option" key={filter.id}>
                                <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => {
                                        const nextIds = checked
                                            ? selectedFilterIds.filter((id) => id !== filter.id)
                                            : [...selectedFilterIds, filter.id];
                                        update("filter_id", joinFilterIds(nextIds));
                                    }}
                                />
                                <span>{filter.title_en} / {filter.title_ar}</span>
                            </label>
                        );
                    })}
                </div>
            ) : (
                <small className="admin-field-help">Create a category in the Filters section first.</small>
            )}
        </Field>
    );

    if (item.collection === "news") return (
        <>
            {bilingualTitle("News title (English)", "عنوان الخبر بالعربية")}
            {bilingualBody("Description (English)", "الوصف بالعربية")}
            <MediaField label="News picture" value={item.image_path} kind="image" accept="image/jpeg,image/png,image/webp" token={token} onChange={(value) => update("image_path", value)} />
        </>
    );

    if (item.collection === "home_testimonials") return (
        <>
            {bilingualTitle("Person name (English)", "اسم الشخص بالعربية")}
            {bilingualSubtitle("Position (English)", "المنصب بالعربية")}
            {bilingualBody("Testimonial (English)", "الشهادة بالعربية")}
            <MediaField label="Person photo" value={item.image_path} kind="image" accept="image/jpeg,image/png,image/webp" token={token} onChange={(value) => update("image_path", value)} />
        </>
    );

    if (item.collection === "program_testimonials") return (
        <>
            {bilingualTitle("Person name (English)", "اسم الشخص بالعربية")}
            {bilingualBody("Testimonial (English)", "الشهادة بالعربية")}
            <Field label="Program" wide>
                <SelectMenu
                    dark
                    value={item.program}
                    onChange={(value) => update("program", value)}
                    placeholder="Choose a program"
                    options={[
                        { value: "technical-vocational", label: "Technical vocational qualification" },
                        { value: "advanced-vocational", label: "Advanced vocational training" },
                        { value: "entrepreneurship", label: "Entrepreneurship" },
                        { value: "internship", label: "Internship" },
                    ]}
                />
            </Field>
        </>
    );

    if (item.collection === "team") return (
        <>
            {bilingualTitle("Name (English)", "الاسم بالعربية")}
            {bilingualSubtitle("Position (English)", "المنصب بالعربية")}
            <MediaField label="Team member photo" value={item.image_path} kind="image" accept="image/jpeg,image/png,image/webp" token={token} onChange={(value) => update("image_path", value)} />
        </>
    );

    if (item.collection === "podcasts") return (
        <>
            {bilingualTitle("Episode name (English)", "اسم الحلقة بالعربية")}
            {bilingualSubtitle("Guest name (English)", "اسم الضيف بالعربية")}
            <Field label="YouTube episode link" wide><input type="url" value={item.external_url} onChange={(event) => update("external_url", event.target.value)} required /></Field>
            <div className="admin-field-wide admin-repeat-section">
                <div className="admin-repeat-heading">
                    <div><strong>Episode shorts</strong><span>Add the YouTube Shorts connected to this episode.</span></div>
                    <button type="button" onClick={() => update("shorts", [...item.shorts, { id: crypto.randomUUID(), title_en: "", title_ar: "", youtube_url: "" }])}><FaPlus /> Add short</button>
                </div>
                {item.shorts.length === 0 && <div className="admin-repeat-empty">No shorts added yet.</div>}
                {item.shorts.map((short, index) => (
                    <div className="admin-short-row" key={short.id}>
                        <Field label={`Short ${index + 1} title (English)`}><input value={short.title_en} onChange={(event) => update("shorts", item.shorts.map((entry) => entry.id === short.id ? { ...entry, title_en: event.target.value } : entry))} /></Field>
                        <Field label="عنوان المقطع بالعربية" arabic><input value={short.title_ar} onChange={(event) => update("shorts", item.shorts.map((entry) => entry.id === short.id ? { ...entry, title_ar: event.target.value } : entry))} /></Field>
                        <Field label="YouTube Short link" wide><input type="url" value={short.youtube_url} onChange={(event) => update("shorts", item.shorts.map((entry) => entry.id === short.id ? { ...entry, youtube_url: event.target.value } : entry))} /></Field>
                        <button className="admin-remove-short" type="button" onClick={() => update("shorts", item.shorts.filter((entry) => entry.id !== short.id))}><FaTrash /> Remove short</button>
                    </div>
                ))}
            </div>
        </>
    );

    if (item.collection === "reports") return (
        <>
            {bilingualTitle("Report title (English)", "عنوان التقرير بالعربية")}
            {bilingualBody("Report description (English)", "وصف التقرير بالعربية")}
            {filterSelect}
            <ReportPdfField
                mediaPath={item.media_path}
                token={token}
                onMediaChange={(value) => update("media_path", value)}
            />
            <MediaField label="Report cover" value={item.image_path} kind="image" accept="image/jpeg,image/png,image/webp" token={token} onChange={(value) => update("image_path", value)} />
        </>
    );

    if (item.collection === "stories") return (
        <>
            {bilingualTitle("Person name (English)", "اسم الشخص بالعربية")}
            {filterSelect}
            <MediaField label="Cover photo" value={item.image_path} kind="image" accept="image/jpeg,image/png,image/webp" token={token} onChange={(value) => update("image_path", value)} />
            <Field label="Google Drive video file link (not a folder)" wide>
                <input
                    type="url"
                    value={item.external_url}
                    onChange={(event) => update("external_url", event.target.value)}
                    placeholder="https://drive.google.com/file/d/VIDEO_ID/view"
                    required
                />
                <small className="admin-field-help">Open the actual video file in Drive, click Share, and copy that file's link. Folder links cannot play as videos.</small>
            </Field>
        </>
    );

    if (item.collection === "certificates") return (
        <>
            <Field label="Certificate name shown to learners" wide>
                <input
                    value={item.certificate_type}
                    onChange={(event) => update("certificate_type", event.target.value)}
                    placeholder="Interior Design, Advanced Soft Skills and Design..."
                    required
                />
            </Field>
            <Field label="Full certificate name" wide>
                <input value={item.title_en} onChange={(event) => { update("title_en", event.target.value); update("title_ar", event.target.value); }} required />
            </Field>
            <Field label="Birthdate">
                <input type="date" value={item.birthdate} onChange={(event) => update("birthdate", event.target.value)} required />
            </Field>
            <Field label="Lookup group / folder name" wide>
                <input value={item.program} onChange={(event) => update("program", event.target.value)} placeholder="Use the certificate name for new batches" required />
                <small className="admin-field-help">This is the hidden lookup value. For new certificates, use the same full certificate name here.</small>
            </Field>
            <Field label="Issue date">
                <input type="date" value={item.published_at} onChange={(event) => update("published_at", event.target.value)} required />
            </Field>
            <MediaField label="Certificate PDF or file" value={item.media_path} kind="certificate" accept="application/pdf" token={token} onChange={(value) => update("media_path", value)} />
            <Field label="External certificate link (optional)" wide>
                <input type="url" value={item.external_url} onChange={(event) => update("external_url", event.target.value)} placeholder="Google Drive certificate link" />
                <small className="admin-field-help">Use this if the certificate already lives in Drive. The verified visitor receives this link when no uploaded PDF is set.</small>
            </Field>
        </>
    );

    if (item.collection === "links") return (
        <>
            <Field label="Link name (English)"><input value={item.title_en} onChange={(event) => update("title_en", event.target.value)} placeholder="Core Istanbul website" required /></Field>
            <Field label="اسم الرابط بالعربية" arabic><input value={item.title_ar} onChange={(event) => update("title_ar", event.target.value)} placeholder="موقع كور إسطنبول" /></Field>
            <Field label="Destination link" wide>
                <input value={item.external_url} onChange={(event) => update("external_url", event.target.value)} placeholder="https://example.com" required />
                <small className="admin-field-help">Use a full website link, mailto:, tel:, or an internal path such as /home.</small>
            </Field>
            <Field label="Standard icon" wide>
                <SelectMenu
                    dark
                    value={item.icon_key || "website"}
                    onChange={(value) => update("icon_key", value)}
                    placeholder="Choose an icon"
                    options={[...LINK_ICON_OPTIONS]}
                />
                <small className="admin-field-help">This icon is shown when no custom logo is uploaded.</small>
            </Field>
            <MediaField label="Custom PNG logo (optional)" value={item.image_path} kind="image" accept="image/png,image/webp" token={token} onChange={(value) => update("image_path", value)} />
        </>
    );

    if (item.collection === "gallery") return (
        <>
            <Field label="Photo name / caption" wide><input value={item.title_en} onChange={(event) => { update("title_en", event.target.value); update("title_ar", event.target.value); }} required /></Field>
            <MediaField label="Library photo" value={item.image_path} kind="image" accept="image/jpeg,image/png,image/webp" token={token} onChange={(value) => update("image_path", value)} />
        </>
    );

    if (item.collection === "workspace_images") return (
        <>
            <Field label="Workspace area" wide>
                <SelectMenu
                    dark
                    value={item.program}
                    onChange={(value) => {
                        update("program", value);
                        const label = {
                            shared: "Shared Workspace",
                            meeting: "Meeting Rooms",
                            training: "Training Rooms",
                            offices: "Private Offices",
                            cafe: "Business Cafe",
                        }[value] || "";
                        update("title_en", label);
                        update("title_ar", label);
                    }}
                    placeholder="Choose an area"
                    options={[
                        { value: "shared", label: "Shared Workspace" },
                        { value: "meeting", label: "Meeting Rooms" },
                        { value: "training", label: "Training Rooms" },
                        { value: "offices", label: "Private Offices" },
                        { value: "cafe", label: "Business Cafe" },
                    ]}
                />
            </Field>
            <Field label="Display name" wide><input value={item.title_en} onChange={(event) => { update("title_en", event.target.value); update("title_ar", event.target.value); }} required /></Field>
            <MediaField label="Workspace photo" value={item.image_path} kind="image" accept="image/jpeg,image/png,image/webp" token={token} onChange={(value) => update("image_path", value)} />
        </>
    );

    return bilingualTitle("Filter name (English)", "اسم الفلتر بالعربية");
}
