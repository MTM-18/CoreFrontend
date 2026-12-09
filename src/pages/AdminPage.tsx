import { useEffect, useMemo, useState, type FormEvent } from "react";
import { FaArrowDown, FaArrowRightFromBracket, FaArrowUp, FaBars, FaFloppyDisk, FaPen, FaPlus, FaTrash, FaXmark } from "react-icons/fa6";
import logo from "../assets/logo/fullWhiteLogo.svg";
import { deleteItem, getStorageStatus, listItems, saveItem, saveOrder, type CmsStorageStatus } from "../cms/api";
import { certificateProgramLabel, defaultCertificatePrograms } from "../cms/certificates";
import { LinkIcon } from "../cms/linkIcons";
import { CMS_COLLECTIONS, emptyCmsItem, type CmsCollection, type CmsItem } from "../cms/types";
import { TOKEN_KEY, sortItems, filterIds, withRetry } from "./admin/shared";
import { StorageStatusBadge, Login } from "./admin/Login";
import { ContentFields } from "./admin/ContentFields";
import { itemSummary, FilterManager } from "./admin/FilterManager";
import { BulkCertificateImport } from "./admin/BulkCertificateImport";
import { CertificateTable } from "./admin/CertificateTable";
import "./AdminPage.css";

export default function AdminPage() {
    const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
    const [collection, setCollection] = useState<CmsCollection>("news");
    const [items, setItems] = useState<CmsItem[]>([]);
    const [editing, setEditing] = useState<CmsItem | null>(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [menuOpen, setMenuOpen] = useState(false);
    const [filters, setFilters] = useState<CmsItem[]>([]);
    const [storageStatus, setStorageStatus] = useState<CmsStorageStatus | null>(null);
    const currentCollection = useMemo(() => CMS_COLLECTIONS.find((entry) => entry.id === collection) || CMS_COLLECTIONS[0], [collection]);
    const certificatePrograms = useMemo(() => {
        const unique = new Set(items.filter((item) => item.collection === "certificates" && item.program).map((item) => item.program));
        const programs = unique.size ? [...unique] : defaultCertificatePrograms();
        return programs.sort((a, b) => certificateProgramLabel(a).localeCompare(certificateProgramLabel(b)));
    }, [items]);

    useEffect(() => {
        if (!token) return;
        let cancelled = false;
        setStorageStatus(null);
        withRetry(() => getStorageStatus(token))
            .then((result) => {
                if (!cancelled) setStorageStatus(result);
            })
            .catch(() => {
                if (!cancelled) {
                    setStorageStatus({
                        storage: "mysql",
                        database_connected: false,
                        message: "Unable to check CMS storage status.",
                    });
                }
            });
        return () => {
            cancelled = true;
        };
    }, [token]);

    useEffect(() => {
        if (!token) return;
        let cancelled = false;
        setLoading(true);
        setMessage("");
        setItems([]);
        withRetry(() => listItems(collection, token))
            .then((result) => {
                if (!cancelled) setItems(sortItems(result));
            })
            .catch((error: Error) => {
                if (!cancelled) {
                    setItems([]);
                    setMessage(error.message);
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [collection, token]);

    useEffect(() => {
        if (!token) return;
        let cancelled = false;
        withRetry(() => listItems("filters", token))
            .then((result) => {
                if (!cancelled) setFilters(result);
            })
            .catch(() => {
                if (!cancelled) {
                    setFilters([]);
                    if (collection === "reports" || collection === "stories") {
                        setMessage("Filter categories could not be loaded. Please try again shortly.");
                    }
                }
            });
        return () => {
            cancelled = true;
        };
    }, [token, collection]);

    if (!token) return <Login onSuccess={setToken} />;
    const scopedFilters = filters.filter((filter) => filter.program === collection);
    const update = <K extends keyof CmsItem>(key: K, value: CmsItem[K]) => setEditing((current) => current ? { ...current, [key]: value } : current);

    const moveItem = async (index: number, direction: -1 | 1) => {
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= items.length) return;

        const reordered = [...items];
        [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];
        const normalized = reordered.map((item, position) => ({ ...item, sort_order: position }));
        setItems(normalized);
        setLoading(true);
        setMessage("");
        try {
            await saveOrder(collection, normalized.map((item) => item.id), token);
            setMessage("Order updated.");
        } catch (error) {
            setItems(items);
            setMessage(error instanceof Error ? error.message : "Unable to update the order.");
        } finally {
            setLoading(false);
        }
    };

    const persist = async (event: FormEvent) => {
        event.preventDefault();
        if (!editing) return;
        if ((editing.collection === "reports" || editing.collection === "stories") && filterIds(editing.filter_id).length === 0) {
            setMessage("Create and choose at least one filter category before saving.");
            return;
        }
        if (
            editing.collection === "certificates"
            && (!editing.certificate_type || !editing.title_en || !editing.program || !editing.birthdate || (!editing.media_path && !editing.external_url))
        ) {
            setMessage("Certificate name, learner name, lookup group, birthdate, and a certificate file or link are required.");
            return;
        }
        try {
            setLoading(true);
            const saved = await saveItem({ ...editing, published: true }, token);
            if (saved.collection !== "filters") {
                setItems((current) => sortItems([saved, ...current.filter((item) => item.id !== saved.id)]));
            }
            setEditing(null);
            setMessage("Saved successfully.");
            if (saved.collection === "filters") setFilters((current) => [saved, ...current.filter((item) => item.id !== saved.id)]);
        } catch (error) {
            setMessage(error instanceof Error ? error.message : "Save failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-shell">
            <aside className={`admin-sidebar ${menuOpen ? "is-open" : ""}`}>
                <div className="admin-brand"><img src={logo} alt="Core Istanbul" /><button onClick={() => setMenuOpen(false)}><FaXmark /></button></div>
                <nav>{CMS_COLLECTIONS.map((entry) => (
                    <button key={entry.id} className={entry.id === collection ? "active" : ""} onClick={() => { setCollection(entry.id); setEditing(null); setMenuOpen(false); }}>
                        <span>{entry.label}</span><small>{entry.description}</small>
                    </button>
                ))}</nav>
                <button className="admin-logout" onClick={() => { localStorage.removeItem(TOKEN_KEY); setToken(""); }}><FaArrowRightFromBracket /> Sign out</button>
            </aside>
            <main className="admin-main">
                <header className="admin-header">
                    <button className="admin-menu" onClick={() => setMenuOpen(true)}><FaBars /></button>
                    <div><p>Core Istanbul CMS</p><h1>{currentCollection.label}</h1></div>
                    <div className="admin-header-actions">
                        <StorageStatusBadge status={storageStatus} />
                        <button className="admin-primary" onClick={() => setEditing({ ...emptyCmsItem(collection), sort_order: items.length })}><FaPlus /> Add new</button>
                    </div>
                </header>
                {message && <div className="admin-status">{message}</div>}
                <section className="admin-content">
                    <div className="admin-section-heading"><div><h2>Manage {currentCollection.label.toLowerCase()}</h2><p>{currentCollection.description}</p></div><span>{items.length} items</span></div>
                    {(collection === "reports" || collection === "stories") && (
                        <FilterManager
                            scope={collection}
                            filters={scopedFilters}
                            onAdd={() => setEditing({ ...emptyCmsItem("filters"), program: collection })}
                            onEdit={(filter) => setEditing(filter)}
                            onDelete={async (filter) => {
                                if (!window.confirm(`Delete the "${filter.title_en}" filter?`)) return;
                                await deleteItem(filter.id, "filters", token);
                                setFilters((current) => current.filter((entry) => entry.id !== filter.id));
                            }}
                        />
                    )}
                    {collection === "certificates" && (
                        <BulkCertificateImport
                            token={token}
                            programs={certificatePrograms}
                            onImported={(savedItems) => {
                                setItems((current) => sortItems([
                                    ...savedItems,
                                    ...current.filter((item) => !savedItems.some((saved) => saved.id === item.id)),
                                ]));
                            }}
                        />
                    )}
                    {loading && !editing && <div className="admin-empty">Loading content...</div>}
                    {!loading && items.length === 0 && <div className="admin-empty">No content yet. Add the first item.</div>}
                    {items.length > 0 && collection === "certificates" ? (
                        <CertificateTable
                            items={items}
                            loading={loading}
                            onEdit={setEditing}
                            onDelete={async (item) => {
                                if (!window.confirm("Delete this certificate permanently?")) return;
                                await deleteItem(item.id, collection, token);
                                setItems((current) => current.filter((entry) => entry.id !== item.id));
                            }}
                        />
                    ) : items.length > 0 ? (
                        <div className="admin-grid">{items.map((item, index) => (
                            <article className="admin-card" key={item.id}>
                                <div className="admin-card-image">
                                    {item.image_path ? <img src={item.image_path} alt="" /> : item.collection === "links" ? <LinkIcon iconKey={item.icon_key} /> : <span>CORE</span>}
                                    <span className="admin-position">Position {index + 1}</span>
                                </div>
                                <div className="admin-card-body"><h3>{item.title_en || item.title_ar || "Untitled item"}</h3><p>{itemSummary(item)}</p>
                                    <div className="admin-order-actions" aria-label={`Change position of ${item.title_en || "item"}`}>
                                        <button type="button" disabled={index === 0 || loading} onClick={() => moveItem(index, -1)}><FaArrowUp /> Move up</button>
                                        <button type="button" disabled={index === items.length - 1 || loading} onClick={() => moveItem(index, 1)}><FaArrowDown /> Move down</button>
                                    </div>
                                    <div className="admin-card-actions">
                                        <button onClick={() => setEditing({ ...item, shorts: item.shorts || [] })}><FaPen /> Edit</button>
                                        <button className="danger" onClick={async () => { if (!window.confirm("Delete this item permanently?")) return; await deleteItem(item.id, collection, token); setItems((current) => current.filter((entry) => entry.id !== item.id)); }}><FaTrash /> Delete</button>
                                    </div>
                                </div>
                            </article>
                        ))}</div>
                    ) : null}
                </section>
            </main>
            {editing && (
                <div className="admin-modal-backdrop">
                    <form className="admin-modal" onSubmit={persist}>
                        <div className="admin-modal-header"><div><p>{editing.id ? "Edit content" : "New content"}</p><h2>{editing.collection === "filters" ? "Filter category" : currentCollection.label}</h2></div><button type="button" onClick={() => setEditing(null)}><FaXmark /></button></div>
                        <div className="admin-form-grid"><ContentFields item={editing} token={token} filters={scopedFilters} update={update} /></div>
                        <div className="admin-modal-actions"><button type="button" onClick={() => setEditing(null)}>Cancel</button><button className="admin-primary" disabled={loading}><FaFloppyDisk /> {loading ? "Saving..." : "Save"}</button></div>
                    </form>
                </div>
            )}
        </div>
    );
}
