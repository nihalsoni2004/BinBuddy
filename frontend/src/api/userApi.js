import apiClient from './apiClient';

const BASE = '/api/admin/citizens';

export const userApi = {
  getAll: ()   => apiClient.get(BASE),
  getOne: (id) => apiClient.get(`${BASE}/${id}`),
};
