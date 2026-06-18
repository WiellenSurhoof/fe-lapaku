import api from '../api/axios'

export const paymentService = {
  // CRUD standar
  getAll: (params) => api.get('/payments', { params }),
  getById: (id) => api.get(`/payments/${id}`),
  create: (data) => api.post('/payments', data),
  update: (id, data) => api.put(`/payments/${id}`, data),
  delete: (id) => api.delete(`/payments/${id}`),

  // Laporan khusus
  getMonthly: () => api.get('/payments/monthly'),
  getArrears: () => api.get('/payments/arrears'),
  getByMerchant: (merchantId) => api.get(`/payments/merchant/${merchantId}`),

  // Export
  exportXlsx: (params) =>
    api.get('/payments/export/xlsx', {
      params,
      responseType: 'blob',
    }),
  exportPdf: (params) =>
    api.get('/payments/export/pdf', {
      params,
      responseType: 'blob',
    }),
}
