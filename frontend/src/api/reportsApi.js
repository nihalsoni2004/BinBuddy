import apiClient from './apiClient';

const BASE = '/api/admin/reports';

export const reportsApi = {
  getSummary:     () => apiClient.get(`${BASE}/summary`),
  getBreakdown:   () => apiClient.get(`${BASE}/categories`),
  getTransactions:() => apiClient.get(`${BASE}/transactions`),
};
