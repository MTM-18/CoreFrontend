import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Logo from "../brand/Logo";
import Tile, { tileAt } from "../brand/Tile";
import { useTheme } from "../../context/ThemeContext";
import { gsap, useGSAP, MOTION_OK } from "../../lib/motion";

type Item = { to: string; key: string };

const MAIN: Item[] = [
    { to: "/about", key: "nav.about" },
    { to: "/programs", key: "nav.product" },
    { to: "/workspace", key: "nav.workspace" },
    { to: "/stories", key: "nav.stories" },
];
const RESOURCES: Item[] = [
    { to: "/podcast", key: "nav.podcast" },
    { to: "/reports", key: "nav.reports" },
    { to: "/certificates", key: "nav.certificates" },
];
const CONTACT: Item = { to: "/contact", key: "nav.contact" };

const Sun = () => (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" /><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1 1M17.4 17.4l1 1M5.6 18.4l1-1M17.4 6.6l1-1" />
    </svg>
);
const Moon = () => (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
    </svg>
);

export default function Navbar() {
    const { t, i18n } = useTranslation();
    const { theme, toggleTheme } = useTheme();
    const location = useLocation();
    const isAr = i18n.language.startsWith("ar");

    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [hidden, setHidden] = useState(false);
    const [resOpen, setResOpen] = useState(false);
    const drawerRef = useRef<HTMLDivElement>(null);

    // Sliding white pill inside the capsule, under the active link.
    const capsuleRef = useRef<HTMLDivElement>(null);
    const pillRef = useRef<HTMLSpanElement>(null);
    const placed = useRef(false);

    // Soft blur after the top, hide on scroll down, show on scroll up.
    useEffect(() => {
        let last = window.scrollY;
        const onScroll = () => {
            const y = window.scrollY;
            setScrolled(y > 24);
            setHidden(y > 160 && y > last + 2);
            if (y < last - 2) setHidden(false);
            last = y;
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // Close menus on navigation.
    useEffect(() => { setOpen(false); setResOpen(false); }, [location.pathname]);

    // Lock page scroll while the mobile menu is open; close with Escape.
    useEffect(() => {
        if (!open) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
        window.addEventListener("keydown", onKey);
        return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
    }, [open]);

    // Mobile menu items rise in one after another.
    useGSAP(() => {
        if (!open || !drawerRef.current) return;
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            gsap.from("[data-drawer-item]", { yPercent: 60, opacity: 0, duration: 0.7, stagger: 0.05, delay: 0.1 });
            gsap.from("[data-drawer-tile]", { scale: 0, rotation: -90, duration: 0.8, stagger: 0.04, delay: 0.15 });
        });
        return () => mm.revert();
    }, { dependencies: [open], scope: drawerRef });

    const resActive = RESOURCES.some((r) => location.pathname.startsWith(r.to));

    // Move the pill to the active link (first placement is instant, later ones slide).
    useLayoutEffect(() => {
        const place = (animate: boolean) => {
            const cap = capsuleRef.current, pill = pillRef.current;
            if (!cap || !pill) return;
            const el = cap.querySelector<HTMLElement>("[data-nav-active='true']");
            if (!el) { pill.style.opacity = "0"; return; }
            const c = cap.getBoundingClientRect(), r = el.getBoundingClientRect();
            pill.style.transition = animate ? "transform 450ms cubic-bezier(0.16,1,0.3,1), width 450ms cubic-bezier(0.16,1,0.3,1), opacity 200ms" : "none";
            pill.style.opacity = "1";
            pill.style.width = `${r.width}px`;
            pill.style.transform = `translateX(${r.left - c.left}px)`;
        };
        place(placed.current);
        placed.current = true;
        const onResize = () => place(false);
        window.addEventListener("resize", onResize);
        document.fonts?.ready.then(() => place(false));
        return () => window.removeEventListener("resize", onResize);
    }, [location.pathname, isAr]);

    const onTheme = (e: MouseEvent<HTMLButtonElement>) => {
        const r = e.currentTarget.getBoundingClientRect();
        toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    };
    const onLang = () => i18n.changeLanguage(isAr ? "en" : "ar");

    const linkCls = (active: boolean) =>
        `relative z-10 flex h-9 items-center whitespace-nowrap rounded-full px-4 text-[14px] font-semibold transition-colors ${active ? "text-[#6F2B90]" : "text-white/85 hover:text-white"}`;

    // Two small round buttons: language (shows the other language) and theme.
    const btnCls = "flex h-9 w-9 items-center justify-center rounded-full bg-c-surface text-[13px] font-bold text-c-ink ring-1 ring-inset ring-c-line transition-colors hover:bg-[#6F2B90] hover:text-white hover:ring-[#6F2B90]";
    const switches = (
        <div className="flex items-center gap-2">
            <button type="button" onClick={onLang} className={btnCls} lang={isAr ? "en" : "ar"} aria-label={isAr ? "English" : "العربية"}>
                {isAr ? "EN" : "ع"}
            </button>
            <button type="button" onClick={onTheme} className={btnCls} aria-label={theme === "dark" ? t("nav.themeToLight") : t("nav.themeToDark")}>
                {theme === "dark" ? <Sun /> : <Moon />}
            </button>
        </div>
    );

    return (
        <>
        <header
            className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color] duration-500 ease-expo ${hidden && !open ? "-translate-y-full" : "translate-y-0"} ${scrolled || open ? "bg-c-bg/75 backdrop-blur-md" : "bg-transparent"}`}
        >
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 md:h-[72px] md:px-8">
                <NavLink to="/home" className="shrink-0" aria-label="Core Istanbul home">
                    <Logo className="h-8 w-auto md:h-9" />
                </NavLink>

                {/* Desktop: links in a brand capsule with a sliding white pill. */}
                <nav className="hidden lg:block" aria-label="Main">
                    <div ref={capsuleRef} className="relative flex items-center rounded-full bg-[#6F2B90] p-1 shadow-[0_12px_32px_-14px_rgba(111,43,144,0.7)]">
                        <span ref={pillRef} aria-hidden="true" className="absolute inset-y-1 left-0 rounded-full bg-white opacity-0" style={{ width: 0 }} />
                        {MAIN.map((i) => (
                            <NavLink key={i.to} to={i.to}>
                                {({ isActive }) => <span data-nav-active={isActive} className={linkCls(isActive)}>{t(i.key)}</span>}
                            </NavLink>
                        ))}
                        <div className="relative" onMouseLeave={() => setResOpen(false)}>
                            <button type="button" aria-expanded={resOpen} data-nav-active={resActive} onClick={() => setResOpen((v) => !v)} onMouseEnter={() => setResOpen(true)}
                                className={`${linkCls(resActive)} gap-1.5`}>
                                {t("nav.resources")}
                                <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true" className={`transition-transform ${resOpen ? "rotate-180" : ""}`}><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
                            </button>
                            <div className={`absolute top-full pt-2 transition-all duration-300 ${isAr ? "right-0" : "left-0"} ${resOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"}`}>
                                <div className="min-w-[200px] rounded-2xl border border-c-line bg-c-card p-2 shadow-[0_20px_50px_-20px_rgba(30,20,36,0.35)]">
                                    {RESOURCES.map((r) => (
                                        <NavLink key={r.to} to={r.to} className={({ isActive }) => `block rounded-xl px-3 py-2.5 text-[14px] font-medium transition-colors hover:bg-c-surface ${isActive ? "text-c-orange" : "text-c-ink"}`}>{t(r.key)}</NavLink>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <NavLink to={CONTACT.to}>
                            {({ isActive }) => <span data-nav-active={isActive} className={linkCls(isActive)}>{t(CONTACT.key)}</span>}
                        </NavLink>
                    </div>
                </nav>

                <div className="flex items-center gap-2">
                    {switches}
                    <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? t("nav.close") : t("nav.openMenu")}
                        className="flex h-10 w-10 items-center justify-center rounded-full text-c-ink lg:hidden">
                        <span className="relative block h-3 w-5">
                            <span className={`absolute inset-x-0 top-0 h-[2px] rounded bg-current transition-transform duration-500 ease-expo ${open ? "translate-y-[5px] rotate-45" : ""}`} />
                            <span className={`absolute inset-x-0 bottom-0 h-[2px] rounded bg-current transition-transform duration-500 ease-expo ${open ? "-translate-y-[5px] -rotate-45" : ""}`} />
                        </span>
                    </button>
                </div>
            </div>
        </header>
        {/* Mobile menu: full screen, big type, tiles at the bottom. */}
        <div id="mobile-menu" ref={drawerRef} hidden={!open}
            className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-c-bg md:top-[72px] lg:hidden">
            <div className="flex min-h-full flex-col px-6 pb-[max(24px,env(safe-area-inset-bottom))] pt-4">
                <nav aria-label={t("nav.menu")} className="flex flex-col">
                    {[{ to: "/home", key: "nav.home" }, ...MAIN, ...RESOURCES, CONTACT].map((i, n) => (
                        <div key={i.to} className="overflow-hidden border-b border-c-line">
                            <NavLink data-drawer-item to={i.to} end={i.to === "/home"}
                                className={({ isActive }) => `flex items-baseline gap-4 py-3.5 text-[22px] font-semibold tracking-tight ${isActive ? "text-c-orange" : "text-c-ink"}`}>
                                <span className="w-7 text-xs font-medium tabular-nums text-c-muted">{String(n + 1).padStart(2, "0")}</span>
                                {t(i.key)}
                            </NavLink>
                        </div>
                    ))}
                </nav>
                <div className="mt-auto pt-8">
                    <div className="grid w-32 grid-cols-4" aria-hidden="true">
                        {Array.from({ length: 8 }, (_, i) => <span key={i} data-drawer-tile className="block"><Tile {...tileAt(i + 3)} /></span>)}
                    </div>
                </div>
            </div>
        </div>
        </>
    );
}
