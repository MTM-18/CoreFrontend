import HeroMosaic from "../components/home/HeroMosaic";
import StatsSection from "../components/home/StatsSection";
import ServicesStack from "../components/home/ServicesStack";
import CoreOrbit from "../components/home/CoreOrbit";
import ApplyCta from "../components/home/ApplyCta";
import VelocityBand from "../components/home/VelocityBand";
import DonorsStrip from "../components/home/DonorsStrip";
import TileStrip from "../components/brand/TileStrip";
import AboutSection from "../components/sections/HomePageComponents/AboutSection";
import NewsSection from "../components/sections/HomePageComponents/NewsSection";
import TestimonialsSection from "../components/sections/HomePageComponents/TestimonialsSection";

export default function HomePage() {
    return (
        <>
            <HeroMosaic />
            <StatsSection />
            <TileStrip count={14} offset={2} className="md:hidden" />
            <TileStrip count={20} offset={2} className="hidden md:grid" />
            <AboutSection />
            <ServicesStack />
            <VelocityBand />
            <CoreOrbit />
            <NewsSection />
            <TestimonialsSection />
            <DonorsStrip />
            <ApplyCta />
        </>
    );
}
