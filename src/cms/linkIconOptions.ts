export const LINK_ICON_OPTIONS = [
    { value: "website", label: "Website" },
    { value: "youtube", label: "YouTube" },
    { value: "facebook", label: "Facebook" },
    { value: "instagram", label: "Instagram" },
    { value: "linkedin", label: "LinkedIn" },
    { value: "tiktok", label: "TikTok" },
    { value: "x", label: "X / Twitter" },
    { value: "whatsapp", label: "WhatsApp" },
    { value: "telegram", label: "Telegram" },
    { value: "email", label: "Email" },
    { value: "phone", label: "Phone" },
    { value: "location", label: "Location" },
    { value: "link", label: "Other link" },
] as const;

export function linkIconLabel(iconKey: string) {
    return LINK_ICON_OPTIONS.find((option) => option.value === iconKey)?.label || "Other link";
}
