import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

export type Theme = "light" | "dark";

interface ThemeContextType {
    theme: Theme;
    /** Toggle the theme. Pass the click origin to grow the circular reveal from there. */
    toggleTheme: (origin?: { x: number; y: number }) => void;
}

const ThemeContext = createContext<ThemeContextType>({
    theme: "light",
    toggleTheme: () => { },
});

function readTheme(): Theme {
    if (typeof document === "undefined") return "light";
    return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function applyTheme(theme: Theme) {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
        localStorage.setItem("theme", theme);
    } catch {
        /* storage may be unavailable (private mode) */
    }
}

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
    // index.html already applied the saved/device theme before first paint.
    const [theme, setTheme] = useState<Theme>(readTheme);

    const toggleTheme = useCallback((origin?: { x: number; y: number }) => {
        const next: Theme = readTheme() === "dark" ? "light" : "dark";
        const commit = () => {
            applyTheme(next);
            setTheme(next);
        };

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
        if (!doc.startViewTransition || reduceMotion) {
            commit();
            return;
        }

        const x = origin?.x ?? window.innerWidth / 2;
        const y = origin?.y ?? 0;
        const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        const transition = doc.startViewTransition(() => flushSync(commit));
        transition.ready.then(() => {
            document.documentElement.animate(
                { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
                { duration: 650, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" },
            );
        });
    }, []);

    return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => useContext(ThemeContext);
