import { useState, useEffect, useCallback } from 'react'
import { Plus, Search, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { DataTable } from '../../components/table/DataTable'
import { Pagination } from '../../components/ui/Pagination'
import { ConfirmModal } from '../../components/ui/ConfirmModal'
import { zoneService } from '../../services/zoneService'
import { useDebounce } from '../../hooks/useDebounce'
import { usePagination } from '../../hooks/usePagination'
import { extractErrorMessage } from '../../utils/formatters'
import { ZoneModal } from './ZoneModal'

export const ZonesPage = () => {
  const [zones, setZones] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editData, setEditData] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { page, limit, setPage } = usePagination()
  const debouncedSearch = useDebounce(search)

  const fetchZones = useCallback(async () => {
    setLoading(true)
    try {
      const res = await zoneService.getAll({ page, limit, nama: debouncedSearch || undefined })
      const d = res.data?.data
      setZones(d?.data || d || [])
      setTotal(d?.total || d?.length || 0)
    } catch (err) {
      toast.error(extractErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [page, limit, debouncedSearch])

  useEffect(() => { fetchZones() }, [fetchZones])
  useEffect(() => { setPage(1) }, [debouncedSearch])

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await zoneService.delete(deleteId)
      toast.success('Zona berhasil dihapus')
      setDeleteId(null)
      fetchZones()
    } catch (err) {
      toast.error(extractErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    {
      key: 'nama',
      label: 'Nama Zona',
      sortKey: 'nama',
      render: (row) => <span className="font-medium text-gray-900">{row.nama}</span>,
    },
    { key: 'keterangan', label: 'Keterangan', render: (row) => row.keterangan || '-' },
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
        title="Manajemen Zona"
        description="Kelola zona pasar"
        action={
          <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => { setEditData(null); setModalOpen(true) }}>
            Tambah Zona
          </Button>
        }
      />

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Cari nama zona..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <DataTable
          columns={columns}
          data={zones}
          loading={loading}
          emptyMessage="Belum ada data zona"
        />
        <Pagination
          page={page}
          totalPages={Math.ceil(total / limit)}
          total={total}
          limit={limit}
          onPageChange={setPage}
        />
      </div>

      <ZoneModal isOpen={modalOpen} onClose={() => setModalOpen(false)} editData={editData} onSuccess={fetchZones} />
      <ConfirmModal isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting} message="Apakah Anda yakin ingin menghapus zona ini? Zona tidak dapat dihapus jika masih memiliki lapak." />
    </div>
  )
}
