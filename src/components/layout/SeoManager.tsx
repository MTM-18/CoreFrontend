/* ------------------------------------------------------------------
   Per-page title, description, share tags and canonical link, in the
   current language. Google runs JavaScript and reads these; WhatsApp,
   Facebook and LinkedIn previews use the defaults in index.html.
------------------------------------------------------------------- */
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

export const SITE_URL = "https://corebhub.com";

const KEYS: Record<string, string> = {
    "/": "globe",
    "/home": "home",
    "/about": "about",
    "/programs": "programs",
    "/workspace": "workspace",
    "/stories": "stories",
    "/podcast": "podcast",
    "/reports": "reports",
    "/certificates": "certificates",
    "/contact": "contact",
    "/links": "links",
};

function setMeta(attr: "name" | "property", key: string, content: string) {
    let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
    if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
    }
    el.content = content;
}

export default function SeoManager() {
    const { pathname } = useLocation();
    const { t, i18n } = useTranslation();

    useEffect(() => {
        const path = pathname.replace(/\/+$/, "") || "/";
        const key = KEYS[path];
        if (!key) return; // admin and redirects keep the defaults

        const site = t("seo.site");
        const raw = t(`seo.${key}.title`);
        const title = key === "home" || key === "globe" ? raw : `${raw} | ${site}`;
        const description = t(`seo.${key}.description`);
        const url = SITE_URL + (path === "/" ? "/" : path);
        const isAr = i18n.language.startsWith("ar");

        document.title = title;
        setMeta("name", "description", description);
        setMeta("property", "og:title", title);
        setMeta("property", "og:description", description);
        setMeta("property", "og:url", url);
        setMeta("property", "og:locale", isAr ? "ar_AR" : "en_US");
        setMeta("name", "twitter:title", title);
        setMeta("name", "twitter:description", description);

        let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
        if (!canonical) {
            canonical = document.createElement("link");
            canonical.rel = "canonical";
            document.head.appendChild(canonical);
        }
        canonical.href = url;
    }, [pathname, t, i18n.language]);

    return null;
}
