import { useCallback, useEffect, useRef, useState } from "react";

import { listItems } from "./api";
import type { CmsCollection, CmsItem } from "./types";

type CmsItemsState = {
    items: CmsItem[];
    loading: boolean;
    error: string;
    stale: boolean;
    reload: () => void;
};

const CACHE_PREFIX = "core-cms-last-good:";
const RETRY_DELAYS = [350, 900, 1800];

function cacheKey(collection: CmsCollection) {
    return `${CACHE_PREFIX}${collection}`;
}

function readCachedItems(collection: CmsCollection) {
    try {
        const parsed = JSON.parse(localStorage.getItem(cacheKey(collection)) || "[]");
        return Array.isArray(parsed) ? parsed as CmsItem[] : [];
    } catch {
        return [];
    }
}

function writeCachedItems(collection: CmsCollection, items: CmsItem[]) {
    try {
        localStorage.setItem(cacheKey(collection), JSON.stringify(items));
    } catch {
        // Storage can fail in private mode or when quota is full. Fresh network data still works.
    }
}

function wait(ms: number) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function useCmsItemsState(collection: CmsCollection): CmsItemsState {
    const [items, setItems] = useState<CmsItem[]>(() => readCachedItems(collection));
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [stale, setStale] = useState(() => readCachedItems(collection).length > 0);
    const [reloadKey, setReloadKey] = useState(0);
    const requestId = useRef(0);

    const reload = useCallback(() => setReloadKey((current) => current + 1), []);

    useEffect(() => {
        const cached = readCachedItems(collection);
        const id = requestId.current + 1;
        requestId.current = id;
        const controller = new AbortController();
        let active = true;

        const load = async () => {
            setLoading(true);
            setError("");
            setStale(cached.length > 0);

            for (let attempt = 0; attempt < RETRY_DELAYS.length; attempt += 1) {
                try {
                    const result = await listItems(collection, undefined, controller.signal);
                    if (!active || requestId.current !== id) return;
                    setItems(result);
                    setError("");
                    setStale(false);
                    writeCachedItems(collection, result);
                    setLoading(false);
                    return;
                } catch (caught) {
                    if (controller.signal.aborted || !active || requestId.current !== id) return;
                    if (attempt < RETRY_DELAYS.length - 1) {
                        await wait(RETRY_DELAYS[attempt]);
                        continue;
                    }
                    setError(caught instanceof Error ? caught.message : "Unable to load CMS content.");
                    setStale(cached.length > 0);
                    setItems(cached);
                }
            }
            if (active && requestId.current === id) setLoading(false);
        };
        const onStorage = (event: StorageEvent) => {
            if (!event.key || event.key === "core-cms-local-items-v2" || event.key === cacheKey(collection)) reload();
        };
        const onVisibility = () => {
            if (document.visibilityState === "visible") reload();
        };

        load();
        window.addEventListener("core-cms-updated", reload);
        window.addEventListener("storage", onStorage);
        window.addEventListener("focus", reload);
        document.addEventListener("visibilitychange", onVisibility);
        return () => {
            active = false;
            controller.abort();
            window.removeEventListener("core-cms-updated", reload);
            window.removeEventListener("storage", onStorage);
            window.removeEventListener("focus", reload);
            document.removeEventListener("visibilitychange", onVisibility);
        };
    }, [collection, reload, reloadKey]);

    return { items, loading, error, stale, reload };
}

export function useCmsItems(collection: CmsCollection) {
    return useCmsItemsState(collection).items;
}
