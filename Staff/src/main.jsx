import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import StaffApp from './StaffApp.jsx'

const RootApp = import.meta.env.MODE === 'staff' || window.location.port === '5174' ? StaffApp : App
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RootApp />
  </StrictMode>,
)
