import VisionMissionSection from "../components/sections/AboutUsComponents/VisionMissionSection";
import OurSectionsTable from "../components/sections/AboutUsComponents/ValuesSection";
import DonorsSection from "../components/sections/AboutUsComponents/Dononrs";
import PhotoLibrarySection from "../components/sections/AboutUsComponents/PhotoLibrarySection";
import TeamSection from "../components/sections/AboutUsComponents/TeamSection";
import SdgSection from "../components/sections/AboutUsComponents/SdgSection";
import TileStrip from "../components/brand/TileStrip";

export default function AboutPage() {
    return (
        <>
            <VisionMissionSection />
            <OurSectionsTable />
            <SdgSection />
            <TileStrip count={14} offset={6} className="md:hidden" />
            <TileStrip count={20} offset={6} className="hidden md:grid" />
            <TeamSection />
            <DonorsSection />
            <PhotoLibrarySection />
        </>
    );
}
