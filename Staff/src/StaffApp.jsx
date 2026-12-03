import {
  BrowserRouter,
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom'
import { setToken } from './api/client'
import staffLogo from './assets/Short_Logo.png'
import StaffAnalyticsPage from './pages/staff/StaffAnalyticsPage.jsx'
import StaffDashboardPage from './pages/staff/StaffDashboardPage'
import StaffLoginPage from './pages/staff/StaffLoginPage'
import StaffVideoUploadPage from './pages/staff/StaffVideoUploadPage'
import StaffVideoEditPage from './pages/staff/StaffVideoEditPage'
import StaffGalleryPage from './pages/staff/StaffGalleryPage'
import StaffHighlightsPage from './pages/staff/StaffHighlightsPage'

function StaffShell() {
  const navigate = useNavigate()
  let user = null
  try {
    user = JSON.parse(localStorage.getItem('spdmc-user') || 'null')
  } catch {
    user = null
  }

  if (user?.role !== 'admin') return <Navigate to="/staff/login" replace />

  const signOut = () => {
    setToken('')
    localStorage.removeItem('spdmc-user')
    navigate('/staff/login', { replace: true })
  }

  return (
    <div className="staff-shell">
      <aside className="staff-sidebar">
        <div className="staff-side-brand">
          <img src={staffLogo} alt="" />
          <span>
            <b>SPDMC</b>
            <small>Staff portal</small>
          </span>
        </div>
        <nav aria-label="Staff navigation">
          <NavLink end to="/staff">
            <span aria-hidden="true">D</span> Dashboard
          </NavLink>
          <NavLink to="/staff/analytics">
            <span aria-hidden="true">A</span> Analytics
          </NavLink>
          <NavLink to="/staff/videos/new">
            <span aria-hidden="true">+</span> Upload video
          </NavLink>
          <NavLink to="/staff/health-gallery">
            <span aria-hidden="true">G</span> Health gallery
          </NavLink>
          <NavLink to="/staff/clinic-highlights">
            <span aria-hidden="true">H</span> Clinic highlights
          </NavLink>
        </nav>
        <div className="staff-sidebar-bottom">
          <span>Signed in as {user.name || 'staff'}</span>
          <button type="button" onClick={signOut}>
            Sign out
          </button>
        </div>
      </aside>
      <div className="staff-main">
        <Outlet />
      </div>
    </div>
  )
}

export default function StaffApp() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/staff/login" replace />} />
        <Route path="/staff/login" element={<StaffLoginPage />} />
        <Route element={<StaffShell />}>
          <Route path="/staff" element={<StaffDashboardPage />} />
          <Route path="/staff/analytics" element={<StaffAnalyticsPage />} />
          <Route path="/staff/videos/new" element={<StaffVideoUploadPage />} />
          <Route path="/staff/videos/:id/edit" element={<StaffVideoEditPage />} />
          <Route path="/staff/health-gallery" element={<StaffGalleryPage />} />
          <Route path="/staff/clinic-highlights" element={<StaffHighlightsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/staff/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
