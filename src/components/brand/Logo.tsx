import { useTheme } from "../../context/ThemeContext";
import ColorLogo from "../../assets/logo/fullColorLogo.svg";
import WhiteLogo from "../../assets/logo/fullWhiteLogo.svg";

/** Brand rule: colour logo on light backgrounds, white logo on dark or purple. */
export default function Logo({ className = "h-9 w-auto", forceWhite = false }: { className?: string; forceWhite?: boolean }) {
    const { theme } = useTheme();
    const white = forceWhite || theme === "dark";
    return <img src={white ? WhiteLogo : ColorLogo} alt="Core Istanbul" className={className} width={160} height={40} />;
}
