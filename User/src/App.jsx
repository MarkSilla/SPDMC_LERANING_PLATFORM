import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import SiteLayout from "./components/layout/SiteLayout";
import ScrollToTop from "./components/layout/ScrollToTop";
import HomePage from "./pages/HomePage";
import VideoLibraryPage from "./pages/videos/VideoLibraryPage";
import VideoPage from "./pages/videos/VideoPage";
import AboutPage from "./pages/AboutPage";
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
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/videos/new" element={<VideoEditorPage />} />
          <Route path="/admin/videos/:id/edit" element={<VideoEditorPage />} />
        </Route>
      </Routes>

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
