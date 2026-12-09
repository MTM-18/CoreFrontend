import { FaPlus, FaXmark } from "react-icons/fa6";
import { linkIconLabel } from "../../cms/linkIconOptions";
import { type CmsItem } from "../../cms/types";

export function itemSummary(item: CmsItem) {
    if (item.collection === "podcasts") return item.subtitle_en || `${item.shorts.length} shorts`;
    if (item.collection === "reports") return item.media_path ? "PDF uploaded" : "No PDF uploaded";
    if (item.collection === "certificates") return `${item.program || "No program"} · ${item.birthdate || "No birthdate"}`;
    if (item.collection === "workspace_images") return item.program ? `Workspace area: ${item.program}` : "Choose a workspace area";
    if (item.collection === "gallery") return "Photo library";
    if (item.collection === "links") return `${linkIconLabel(item.icon_key)} · ${item.external_url}`;
    return item.subtitle_en || item.body_en || "No description";
}

export function FilterManager({
    scope,
    filters,
    onAdd,
    onEdit,
    onDelete,
}: {
    scope: "reports" | "stories";
    filters: CmsItem[];
    onAdd: () => void;
    onEdit: (item: CmsItem) => void;
    onDelete: (item: CmsItem) => void;
}) {
    return (
        <section className="admin-filter-manager">
            <div>
                <span className="admin-filter-kicker">{scope === "reports" ? "Report filters" : "Inspiring story filters"}</span>
                <h3>Manage filter categories</h3>
                <p>Create categories here, then select one when adding content.</p>
            </div>
            <div className="admin-filter-actions">
                <button type="button" className="admin-add-filter" onClick={onAdd}><FaPlus /> Add filter</button>
                <div className="admin-filter-chips">
                    {filters.length === 0 && <span className="admin-filter-none">No filters yet</span>}
                    {filters.map((filter) => (
                        <span className="admin-filter-chip" key={filter.id}>
                            <button type="button" onClick={() => onEdit(filter)}>{filter.title_en}</button>
                            <button type="button" className="danger" aria-label={`Delete ${filter.title_en}`} onClick={() => onDelete(filter)}><FaXmark /></button>
                        </span>
                    ))}
                </div>
            </div>
        </section>
    );
}
