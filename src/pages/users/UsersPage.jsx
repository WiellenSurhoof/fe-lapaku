import { useState, useEffect, useCallback } from 'react'
import { Plus, Search, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { DataTable } from '../../components/table/DataTable'
import { Pagination } from '../../components/ui/Pagination'
import { ConfirmModal } from '../../components/ui/ConfirmModal'
import { StatusBadge } from '../../components/ui/Badge'
import { Avatar } from '../../components/ui/Avatar'
import { userService } from '../../services/userService'
import { useDebounce } from '../../hooks/useDebounce'
import { usePagination } from '../../hooks/usePagination'
import { extractErrorMessage } from '../../utils/formatters'
import { UserModal } from './UserModal'

export const UsersPage = () => {
  const [users, setUsers] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [sortBy, setSortBy] = useState('nama')
  const [order, setOrder] = useState('ASC')
  const [modalOpen, setModalOpen] = useState(false)
  const [editData, setEditData] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { page, limit, setPage } = usePagination()
  const debouncedSearch = useDebounce(search)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const res = await userService.getAll({
        page,
        limit,
        nama: debouncedSearch || undefined,
        role: roleFilter || undefined,
        sortBy,
        order,
      })
      const d = res.data?.data
      setUsers(d?.data || d || [])
      setTotal(d?.total || d?.length || 0)
    } catch (err) {
      toast.error(extractErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [page, limit, debouncedSearch, roleFilter, sortBy, order])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, roleFilter])

  const handleSort = (key, dir) => {
    setSortBy(key)
    setOrder(dir)
  }

  const handleEdit = (row) => {
    setEditData(row)
    setModalOpen(true)
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await userService.delete(deleteId)
      toast.success('User berhasil dihapus')
      setDeleteId(null)
      fetchUsers()
    } catch (err) {
      toast.error(extractErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    {
      key: 'foto',
      label: 'Foto',
      render: (row) => <Avatar image={row.image} name={row.nama} size="sm" />,
    },
    {
      key: 'nama',
      label: 'Nama',
      sortKey: 'nama',
      render: (row) => (
        <div>
          <p className="font-medium text-gray-900">{row.nama}</p>
          <p className="text-xs text-gray-400">{row.nik}</p>
        </div>
      ),
    },
    { key: 'username', label: 'Username', sortKey: 'username' },
    {
      key: 'role',
      label: 'Role',
      render: (row) => <StatusBadge status={row.role} />,
    },
    { key: 'no_hp', label: 'No. HP' },
    {
      key: 'actions',
      label: '',
      render: (row) => (
        <div className="flex items-center gap-1">
          <button
            onClick={() => handleEdit(row)}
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

  const totalPages = Math.ceil(total / limit)

  return (
    <div>
      <PageHeader
        title="Manajemen User"
        description="Kelola akun admin dan staff"
        action={
          <Button
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => { setEditData(null); setModalOpen(true) }}
          >
            Tambah User
          </Button>
        }
      />

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari nama..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="">Semua Role</option>
            <option value="admin">Admin</option>
            <option value="staff">Staff</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <DataTable
          columns={columns}
          data={users}
          loading={loading}
          sortBy={sortBy}
          order={order}
          onSort={handleSort}
          emptyMessage="Belum ada data user"
        />
        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          limit={limit}
          onPageChange={setPage}
        />
      </div>

      <UserModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editData={editData}
        onSuccess={fetchUsers}
      />

      <ConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={deleting}
        message="Apakah Anda yakin ingin menghapus user ini?"
      />
    </div>
  )
}
