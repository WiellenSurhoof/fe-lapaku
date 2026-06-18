import api from '../api/axios'

export const dashboardService = {
  getStats: async () => {
    // Gunakan endpoint dedicated + parallel fetch
    const [zones, stalls, merchants, monthly, arrears] = await Promise.all([
      api.get('/zones', { params: { limit: 1000 } }),
      api.get('/stalls', { params: { limit: 1000 } }),
      api.get('/merchants', { params: { limit: 1000 } }),
      api.get('/payments/monthly').catch(() => ({ data: { data: null } })),
      api.get('/payments/arrears').catch(() => ({ data: { data: null } })),
    ])

    const zonesData = extractList(zones.data)
    const stallsData = extractList(stalls.data)
    const merchantsData = extractList(merchants.data)

    const totalZones = zonesData.length
    const totalStalls = stallsData.length
    const emptyStalls = stallsData.filter((s) => s.status === 'kosong').length
    const occupiedStalls = stallsData.filter((s) => s.status === 'ditempati').length
    const activeMerchants = merchantsData.filter((m) => m.status === 'aktif').length

    // Gunakan data arrears dari endpoint khusus
    const arrearsData = arrears.data?.data
    const totalOverdue =
      arrearsData?.total_tunggakan ||
      arrearsData?.total_nominal ||
      extractList(arrears.data).reduce((s, p) => s + Number(p.nominal || 0), 0)

    // Pendapatan bulan ini dari endpoint monthly
    const monthlyData = monthly.data?.data
    const totalRevenue =
      monthlyData?.total_pendapatan ||
      monthlyData?.summary?.total_pendapatan ||
      extractList(monthly.data)
        .filter((p) => p.status === 'lunas')
        .reduce((s, p) => s + Number(p.nominal || 0), 0)

    // Chart: gunakan data payments untuk 6 bulan via filter bulan/tahun
    const monthlyRevenue = await buildMonthlyRevenue()

    return {
      totalZones,
      totalStalls,
      emptyStalls,
      occupiedStalls,
      activeMerchants,
      totalOverdue,
      totalRevenue,
      monthlyRevenue,
    }
  },
}

// Helper — normalise berbagai struktur response API
function extractList(responseData) {
  const d = responseData?.data
  if (Array.isArray(d)) return d
  if (Array.isArray(d?.data)) return d.data
  if (Array.isArray(d?.rows)) return d.rows
  if (Array.isArray(responseData)) return responseData
  return []
}

async function buildMonthlyRevenue() {
  const now = new Date()
  const months = []

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    months.push({
      month: d.toLocaleString('id-ID', { month: 'short', year: '2-digit' }),
      year: d.getFullYear(),
      monthNum: d.getMonth() + 1, // API pakai 1-12
      pendapatan: 0,
      tunggakan: 0,
    })
  }

  // Fetch per bulan secara parallel
  await Promise.all(
    months.map(async (entry) => {
      try {
        const [lunas, menunggak] = await Promise.all([
          api.get('/payments', {
            params: {
              limit: 1000,
              bulan: entry.monthNum,
              tahun: entry.year,
              status: 'lunas',
            },
          }),
          api.get('/payments', {
            params: {
              limit: 1000,
              bulan: entry.monthNum,
              tahun: entry.year,
              status: 'menunggak',
            },
          }),
        ])
        const lunasData = extractList(lunas.data)
        const menunggakData = extractList(menunggak.data)
        entry.pendapatan = lunasData.reduce((s, p) => s + Number(p.nominal || 0), 0)
        entry.tunggakan = menunggakData.reduce((s, p) => s + Number(p.nominal || 0), 0)
      } catch {
        // Biarkan 0 jika gagal
      }
    })
  )

  return months
}
