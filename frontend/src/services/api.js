import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { Platform } from 'react-native';
export const API_URL = Platform.OS === 'android' 
  ? 'http://10.0.2.2:3000'   // Android Emulator
  : 'http://localhost:3000';  // Web / iOS

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

const storage = {
  getItem:    async (key) => { try { return await AsyncStorage.getItem(key); } catch { return null; } },
  setItem:    async (key, value) => { try { await AsyncStorage.setItem(key, value); } catch {} },
  removeItem: async (key) => { try { await AsyncStorage.removeItem(key); } catch {} },
};

api.interceptors.request.use(
  async (config) => {
    const token = await storage.getItem('access_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 403 && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = await storage.getItem('refresh_token');
        if (!refreshToken) throw new Error('No refresh token');
        const { data } = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
        await storage.setItem('access_token', data.token);
        original.headers.Authorization = `Bearer ${data.token}`;
        return api(original);
      } catch {
        await storage.removeItem('access_token');
        await storage.removeItem('refresh_token');
      }
    }
    return Promise.reject(error);
  }
);

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  getMe:    ()     => api.get('/auth/me'),
  saveTokens: async (token, refreshToken) => {
    await storage.setItem('access_token', token);
    if (refreshToken) await storage.setItem('refresh_token', refreshToken);
  },
  clearTokens: async () => {
    await storage.removeItem('access_token');
    await storage.removeItem('refresh_token');
  },
  hasToken: async () => {
    const token = await storage.getItem('access_token');
    return !!token;
  },
};

export const theatreService = {
  getAll:  (params) => api.get('/theatres', { params }),
  getById: (id)     => api.get(`/theatres/${id}`),
};

export const showService = {
  getAll:  (params) => api.get('/shows', { params }),
  getById: (id)     => api.get(`/shows/${id}`),
};

export const showtimeService = {
  getByShow: (showId)     => api.get('/showtimes', { params: { showId } }),
  getById:   (showtimeId) => api.get(`/showtimes/${showtimeId}`),
};

export const seatService = {
  getAvailable: (showtimeId, category) =>
    api.get('/seats', { params: { showtimeId, ...(category && { category }) } }),
};

export const reservationService = {
  create: (showtimeId, seatIds) =>
    api.post('/reservations', { showtime_id: showtimeId, seat_ids: seatIds }),
  getMyReservations: (status) =>
    api.get('/reservations', { params: status ? { status } : {} }),
  cancel: (id, seatIds) => api.delete(`/reservations/${id}`, { data: { seat_ids: seatIds } }),
  clearCancelled: () => api.delete('/reservations/cancelled/all'),
  update: (id, newSeatId) => api.put(`/reservations/${id}`, { new_seat_id: newSeatId }),
};

export default api;