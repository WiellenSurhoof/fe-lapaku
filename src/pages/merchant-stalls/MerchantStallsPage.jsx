import { useState, useEffect, useCallback } from 'react'
import { Plus, Pencil, Trash2, UserCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { DataTable } from '../../components/table/DataTable'
import { Pagination } from '../../components/ui/Pagination'
import { ConfirmModal } from '../../components/ui/ConfirmModal'
import { Badge } from '../../components/ui/Badge'
import { merchantStallService } from '../../services/merchantStallService'
import { usePagination } from '../../hooks/usePagination'
import { extractErrorMessage, formatDate } from '../../utils/formatters'
import { MerchantStallModal } from './MerchantStallModal'

export const MerchantStallsPage = () => {
  const [data, setData] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editData, setEditData] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { page, limit, setPage } = usePagination()

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await merchantStallService.getAll({ page, limit })
      const d = res.data?.data
      setData(d?.data || d || [])
      setTotal(d?.total || d?.length || 0)
    } catch (err) {
      toast.error(extractErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [page, limit])

  useEffect(() => { fetchData() }, [fetchData])

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await merchantStallService.delete(deleteId)
      toast.success('Penempatan berhasil dihapus. Status lapak kembali kosong.')
      setDeleteId(null)
      fetchData()
    } catch (err) {
      toast.error(extractErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    {
      key: 'merchant',
      label: 'Pedagang',
      render: (row) => (
        <div>
          <p className="font-medium text-gray-900">{row.Merchant?.nama || '-'}</p>
          <p className="text-xs text-gray-400">{row.Merchant?.no_hp || ''}</p>
        </div>
      ),
    },
    {
      key: 'stall',
      label: 'Lapak',
      render: (row) => (
        <div>
          <p className="font-medium text-gray-900">{row.Stall?.stall_number || '-'}</p>
          <p className="text-xs text-gray-400">{row.Stall?.Zone?.nama || row.Stall?.zone?.nama || ''}</p>
        </div>
      ),
    },
    {
      key: 'start_date',
      label: 'Tgl Mulai',
      render: (row) => formatDate(row.start_date),
    },
    {
      key: 'end_date',
      label: 'Tgl Selesai',
      render: (row) => row.end_date ? formatDate(row.end_date) : <span className="text-gray-400">-</span>,
    },
    {
      key: 'is_active',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.is_active ? 'green' : 'gray'}>
          {row.is_active ? 'Aktif' : 'Tidak Aktif'}
        </Badge>
      ),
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
        title="Penempatan Lapak"
        description="Assign pedagang ke lapak pasar"
        action={
          <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => { setEditData(null); setModalOpen(true) }}>
            Assign Lapak
          </Button>
        }
      />

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <DataTable columns={columns} data={data} loading={loading}
          emptyMessage="Belum ada penempatan lapak" />
        <Pagination page={page} totalPages={Math.ceil(total / limit)} total={total} limit={limit} onPageChange={setPage} />
      </div>

      <MerchantStallModal isOpen={modalOpen} onClose={() => setModalOpen(false)} editData={editData} onSuccess={fetchData} />
      <ConfirmModal isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting}
        message="Hapus penempatan ini? Status lapak akan kembali menjadi kosong." />
    </div>
  )
}
