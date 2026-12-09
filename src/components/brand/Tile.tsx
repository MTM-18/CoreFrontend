/* ------------------------------------------------------------------
   Core brand pattern tiles, redrawn as SVG from the brand guidelines
   (19agency, 2021). Each tile is a square: a background plus a shape
   group (`data-tile-shape`) that animations rotate around the centre.
------------------------------------------------------------------- */
import type { CSSProperties } from "react";

export const BRAND = {
    purple: "#6F2B90",
    orange: "#F36F21",
    peach: "#FAC5A6",
    light: "var(--tile-light)", // light grey; swaps to a night tone in dark mode
    white: "var(--tile-white)",
} as const;

export type TileColor = keyof typeof BRAND;
export type TileKind =
    | "moon" | "tri" | "eye" | "half" | "dots" | "stripes"
    | "quarter" | "arch" | "leaf" | "hourglass" | "sun" | "steps";

export type TileSpec = { kind: TileKind; bg: TileColor; fg: TileColor; fg2: TileColor };

const f = (c: TileColor): CSSProperties => ({ fill: BRAND[c] });

function Shape({ kind, fg, fg2 }: Omit<TileSpec, "bg">) {
    switch (kind) {
        case "moon":
            return (<><circle cx="60" cy="48" r="32" style={f(fg2)} /><path d="M0 0H36Q58 50 28 100H0Z" style={f(fg)} /></>);
        case "tri":
            return (<><polygon points="16,90 90,90 90,16" style={f(fg)} /><circle cx="30" cy="30" r="13" style={f(fg2)} /></>);
        case "eye":
            return (<><polygon points="100,0 55,0 10,50 55,100 100,100" style={f(fg2)} /><circle cx="70" cy="50" r="22" style={f(fg)} /></>);
        case "half":
            return (<><circle cx="50" cy="100" r="46" style={f(fg)} /><circle cx="50" cy="26" r="10" style={f(fg2)} /></>);
        case "dots":
            return (<>{[25, 50, 75].flatMap((y) => [25, 50, 75].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="8" style={f(fg)} />))}</>);
        case "stripes":
            return (<>{[10, 34, 58, 82].map((x) => <rect key={x} x={x} y="0" width="12" height="100" style={f(fg)} />)}</>);
        case "quarter":
            return (<><path d="M0 100V0A100 100 0 0 1 100 100Z" style={f(fg)} /><circle cx="24" cy="76" r="14" style={f(fg2)} /></>);
        case "arch":
            return (<>{[46, 32, 18].map((r, i) => <path key={r} d={`M${50 - r} 100A${r} ${r} 0 0 1 ${50 + r} 100Z`} style={f(i % 2 ? fg2 : fg)} />)}</>);
        case "leaf":
            return (<><path d="M0 100A100 100 0 0 1 100 0A100 100 0 0 1 0 100Z" style={f(fg)} /><circle cx="78" cy="78" r="10" style={f(fg2)} /></>);
        case "hourglass":
            return (<><polygon points="0,0 100,0 50,50" style={f(fg)} /><polygon points="0,100 100,100 50,50" style={f(fg2)} /></>);
        case "sun":
            return (<><circle cx="50" cy="50" r="38" style={f(fg)} /><circle cx="50" cy="50" r="18" style={f(fg2)} /></>);
        case "steps":
            return (<path d="M0 100V75H25V50H50V25H75V0H100V100Z" style={f(fg)} />);
    }
}

type TileProps = TileSpec & { className?: string; style?: CSSProperties };

export default function Tile({ kind, bg, fg, fg2, className, style }: TileProps) {
    return (
        <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" className={className} style={{ display: "block", ...style }}>
            <rect width="100" height="100" style={f(bg)} />
            <g data-tile-shape>
                <Shape kind={kind} fg={fg} fg2={fg2} />
            </g>
        </svg>
    );
}

/** Hand-picked sequences, in the brand's colour rhythm. */
export const MOSAIC: TileSpec[] = [
    { kind: "moon", bg: "peach", fg: "purple", fg2: "light" },
    { kind: "tri", bg: "orange", fg: "purple", fg2: "purple" },
    { kind: "eye", bg: "purple", fg: "orange", fg2: "peach" },
    { kind: "dots", bg: "white", fg: "purple", fg2: "purple" },
    { kind: "stripes", bg: "white", fg: "purple", fg2: "purple" },
    { kind: "arch", bg: "light", fg: "orange", fg2: "purple" },
    { kind: "quarter", bg: "purple", fg: "peach", fg2: "orange" },
    { kind: "leaf", bg: "orange", fg: "purple", fg2: "white" },
    { kind: "hourglass", bg: "light", fg: "purple", fg2: "orange" },
    { kind: "half", bg: "peach", fg: "purple", fg2: "orange" },
    { kind: "sun", bg: "white", fg: "orange", fg2: "purple" },
    { kind: "steps", bg: "peach", fg: "orange", fg2: "purple" },
    { kind: "moon", bg: "orange", fg: "purple", fg2: "white" },
    { kind: "eye", bg: "white", fg: "purple", fg2: "light" },
    { kind: "tri", bg: "light", fg: "orange", fg2: "purple" },
    { kind: "dots", bg: "orange", fg: "white", fg2: "white" },
];

/** Deterministic pick so the same index always gives the same tile. */
export const tileAt = (i: number) => MOSAIC[((i % MOSAIC.length) + MOSAIC.length) % MOSAIC.length];
