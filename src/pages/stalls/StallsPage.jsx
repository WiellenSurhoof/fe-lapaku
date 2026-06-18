import { useState, useEffect, useCallback } from 'react'
import { Plus, Search, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { DataTable } from '../../components/table/DataTable'
import { Pagination } from '../../components/ui/Pagination'
import { ConfirmModal } from '../../components/ui/ConfirmModal'
import { StatusBadge } from '../../components/ui/Badge'
import { stallService } from '../../services/stallService'
import { useDebounce } from '../../hooks/useDebounce'
import { usePagination } from '../../hooks/usePagination'
import { extractErrorMessage } from '../../utils/formatters'
import { StallModal } from './StallModal'

export const StallsPage = () => {
  const [stalls, setStalls] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [sortBy, setSortBy] = useState('stall_number')
  const [order, setOrder] = useState('ASC')
  const [modalOpen, setModalOpen] = useState(false)
  const [editData, setEditData] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { page, limit, setPage } = usePagination()
  const debouncedSearch = useDebounce(search)

  const fetchStalls = useCallback(async () => {
    setLoading(true)
    try {
      const res = await stallService.getAll({
        page, limit,
        stall_number: debouncedSearch || undefined,
        status: statusFilter || undefined,
        sortBy, order,
      })
      const d = res.data?.data
      setStalls(d?.data || d || [])
      setTotal(d?.total || d?.length || 0)
    } catch (err) {
      toast.error(extractErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [page, limit, debouncedSearch, statusFilter, sortBy, order])

  useEffect(() => { fetchStalls() }, [fetchStalls])
  useEffect(() => { setPage(1) }, [debouncedSearch, statusFilter])

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await stallService.delete(deleteId)
      toast.success('Lapak berhasil dihapus')
      setDeleteId(null)
      fetchStalls()
    } catch (err) {
      toast.error(extractErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    {
      key: 'stall_number',
      label: 'No. Lapak',
      sortKey: 'stall_number',
      render: (row) => <span className="font-semibold text-gray-900">{row.stall_number}</span>,
    },
    {
      key: 'zone',
      label: 'Zona',
      render: (row) => row.Zone?.nama || row.zone?.nama || '-',
    },
    {
      key: 'ukuran',
      label: 'Ukuran',
      render: (row) => `${row.panjang_m}m × ${row.lebar_m}m`,
    },
    {
      key: 'luas',
      label: 'Luas',
      render: (row) => `${(row.panjang_m * row.lebar_m).toFixed(1)} m²`,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: '',
      render: (row) => (
        <div className="flex items-center gap-1">
          <button onClick={() => { setEditData(row); setModalOpen(true) }}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-colors">
            <Pencil className="w-4 h-4" />
          </button>
          <button onClick={() => setDeleteId(row.id)}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Manajemen Lapak"
        description="Kelola lapak dalam zona pasar"
        action={
          <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => { setEditData(null); setModalOpen(true) }}>
            Tambah Lapak
          </Button>
        }
      />

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Cari nomor lapak..." value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500">
            <option value="">Semua Status</option>
            <option value="kosong">Kosong</option>
            <option value="ditempati">Ditempati</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <DataTable columns={columns} data={stalls} loading={loading}
          sortBy={sortBy} order={order} onSort={(k, d) => { setSortBy(k); setOrder(d) }}
          emptyMessage="Belum ada data lapak" />
        <Pagination page={page} totalPages={Math.ceil(total / limit)} total={total} limit={limit} onPageChange={setPage} />
      </div>

      <StallModal isOpen={modalOpen} onClose={() => setModalOpen(false)} editData={editData} onSuccess={fetchStalls} />
      <ConfirmModal isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting}
        message="Lapak tidak dapat dihapus jika masih digunakan." />
    </div>
  )
}
