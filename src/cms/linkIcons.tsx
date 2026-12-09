import type { IconType } from "react-icons";
import {
    FaEnvelope,
    FaFacebookF,
    FaGlobe,
    FaInstagram,
    FaLink,
    FaLinkedinIn,
    FaLocationDot,
    FaPhone,
    FaTelegram,
    FaTiktok,
    FaWhatsapp,
    FaXTwitter,
    FaYoutube,
} from "react-icons/fa6";

const LINK_ICONS: Record<string, IconType> = {
    website: FaGlobe,
    youtube: FaYoutube,
    facebook: FaFacebookF,
    instagram: FaInstagram,
    linkedin: FaLinkedinIn,
    tiktok: FaTiktok,
    x: FaXTwitter,
    whatsapp: FaWhatsapp,
    telegram: FaTelegram,
    email: FaEnvelope,
    phone: FaPhone,
    location: FaLocationDot,
    link: FaLink,
};

export function LinkIcon({ iconKey, className = "" }: { iconKey: string; className?: string }) {
    const Icon = LINK_ICONS[iconKey] || FaLink;
    return <Icon className={className} aria-hidden="true" />;
}
