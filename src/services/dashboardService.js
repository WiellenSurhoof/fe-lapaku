import api from '../api/axios'

export const dashboardService = {
  getStats: async () => {
    // Fetch all needed data in parallel
    const [zones, stalls, merchants, payments] = await Promise.all([
      api.get('/zones', { params: { limit: 1000 } }),
      api.get('/stalls', { params: { limit: 1000 } }),
      api.get('/merchants', { params: { limit: 1000 } }),
      api.get('/payments', { params: { limit: 1000 } }),
    ])

    const zonesData = zones.data?.data?.data || zones.data?.data || []
    const stallsData = stalls.data?.data?.data || stalls.data?.data || []
    const merchantsData = merchants.data?.data?.data || merchants.data?.data || []
    const paymentsData = payments.data?.data?.data || payments.data?.data || []

    const totalZones = zonesData.length
    const totalStalls = stallsData.length
    const emptyStalls = stallsData.filter((s) => s.status === 'kosong').length
    const occupiedStalls = stallsData.filter((s) => s.status === 'ditempati').length
    const activeMerchants = merchantsData.filter((m) => m.status === 'aktif').length

    const overduePayments = paymentsData.filter((p) => p.status === 'menunggak')
    const totalOverdue = overduePayments.reduce((sum, p) => sum + Number(p.nominal || 0), 0)
    const totalRevenue = paymentsData
      .filter((p) => p.status === 'lunas')
      .reduce((sum, p) => sum + Number(p.nominal || 0), 0)

    // Monthly revenue for chart (last 6 months)
    const monthlyRevenue = buildMonthlyRevenue(paymentsData)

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

function buildMonthlyRevenue(payments) {
  const months = []
  const now = new Date()
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    months.push({
      month: d.toLocaleString('id-ID', { month: 'short', year: '2-digit' }),
      year: d.getFullYear(),
      monthNum: d.getMonth(),
      pendapatan: 0,
      tunggakan: 0,
    })
  }

  payments.forEach((p) => {
    if (!p.payment_date) return
    const d = new Date(p.payment_date)
    const entry = months.find(
      (m) => m.year === d.getFullYear() && m.monthNum === d.getMonth()
    )
    if (entry) {
      if (p.status === 'lunas') entry.pendapatan += Number(p.nominal || 0)
      else if (p.status === 'menunggak') entry.tunggakan += Number(p.nominal || 0)
    }
  })

  return months
}
