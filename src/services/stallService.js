import api from '../api/axios'

export const stallService = {
  getAll: (params) => api.get('/stalls', { params }),
  getById: (id) => api.get(`/stalls/${id}`),
  create: (data) => api.post('/stalls', data),
  update: (id, data) => api.put(`/stalls/${id}`, data),
  delete: (id) => api.delete(`/stalls/${id}`),
}
