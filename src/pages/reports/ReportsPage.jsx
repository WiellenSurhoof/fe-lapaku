import { useState, useEffect, useCallback } from 'react'
import { AlertCircle, FileSpreadsheet, FileText } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageHeader } from '../../components/ui/PageHeader'
import { StatCard } from '../../components/ui/StatCard'
import { DataTable } from '../../components/table/DataTable'
import { Pagination } from '../../components/ui/Pagination'
import { StatusBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { paymentService } from '../../services/paymentService'
import { usePagination } from '../../hooks/usePagination'
import { extractErrorMessage, formatCurrency, formatDate } from '../../utils/formatters'

export const ReportsPage = () => {
  const [payments, setPayments] = useState([])
  const [allPayments, setAllPayments] = useState([])
  const [total, setTotal] = useState(0)
  const [totalAmount, setTotalAmount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(null) // 'xlsx' | 'pdf' | null

  const { page, limit, setPage } = usePagination()

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      // Gunakan endpoint dedicated /payments/arrears
      const res = await paymentService.getArrears()
      const responseData = res.data?.data

      // API bisa return { data: [...], total_tunggakan: ... } atau array langsung
      const list = Array.isArray(responseData)
        ? responseData
        : Array.isArray(responseData?.data)
        ? responseData.data
        : []

      setAllPayments(list)
      setTotal(list.length)
      setTotalAmount(
        responseData?.total_tunggakan ||
        responseData?.total_nominal ||
        list.reduce((s, p) => s + Number(p.nominal || 0), 0)
      )

      // Paginasi manual
      const paginated = list.slice((page - 1) * limit, page * limit)
      setPayments(paginated)
    } catch (err) {
      toast.error(extractErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [page, limit])

  useEffect(() => { fetchData() }, [fetchData])

  // Update paginated slice saat page berubah tanpa re-fetch
  useEffect(() => {
    const paginated = allPayments.slice((page - 1) * limit, page * limit)
    setPayments(paginated)
  }, [page, limit, allPayments])

  const handleExport = async (type) => {
    setExporting(type)
    try {
      const res =
        type === 'xlsx'
          ? await paymentService.exportXlsx({ status: 'menunggak' })
          : await paymentService.exportPdf({ status: 'menunggak' })

      const blob = new Blob([res.data], {
        type:
          type === 'xlsx'
            ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            : 'application/pdf',
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `laporan-tunggakan.${type}`
      a.click()
      URL.revokeObjectURL(url)
      toast.success(`Export ${type.toUpperCase()} berhasil`)
    } catch (err) {
      toast.error(extractErrorMessage(err))
    } finally {
      setExporting(null)
    }
  }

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
      render: (row) => row.MerchantStall?.Stall?.stall_number || '-',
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
      key: 'bulan_tahun',
      label: 'Periode',
      render: (row) => row.bulan && row.tahun ? `${row.bulan}/${row.tahun}` : '-',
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
        action={
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<FileSpreadsheet className="w-4 h-4" />}
              loading={exporting === 'xlsx'}
              onClick={() => handleExport('xlsx')}
            >
              Export XLSX
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<FileText className="w-4 h-4" />}
              loading={exporting === 'pdf'}
              onClick={() => handleExport('pdf')}
            >
              Export PDF
            </Button>
          </div>
        }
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
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          <h2 className="text-sm font-semibold text-gray-700">
            {total} data menunggak
          </h2>
        </div>
        <DataTable
          columns={columns}
          data={payments}
          loading={loading}
          emptyMessage="Tidak ada tunggakan saat ini"
        />
        <Pagination
          page={page}
          totalPages={Math.ceil(total / limit)}
          total={total}
          limit={limit}
          onPageChange={setPage}
        />
      </div>
    </div>
  )
}
