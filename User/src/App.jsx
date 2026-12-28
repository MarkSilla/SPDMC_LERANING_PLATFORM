import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import SiteLayout from "./components/layout/SiteLayout";
import ScrollToTop from "./components/layout/ScrollToTop";
import HomePage from "./pages/HomePage";
import VideoLibraryPage from "./pages/videos/VideoLibraryPage";
import VideoPage from "./pages/videos/VideoPage";
import VideoPreviewHost from "./components/videos/VideoPreviewHost";
import AboutPage from "./pages/AboutPage";
import ServicesPage from "./pages/ServicesPage";
import ContactPage from "./pages/ContactPage";
import HealthAwarenessPage from "./pages/HealthAwarenessPage";
import ClinicHighlightsPage from "./pages/ClinicHighlightsPage";
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import VideoEditorPage from "./pages/admin/VideoEditorPage";
import "./styles/tailwind.css";

function AppRoutes() {
  const location = useLocation();
  const backgroundLocation = location.state?.backgroundLocation;

  useEffect(() => {
    const root = document.getElementById("root");
    if (!root) return undefined;

    const selector = [
      ".home-page > .intro",
      ".home-page > .section",
      ".home-page > .visit",
      ".home-page .video-card",
      ".awareness-home-section .awareness-card",
      ".video-library-page .video-card",
      ".awareness-page .awareness-card",
      ".about-page > section",
      ".about-page .about-timeline-entry",
      ".clinic-programs .program-heading",
      ".clinic-programs .concerns-panel",
      ".clinic-programs .service-card",
      ".services-page > .services-hero",
      ".services-page > .services-catalog",
      ".services-page > .services-contact",
      ".contact-page > .contact-hero",
      ".contact-page > .contact-map-section",
      ".contact-page > .contact-details-grid",
    ].join(",");
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const reveal = (element) => {
      element.classList.remove("opacity-0", "translate-y-2");
      element.classList.add(
        "is-scroll-visible",
        "opacity-100",
        "translate-y-0",
      );
    };
    const observer = reduceMotion
      ? null
      : new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              reveal(entry.target);
              observer.unobserve(entry.target);
            });
          },
          { threshold: 0.12, rootMargin: "0px 0px -36px 0px" },
        );

    const attach = (element) => {
      if (!(element instanceof HTMLElement)) return;
      const alreadyPrepared = element.dataset.scrollReveal === "true";
      if (
        alreadyPrepared &&
        (element.classList.contains("is-scroll-visible") || reduceMotion)
      ) return;

      if (!alreadyPrepared) {
        element.dataset.scrollReveal = "true";
        element.classList.add(
          "scroll-reveal-ready",
          "opacity-0",
          "translate-y-2",
          "transition-all",
          "duration-500",
          "ease-out",
          "motion-reduce:opacity-100",
          "motion-reduce:translate-y-0",
          "motion-reduce:transition-none",
        );
      }
      if (reduceMotion) {
        reveal(element);
      } else if (
        element.getBoundingClientRect().top < window.innerHeight * 0.92
      ) {
        // Let the initial hidden style paint once so content already in view
        // also gets the same gentle rise-in as sections revealed on scroll.
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (element.isConnected) {
              reveal(element);
            }
          });
        });
      } else {
        observer?.observe(element);
      }
    };
    const scan = (node) => {
      if (!(node instanceof HTMLElement)) return;
      if (node.matches(selector)) attach(node);
      node.querySelectorAll(selector).forEach(attach);
    };

    scan(root);
    const refreshScrollReveals = () => {
      if (!document.hidden) scan(root);
    };
    document.addEventListener("visibilitychange", refreshScrollReveals);
    const mutations = new MutationObserver((records) => {
      records.forEach((record) =>
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) scan(node);
        }),
      );
    });
    mutations.observe(root, { childList: true, subtree: true });

    return () => {
      observer?.disconnect();
      mutations.disconnect();
      document.removeEventListener("visibilitychange", refreshScrollReveals);
    };
  }, [location.pathname, Boolean(backgroundLocation)]);

  return (
    <>
      <Routes location={backgroundLocation || location}>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/videos" element={<VideoLibraryPage />} />
          <Route path="/health-awareness" element={<HealthAwarenessPage />} />
          <Route path="/clinic-highlights" element={<ClinicHighlightsPage />} />
          <Route path="/video/:id" element={<VideoPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/videos/new" element={<VideoEditorPage />} />
          <Route path="/admin/videos/:id/edit" element={<VideoEditorPage />} />
        </Route>
      </Routes>

      <VideoPreviewHost />

      {backgroundLocation && (
        <Routes>
          <Route path="/video/:id" element={<VideoPage />} />
        </Routes>
      )}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AppRoutes />
    </BrowserRouter>
  );
}
