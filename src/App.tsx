import { Routes, Route, Outlet, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";

const HomePage = lazy(() => import("./pages/HomePage"));
const ProductPage = lazy(() => import("./pages/ProductPage"));
const WorkspacePage = lazy(() => import("./pages/WorkspacePage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const StylizedGlobe = lazy(() => import("./pages/StylizedGlobe"));
const PodcastPage = lazy(() => import("./pages/PodcastPage"));
const SuccessStoriesPage = lazy(() => import("./pages/SuccessStoriesPage"));
const ReportsPage = lazy(() => import("./pages/ReportsPage"));
const CertificatesPage = lazy(() => import("./pages/CertificatesPage"));
const AdminPage = lazy(() => import("./pages/AdminPage"));
const LinksPage = lazy(() => import("./pages/LinksPage"));

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import RouteScrollManager from "./components/layout/RouteScrollManager";
import PageWipe from "./components/layout/PageWipe";
import SeoManager from "./components/layout/SeoManager";

function RouteLoader() {
    return (
        <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-label="Loading">
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-c-line border-t-c-orange" />
        </div>
    );
}

function SiteLayout() {
    return (
        <div className="app-shell relative isolate flex min-h-screen flex-col bg-c-bg text-c-ink">
            {/* Brand glow behind every page; fixed, so it stays with you as you scroll. */}
            <div aria-hidden="true" className="core-glow core-glow-page" />
            <RouteScrollManager />
            <PageWipe />
            <Navbar />
            <main className="flex-1 pt-16 md:pt-[72px]">
                <Suspense fallback={<RouteLoader />}>
                    <Outlet />
                </Suspense>
            </main>
            <Footer />
        </div>
    );
}

export default function App() {
    return (
        <>
        <SeoManager />
        <Routes>
            <Route
                path="/admin"
                element={
                    <Suspense fallback={<RouteLoader />}>
                        <AdminPage />
                    </Suspense>
                }
            />
            <Route
                path="/"
                element={
                    <Suspense fallback={<RouteLoader />}>
                        <StylizedGlobe />
                    </Suspense>
                }
            />
            <Route
                path="/links"
                element={
                    <Suspense fallback={<RouteLoader />}>
                        <LinksPage />
                    </Suspense>
                }
            />
            <Route path="/linktree" element={<Navigate to="/links" replace />} />

            {/* Short URLs. /home stays the homepage because / is the globe landing. */}
            <Route element={<SiteLayout />}>
                <Route path="/home" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/programs" element={<ProductPage />} />
                <Route path="/workspace" element={<WorkspacePage />} />
                <Route path="/stories" element={<SuccessStoriesPage />} />
                <Route path="/podcast" element={<PodcastPage />} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/certificates" element={<CertificatesPage />} />
                <Route path="/contact" element={<ContactPage />} />
            </Route>

            {/* Old addresses keep working (shared links, bookmarks, search results). */}
            <Route path="/home/product" element={<Navigate to="/programs" replace />} />
            <Route path="/home/programs" element={<Navigate to="/programs" replace />} />
            <Route path="/product" element={<Navigate to="/programs" replace />} />
            <Route path="/home/blog" element={<Navigate to="/stories" replace />} />
            <Route path="/blog" element={<Navigate to="/stories" replace />} />
            {["about", "workspace", "stories", "podcast", "reports", "certificates", "contact"].map((p) => (
                <Route key={p} path={`/home/${p}`} element={<Navigate to={`/${p}`} replace />} />
            ))}

            <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
        </>
    );
}
