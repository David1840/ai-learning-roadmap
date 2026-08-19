import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import CreatePlan from './pages/CreatePlan.jsx'
import Dashboard from './pages/Dashboard.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/create-plan"
        element={
          <ProtectedRoute>
            <CreatePlan />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      {/* Default: send to create-plan; ProtectedRoute bounces to /login if
          there's no session. */}
      <Route path="/" element={<Navigate to="/create-plan" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
