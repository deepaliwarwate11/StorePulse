import api from './api';

export const authService = {
  async register(payload) {
    const res = await api.post('/auth/register', payload);
    return res.data;
  },
  async login(payload) {
    const res = await api.post('/auth/login', payload);
    return res.data;
  },
  async logout() {
    const res = await api.post('/auth/logout');
    return res.data;
  },
  async getProfile() {
    const res = await api.get('/auth/me');
    return res.data;
  },
  async changePassword(payload) {
    const res = await api.patch('/auth/change-password', payload);
    return res.data;
  },
};

export const adminService = {
  async getDashboard() {
    const res = await api.get('/admin/dashboard');
    return res.data;
  },
  async listUsers(params) {
    const res = await api.get('/admin/users', { params });
    return res.data;
  },
  async createUser(payload) {
    const res = await api.post('/admin/users', payload);
    return res.data;
  },
  async getUserDetails(id) {
    const res = await api.get(`/admin/users/${id}`);
    return res.data;
  },
  async listStores(params) {
    const res = await api.get('/admin/stores', { params });
    return res.data;
  },
  async createStore(payload) {
    const res = await api.post('/admin/stores', payload);
    return res.data;
  },
  async getStoreDetails(id) {
    const res = await api.get(`/admin/stores/${id}`);
    return res.data;
  },
  async getAvailableOwners() {
    const res = await api.get('/admin/available-owners');
    return res.data;
  },
};

export const storeService = {
  async listStores(params) {
    const res = await api.get('/stores', { params });
    return res.data;
  },
  async getStoreDetails(id) {
    const res = await api.get(`/stores/${id}`);
    return res.data;
  },
  async submitRating(storeId, rating) {
    const res = await api.post(`/stores/${storeId}/ratings`, { rating });
    return res.data;
  },
  async updateRating(storeId, rating) {
    const res = await api.put(`/stores/${storeId}/ratings`, { rating });
    return res.data;
  },
  async getMyRatings(params) {
    const res = await api.get('/users/me/ratings', { params });
    return res.data;
  },
};

export const ownerService = {
  async getDashboard() {
    const res = await api.get('/owner/dashboard');
    return res.data;
  },
  async getRatings(params) {
    const res = await api.get('/owner/ratings', { params });
    return res.data;
  },
};
