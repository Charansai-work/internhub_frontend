import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

// Auth Pages
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'

// Admin Pages
import AdminLayout from './components/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminInternships from './pages/admin/AdminInternships'
import AdminApplications from './pages/admin/AdminApplications'
import AdminTasks from './pages/admin/AdminTasks'
import AdminSubmissions from './pages/admin/AdminSubmissions'
import AdminFeedback from './pages/admin/AdminFeedback'

// Student Pages
import StudentLayout from './components/student/StudentLayout'
import StudentDashboard from './pages/student/StudentDashboard'
import StudentInternships from './pages/student/StudentInternships'
import StudentApplications from './pages/student/StudentApplications'
import StudentTasks from './pages/student/StudentTasks'
import StudentSubmissions from './pages/student/StudentSubmissions'
import StudentFeedback from './pages/student/StudentFeedback'

// Loading
import LoadingSpinner from './components/common/LoadingSpinner'

/* =========================
   PROTECTED ROUTE FIX
========================= */
const ProtectedRoute = ({ children, role }) => {
  const { user } = useAuth()

  // ❌ Not logged in
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // ❌ Wrong role
  if (role && user.role !== role) {
    return (
      <Navigate
        to={user.role === 'admin' ? '/admin' : '/student'}
        replace
      />
    )
  }

  return children
}

export default function App() {
  const { user } = useAuth()

  return (
    <Routes>
      {/* ================= PUBLIC ================= */}
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to={user.role === 'admin' ? '/employer' : '/student'} />
          ) : (
            <Login />
          )
        }
      />

      <Route
        path="/register"
        element={
          user ? (
            <Navigate to={user.role === 'admin' ? '/admin' : '/student'} />
          ) : (
            <Register />
          )
        }
      />

      {/* ================= ADMIN ================= */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="internships" element={<AdminInternships />} />
        <Route path="applications" element={<AdminApplications />} />
        <Route path="tasks" element={<AdminTasks />} />
        <Route path="submissions" element={<AdminSubmissions />} />
        <Route path="feedback" element={<AdminFeedback />} />
      </Route>

      {/* ================= STUDENT ================= */}
      <Route
        path="/student"
        element={
          <ProtectedRoute role="student">
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentDashboard />} />
        <Route path="internships" element={<StudentInternships />} />
        <Route path="applications" element={<StudentApplications />} />
        <Route path="tasks" element={<StudentTasks />} />
        <Route path="submissions" element={<StudentSubmissions />} />
        <Route path="feedback" element={<StudentFeedback />} />
      </Route>

      {/* ================= ROOT ================= */}
      <Route
        path="/"
        element={
          user ? (
            <Navigate to={user.role === 'admin' ? '/admin' : '/student'} />
          ) : (
            <Navigate to="/login" />
          )
        }
      />

      {/* ================= FALLBACK ================= */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}