import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { ProtectedRoute } from './ProtectedRoute'
import { DashboardLayout } from '../layouts/DashboardLayout'
import { LoginPage } from '../pages/auth/LoginPage'
import { DashboardPage } from '../pages/dashboard/DashboardPage'
import { UsersPage } from '../pages/users/UsersPage'
import { ZonesPage } from '../pages/zones/ZonesPage'
import { StallsPage } from '../pages/stalls/StallsPage'
import { MerchantsPage } from '../pages/merchants/MerchantsPage'
import { MerchantStallsPage } from '../pages/merchant-stalls/MerchantStallsPage'
import { PaymentsPage } from '../pages/payments/PaymentsPage'
import { ReportsPage } from '../pages/reports/ReportsPage'
import { MerchantProfilePage } from '../pages/merchant/MerchantProfilePage'
import { MerchantPaymentsPage } from '../pages/merchant/MerchantPaymentsPage'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'

export const AppRoutes = () => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />

      {/* Admin & Staff routes */}
      <Route
        element={
          <ProtectedRoute allowedRoles={['admin', 'staff']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<DashboardPage />} />
        <Route path="/users" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <UsersPage />
          </ProtectedRoute>
        } />
        <Route path="/zones" element={<ZonesPage />} />
        <Route path="/stalls" element={<StallsPage />} />
        <Route path="/merchants" element={<MerchantsPage />} />
        <Route path="/merchant-stalls" element={<MerchantStallsPage />} />
        <Route path="/payments" element={<PaymentsPage />} />
        <Route path="/reports" element={<ReportsPage />} />
      </Route>

      {/* Merchant routes */}
      <Route
        element={
          <ProtectedRoute allowedRoles={['merchant']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/profile" element={<MerchantProfilePage />} />
        <Route path="/my-payments" element={<MerchantPaymentsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
