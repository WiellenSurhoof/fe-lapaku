import api from '../api/axios'

export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
}
