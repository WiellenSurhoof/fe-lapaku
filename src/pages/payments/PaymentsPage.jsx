import { useState, useEffect, useCallback } from 'react'
import { Plus, Pencil, Trash2, FileSpreadsheet, FileText } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { DataTable } from '../../components/table/DataTable'
import { Pagination } from '../../components/ui/Pagination'
import { ConfirmModal } from '../../components/ui/ConfirmModal'
import { StatusBadge, Badge } from '../../components/ui/Badge'
import { paymentService } from '../../services/paymentService'
import { usePagination } from '../../hooks/usePagination'
import { extractErrorMessage, formatCurrency, formatDate } from '../../utils/formatters'
import { PaymentModal } from './PaymentModal'

const MONTHS = [
  '', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des',
]

export const PaymentsPage = () => {
  const [payments, setPayments] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editData, setEditData] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [exporting, setExporting] = useState(null) // 'xlsx' | 'pdf'

  const { page, limit, setPage } = usePagination()

  const fetchPayments = useCallback(async () => {
    setLoading(true)
    try {
      const res = await paymentService.getAll({ page, limit, status: statusFilter || undefined })
      const d = res.data?.data
      setPayments(d?.data || d || [])
      setTotal(d?.total || d?.length || 0)
    } catch (err) {
      toast.error(extractErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [page, limit, statusFilter])

  useEffect(() => { fetchPayments() }, [fetchPayments])
  useEffect(() => { setPage(1) }, [statusFilter])

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await paymentService.delete(deleteId)
      toast.success('Pembayaran berhasil dihapus')
      setDeleteId(null)
      fetchPayments()
    } catch (err) {
      toast.error(extractErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  const handleExport = async (type) => {
    setExporting(type)
    try {
      const params = { status: statusFilter || undefined }
      const res =
        type === 'xlsx'
          ? await paymentService.exportXlsx(params)
          : await paymentService.exportPdf(params)

      const blob = new Blob([res.data], {
        type:
          type === 'xlsx'
            ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            : 'application/pdf',
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `laporan-pembayaran.${type}`
      a.click()
      URL.revokeObjectURL(url)
      toast.success(`Export ${type.toUpperCase()} berhasil`)
    } catch {
      toast.error('Gagal mengekspor laporan')
    } finally {
      setExporting(null)
    }
  }

  const columns = [
    {
      key: 'merchant',
      label: 'Pedagang',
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
      key: 'periode',
      label: 'Periode',
      render: (row) =>
        row.bulan && row.tahun
          ? `${MONTHS[row.bulan]} ${row.tahun}`
          : '-',
    },
    {
      key: 'nominal',
      label: 'Nominal',
      render: (row) => <span className="font-medium">{formatCurrency(row.nominal)}</span>,
    },
    {
      key: 'metode_bayar',
      label: 'Metode',
      render: (row) => (
        <Badge variant={row.metode_bayar === 'qris' ? 'blue' : 'gray'}>
          {row.metode_bayar?.toUpperCase()}
        </Badge>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'payment_date',
      label: 'Tgl Bayar',
      render: (row) => formatDate(row.payment_date),
    },
    {
      key: 'catatan',
      label: 'Catatan',
      render: (row) => (
        <span className="text-gray-500 text-xs line-clamp-1">{row.catatan || '-'}</span>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (row) => (
        <div className="flex items-center gap-1">
          <button
            onClick={() => { setEditData(row); setModalOpen(true) }}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDeleteId(row.id)}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Pembayaran"
        description="Kelola data pembayaran sewa lapak"
        action={
          <Button
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => { setEditData(null); setModalOpen(true) }}
          >
            Tambah Pembayaran
          </Button>
        }
      />

      {/* Filter & Export bar */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="">Semua Status</option>
            <option value="lunas">Lunas</option>
            <option value="menunggak">Menunggak</option>
          </select>

          <div className="flex gap-2 ml-auto">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<FileSpreadsheet className="w-4 h-4" />}
              loading={exporting === 'xlsx'}
              onClick={() => handleExport('xlsx')}
            >
              XLSX
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<FileText className="w-4 h-4" />}
              loading={exporting === 'pdf'}
              onClick={() => handleExport('pdf')}
            >
              PDF
            </Button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <DataTable
          columns={columns}
          data={payments}
          loading={loading}
          emptyMessage="Belum ada data pembayaran"
        />
        <Pagination
          page={page}
          totalPages={Math.ceil(total / limit)}
          total={total}
          limit={limit}
          onPageChange={setPage}
        />
      </div>

      <PaymentModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editData={editData}
        onSuccess={fetchPayments}
      />
      <ConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={deleting}
        message="Apakah Anda yakin ingin menghapus data pembayaran ini?"
      />
    </div>
  )
}
