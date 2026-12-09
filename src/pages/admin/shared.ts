import { type CmsItem } from "../../cms/types";

export const TOKEN_KEY = "core-cms-token";
export const ADMIN_RETRY_DELAYS = [400, 1000, 2000];
export const sortItems = (items: CmsItem[]) => [...items].sort(
    (a, b) => a.sort_order - b.sort_order || b.published_at.localeCompare(a.published_at),
);

export const filterIds = (value: string) => value.split(",").map((id) => id.trim()).filter(Boolean);
export const joinFilterIds = (ids: string[]) => Array.from(new Set(ids)).join(",");
export const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));
export async function withRetry<T>(operation: () => Promise<T>) {
    let lastError: unknown;
    for (let attempt = 0; attempt < ADMIN_RETRY_DELAYS.length; attempt += 1) {
        try {
            return await operation();
        } catch (error) {
            lastError = error;
            if (attempt < ADMIN_RETRY_DELAYS.length - 1) await wait(ADMIN_RETRY_DELAYS[attempt]);
        }
    }
    throw lastError;
}
