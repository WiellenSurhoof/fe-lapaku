import { useState, useEffect } from 'react'
import { User, Phone, MapPin, Hash, Store, Calendar, AlertCircle, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageHeader } from '../../components/ui/PageHeader'
import { StatusBadge, Badge } from '../../components/ui/Badge'
import { Avatar } from '../../components/ui/Avatar'
import { PageLoader } from '../../components/ui/LoadingSpinner'
import { useAuth } from '../../contexts/AuthContext'
import { merchantService } from '../../services/merchantService'
import { merchantStallService } from '../../services/merchantStallService'
import { paymentService } from '../../services/paymentService'
import { formatDate, formatCurrency, extractErrorMessage } from '../../utils/formatters'

export const MerchantProfilePage = () => {
  const { user } = useAuth()
  const [merchant, setMerchant] = useState(null)
  const [stalls, setStalls] = useState([])
  const [overduePayments, setOverduePayments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        // Get merchant by user id or search by name
        const mRes = await merchantService.getAll({ limit: 1000 })
        const mData = mRes.data?.data
        const allMerchants = mData?.data || mData || []
        // Match by nama (since merchant doesn't have user_id directly)
        const found = allMerchants.find((m) => m.nama === user?.nama) || allMerchants[0]
        if (found) {
          setMerchant(found)
          // Get their stalls
          const msRes = await merchantStallService.getAll({ limit: 100 })
          const msData = msRes.data?.data
          const allStalls = (msData?.data || msData || []).filter((ms) => ms.merchant_id === found.id)
          setStalls(allStalls)

          // Get overdue payments
          const pRes = await paymentService.getAll({ limit: 100, status: 'menunggak' })
          const pData = pRes.data?.data
          const allPayments = pData?.data || pData || []
          const merchantStallIds = allStalls.map((ms) => ms.id)
          setOverduePayments(allPayments.filter((p) => merchantStallIds.includes(p.merchant_stall_id)))
        }
      } catch (err) {
        toast.error(extractErrorMessage(err))
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [user])

  if (loading) return <PageLoader />

  const totalOverdue = overduePayments.reduce((sum, p) => sum + Number(p.nominal || 0), 0)

  return (
    <div>
      <PageHeader title="Profil Saya" description="Data dan informasi akun pedagang" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex flex-col items-center text-center gap-3">
            <Avatar image={merchant?.image} name={merchant?.nama} size="xl" />
            <div>
              <h2 className="text-xl font-bold text-gray-900">{merchant?.nama}</h2>
              <StatusBadge status={merchant?.status} />
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <InfoRow icon={Hash} label="NIK" value={merchant?.nik} />
            <InfoRow icon={Phone} label="No. HP" value={merchant?.no_hp} />
            <InfoRow icon={MapPin} label="Alamat" value={merchant?.alamat} />
          </div>
        </div>

        {/* Stalls & Status */}
        <div className="lg:col-span-2 space-y-4">
          {/* Overdue alert */}
          {overduePayments.length > 0 ? (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-700">Ada Tagihan Menunggak</p>
                <p className="text-sm text-red-600 mt-1">
                  Total tunggakan: <span className="font-bold">{formatCurrency(totalOverdue)}</span>
                  {' '}({overduePayments.length} transaksi)
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <p className="text-sm font-medium text-green-700">Semua tagihan lunas</p>
            </div>
          )}

          {/* Stalls */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Store className="w-5 h-5 text-green-600" />
              Lapak Disewa ({stalls.length})
            </h3>
            {stalls.length === 0 ? (
              <p className="text-sm text-gray-400">Belum ada lapak yang disewa</p>
            ) : (
              <div className="space-y-3">
                {stalls.map((ms) => (
                  <div key={ms.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div>
                      <p className="font-medium text-gray-900">
                        {ms.Stall?.stall_number || `Lapak #${ms.stall_id}`}
                      </p>
                      <p className="text-xs text-gray-500">
                        {ms.Stall?.Zone?.nama || ''} •{' '}
                        {ms.Stall?.panjang_m}m × {ms.Stall?.lebar_m}m
                      </p>
                      <p className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                        <Calendar className="w-3 h-3" />
                        Mulai {formatDate(ms.start_date)}
                        {ms.end_date && ` – ${formatDate(ms.end_date)}`}
                      </p>
                    </div>
                    <Badge variant={ms.is_active ? 'green' : 'gray'}>
                      {ms.is_active ? 'Aktif' : 'Tidak Aktif'}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3">
    <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center flex-shrink-0">
      <Icon className="w-4 h-4 text-gray-500" />
    </div>
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-sm font-medium text-gray-700">{value || '-'}</p>
    </div>
  </div>
)
