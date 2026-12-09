/* Section heading used across inner pages: title, optional lead, optional action. */
import type { ReactNode } from "react";
import Reveal from "./Reveal";

type Props = { title: ReactNode; lead?: ReactNode; action?: ReactNode; className?: string };

export default function SectionHead({ title, lead, action, className = "" }: Props) {
    return (
        <div className={`mb-8 flex flex-col gap-3 md:mb-12 md:flex-row md:items-end md:justify-between md:gap-8 ${className}`}>
            <div className="max-w-2xl">
                <Reveal className="font-display text-2xl font-bold tracking-tight text-c-ink md:text-4xl">{title}</Reveal>
                {lead && <p className="mt-3 text-base leading-relaxed text-c-muted md:mt-4 md:text-lg">{lead}</p>}
            </div>
            {action}
        </div>
    );
}
