import api from '../api/axios'

export const merchantStallService = {
  getAll: (params) => api.get('/merchant-stalls', { params }),
  getById: (id) => api.get(`/merchant-stalls/${id}`),
  create: (data) => api.post('/merchant-stalls', data),
  update: (id, data) => api.put(`/merchant-stalls/${id}`, data),
  delete: (id) => api.delete(`/merchant-stalls/${id}`),
}
