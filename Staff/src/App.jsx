import { BrowserRouter, Route, Routes } from 'react-router-dom'
import SiteLayout from './components/layout/SiteLayout'
import HomePage from './pages/HomePage'
import VideoLibraryPage from './pages/videos/VideoLibraryPage'
import VideoPage from './pages/videos/VideoPage'
import AboutPage from './pages/AboutPage'
import ContactPage from './pages/ContactPage'
import ViewerLoginPage from './pages/auth/ViewerLoginPage'
import './styles/index.css'
import './styles/staff.css'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/videos" element={<VideoLibraryPage />} />
          <Route path="/video/:id" element={<VideoPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<ViewerLoginPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
