import { useState, useEffect, useCallback } from 'react'
import { AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageHeader } from '../../components/ui/PageHeader'
import { StatCard } from '../../components/ui/StatCard'
import { DataTable } from '../../components/table/DataTable'
import { Pagination } from '../../components/ui/Pagination'
import { StatusBadge } from '../../components/ui/Badge'
import { paymentService } from '../../services/paymentService'
import { usePagination } from '../../hooks/usePagination'
import { extractErrorMessage, formatCurrency, formatDate } from '../../utils/formatters'

export const ReportsPage = () => {
  const [payments, setPayments] = useState([])
  const [total, setTotal] = useState(0)
  const [totalAmount, setTotalAmount] = useState(0)
  const [loading, setLoading] = useState(true)

  const { page, limit, setPage } = usePagination()

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      // Fetch paginated for table
      const res = await paymentService.getAll({ page, limit, status: 'menunggak' })
      const d = res.data?.data
      const list = d?.data || d || []
      setPayments(list)
      setTotal(d?.total || list.length || 0)

      // Fetch all for total calculation
      const allRes = await paymentService.getAll({ limit: 10000, status: 'menunggak' })
      const allData = allRes.data?.data
      const allList = allData?.data || allData || []
      setTotalAmount(allList.reduce((sum, p) => sum + Number(p.nominal || 0), 0))
    } catch (err) {
      toast.error(extractErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [page, limit])

  useEffect(() => { fetchData() }, [fetchData])

  const columns = [
    {
      key: 'merchant',
      label: 'Nama Pedagang',
      render: (row) => (
        <span className="font-medium text-gray-900">
          {row.MerchantStall?.Merchant?.nama || '-'}
        </span>
      ),
    },
    {
      key: 'stall',
      label: 'Lapak',
      render: (row) => row.MerchantStall?.Stall?.stall_name || '-',
    },
    {
      key: 'nominal',
      label: 'Nominal',
      render: (row) => <span className="font-semibold text-red-600">{formatCurrency(row.nominal)}</span>,
    },
    {
      key: 'payment_date',
      label: 'Tanggal',
      render: (row) => formatDate(row.payment_date),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'catatan',
      label: 'Catatan',
      render: (row) => <span className="text-gray-500 text-xs">{row.catatan || '-'}</span>,
    },
  ]

  return (
    <div>
      <PageHeader
        title="Laporan Tunggakan"
        description="Daftar pembayaran dengan status menunggak"
      />

      <div className="mb-6">
        <StatCard
          title="Total Tunggakan"
          value={formatCurrency(totalAmount)}
          icon={AlertCircle}
          color="red"
          trend={`${total} transaksi menunggak`}
        />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 bg-red-500 rounded-full" />
          <h2 className="text-sm font-semibold text-gray-700">
            Total {total} data menunggak
          </h2>
        </div>
        <DataTable columns={columns} data={payments} loading={loading}
          emptyMessage="Tidak ada tunggakan saat ini" />
        <Pagination page={page} totalPages={Math.ceil(total / limit)} total={total} limit={limit} onPageChange={setPage} />
      </div>
    </div>
  )
}
