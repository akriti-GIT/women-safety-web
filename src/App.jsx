import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import RequireAdmin from './components/RequireAdmin'
import RequireAuth from './components/RequireAuth'
import AdminPolice from './pages/AdminPolice'
import Contacts from './pages/Contacts'
import Dashboard from './pages/Dashboard'
import Landing from './pages/Landing'
import LocationSettings from './pages/LocationSettings'
import Login from './pages/Login'
import Register from './pages/Register'
import Setup from './pages/Setup'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Landing />} />
        <Route path="setup" element={<Setup />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />

        <Route
          path="dashboard"
          element={
            <RequireAuth>
              <Dashboard />
            </RequireAuth>
          }
        />
        <Route
          path="contacts"
          element={
            <RequireAuth>
              <Contacts />
            </RequireAuth>
          }
        />
        <Route
          path="location"
          element={
            <RequireAuth>
              <LocationSettings />
            </RequireAuth>
          }
        />

        <Route
          path="admin/police"
          element={
            <RequireAdmin>
              <AdminPolice />
            </RequireAdmin>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
