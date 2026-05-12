import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.response.use(
  (r) => r.data,
  (err) => Promise.reject(err.response?.data?.detail ?? err.message)
)

export const getBalances = () => api.get('/account/balances')
export const getOpenOrders = () => api.get('/account/orders/open')
export const getOrderHistory = () => api.get('/account/orders/history')
export const getConfig = () => api.get('/config')
export const updateConfig = (data) => api.put('/config', data)
export const calcPosition = (data) => api.post('/calculate/position', data)
export const getSuggestion = (market, qty) =>
  api.get('/calculate/suggestion', { params: { market, qty } })
export const placeOrder = (data) => api.post('/orders', data)
export const cancelOrder = (id) => api.delete(`/orders/${id}`)
export const getOrder = (id) => api.get(`/orders/${id}`)
