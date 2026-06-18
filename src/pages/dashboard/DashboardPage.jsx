import { useEffect, useState } from 'react'
import {
  MapPin,
  Grid3X3,
  CheckSquare,
  Store,
  AlertCircle,
  TrendingUp,
  Inbox,
} from 'lucide-react'
import { StatCard } from '../../components/ui/StatCard'
import { PageHeader } from '../../components/ui/PageHeader'
import { RevenueChart } from '../../components/chart/RevenueChart'
import { dashboardService } from '../../services/dashboardService'
import { formatCurrency } from '../../utils/formatters'
import { PageLoader } from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'
import { useAuth } from '../../contexts/AuthContext'

export const DashboardPage = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await dashboardService.getStats()
        setStats(data)
      } catch {
        toast.error('Gagal memuat data dashboard')
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div>
      <PageHeader
        title={`Selamat datang, ${user?.nama?.split(' ')[0]} 👋`}
        description={today}
      />

      {loading ? (
        <PageLoader />
      ) : (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard
              title="Total Zona"
              value={stats?.totalZones ?? 0}
              icon={MapPin}
              color="blue"
            />
            <StatCard
              title="Total Lapak"
              value={stats?.totalStalls ?? 0}
              icon={Grid3X3}
              color="green"
            />
            <StatCard
              title="Lapak Kosong"
              value={stats?.emptyStalls ?? 0}
              icon={Inbox}
              color="yellow"
            />
            <StatCard
              title="Lapak Ditempati"
              value={stats?.occupiedStalls ?? 0}
              icon={CheckSquare}
              color="green"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <StatCard
              title="Pedagang Aktif"
              value={stats?.activeMerchants ?? 0}
              icon={Store}
              color="purple"
            />
            <StatCard
              title="Total Tunggakan"
              value={formatCurrency(stats?.totalOverdue)}
              icon={AlertCircle}
              color="red"
            />
            <StatCard
              title="Total Pendapatan"
              value={formatCurrency(stats?.totalRevenue)}
              icon={TrendingUp}
              color="green"
            />
          </div>

          {/* Chart */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4">
              Pendapatan & Tunggakan (6 Bulan Terakhir)
            </h2>
            <RevenueChart data={stats?.monthlyRevenue || []} />
          </div>
        </>
      )}
    </div>
  )
}
