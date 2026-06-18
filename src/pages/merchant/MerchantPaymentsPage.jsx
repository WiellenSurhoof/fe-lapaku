import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { PageHeader } from '../../components/ui/PageHeader'
import { DataTable } from '../../components/table/DataTable'
import { Pagination } from '../../components/ui/Pagination'
import { StatusBadge, Badge } from '../../components/ui/Badge'
import { paymentService } from '../../services/paymentService'
import { merchantService } from '../../services/merchantService'
import { merchantStallService } from '../../services/merchantStallService'
import { usePagination } from '../../hooks/usePagination'
import { extractErrorMessage, formatCurrency, formatDate } from '../../utils/formatters'
import { useAuth } from '../../contexts/AuthContext'
import { StatCard } from '../../components/ui/StatCard'
import { TrendingUp, AlertCircle, Receipt } from 'lucide-react'
import { PageLoader } from '../../components/ui/LoadingSpinner'

export const MerchantPaymentsPage = () => {
  const { user } = useAuth()
  const [payments, setPayments] = useState([])
  const [total, setTotal] = useState(0)
  const [stats, setStats] = useState({ paid: 0, overdue: 0, count: 0 })
  const [loading, setLoading] = useState(true)
  const [merchantStallIds, setMerchantStallIds] = useState([])
  const [statusFilter, setStatusFilter] = useState('')
  const [initialized, setInitialized] = useState(false)

  const { page, limit, setPage } = usePagination()

  // Initialize: find merchant's stall IDs
  useEffect(() => {
    const init = async () => {
      try {
        const mRes = await merchantService.getAll({ limit: 1000 })
        const mData = mRes.data?.data
        const allMerchants = mData?.data || mData || []
        const found = allMerchants.find((m) => m.nama === user?.nama) || allMerchants[0]
        if (found) {
          const msRes = await merchantStallService.getAll({ limit: 100 })
          const msData = msRes.data?.data
          const ids = (msData?.data || msData || [])
            .filter((ms) => ms.merchant_id === found.id)
            .map((ms) => ms.id)
          setMerchantStallIds(ids)
        }
      } catch (err) {
        toast.error(extractErrorMessage(err))
      } finally {
        setInitialized(true)
      }
    }
    init()
  }, [user])

  const fetchPayments = useCallback(async () => {
    if (!initialized || merchantStallIds.length === 0) {
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const res = await paymentService.getAll({ limit: 1000, status: statusFilter || undefined })
      const d = res.data?.data
      const all = (d?.data || d || []).filter((p) => merchantStallIds.includes(p.merchant_stall_id))

      // Stats
      const paid = all.filter((p) => p.status === 'lunas').reduce((s, p) => s + Number(p.nominal), 0)
      const overdue = all.filter((p) => p.status === 'menunggak').reduce((s, p) => s + Number(p.nominal), 0)
      setStats({ paid, overdue, count: all.length })

      // Paginate manually
      const filtered = statusFilter ? all.filter((p) => p.status === statusFilter) : all
      setTotal(filtered.length)
      const paginated = filtered.slice((page - 1) * limit, page * limit)
      setPayments(paginated)
    } catch (err) {
      toast.error(extractErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [initialized, merchantStallIds, page, limit, statusFilter])

  useEffect(() => { fetchPayments() }, [fetchPayments])
  useEffect(() => { setPage(1) }, [statusFilter])

  const columns = [
    { key: 'payment_date', label: 'Tanggal', render: (row) => formatDate(row.payment_date) },
    {
      key: 'stall', label: 'Lapak',
      render: (row) => row.MerchantStall?.Stall?.stall_name || '-',
    },
    {
      key: 'nominal', label: 'Nominal',
      render: (row) => <span className="font-semibold">{formatCurrency(row.nominal)}</span>,
    },
    {
      key: 'metode_bayar', label: 'Metode',
      render: (row) => (
        <Badge variant={row.metode_bayar === 'qris' ? 'blue' : 'gray'}>
          {row.metode_bayar?.toUpperCase()}
        </Badge>
      ),
    },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'catatan', label: 'Catatan',
      render: (row) => <span className="text-xs text-gray-400">{row.catatan || '-'}</span>,
    },
  ]

  if (!initialized) return <PageLoader />

  return (
    <div>
      <PageHeader title="Riwayat Pembayaran" description="Riwayat semua transaksi sewa lapak Anda" />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard title="Total Pembayaran" value={stats.count} icon={Receipt} color="blue" />
        <StatCard title="Total Lunas" value={formatCurrency(stats.paid)} icon={TrendingUp} color="green" />
        <StatCard title="Total Tunggakan" value={formatCurrency(stats.overdue)} icon={AlertCircle} color="red" />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-4">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500">
          <option value="">Semua Status</option>
          <option value="lunas">Lunas</option>
          <option value="menunggak">Menunggak</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <DataTable columns={columns} data={payments} loading={loading}
          emptyMessage="Belum ada riwayat pembayaran" />
        <Pagination page={page} totalPages={Math.ceil(total / limit)} total={total} limit={limit} onPageChange={setPage} />
      </div>
    </div>
  )
}
