import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://rfid-attendancesystem-backend-project.onrender.com/api/super-admin';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Add token to requests safely
api.interceptors.request.use((config: AxiosRequestConfig) => {
  const token = localStorage.getItem('super_admin_token');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  console.log('API Request:', config.method?.toUpperCase(), config.url, config.data || config.params || '');
  return config;
});

// Log all responses and handle errors
api.interceptors.response.use(
  (response: AxiosResponse) => {
    console.log('API Response:', response.status, response.config.url, response.data);
    return response;
  },
  (error) => {
    if (axios.isAxiosError(error)) {
      console.error('API Error:', error.message, error.code, error.response?.status, error.config.url);
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem('super_admin_token');
        window.location.href = '/login';
      }
    } else {
      console.error('Unexpected Error:', error);
    }
    return Promise.reject(error);
  }
);

// --- Super Admin Auth API ---
export const authAPI = {
  login: (email: string, password: string) => api.post('/login', { email, password }),
  signup: (username: string, email: string, password: string) =>
    api.post('/signup', { username, email, password }),
  requestPasswordReset: (email: string) => api.post('/request-password-reset', { email }),
  resetPassword: (token: string, password: string) => api.post(`/reset-password/${token}`, { password }),
  verifyEmail: (token: string) => api.get(`/verify/${token}`),
};

// --- Admin API ---
export const adminAPI = {
  getAll: () => api.get('/admins'),
  getById: (id: string) => api.get(`/admins/${id}`),
  updateStatus: (id: string, action: 'activate' | 'deactivate' | 'delete') =>
    api.patch(`/admins/${id}/status`, { action }),

  getTeachers: (apiKey: string) =>
    api.get('/teachers/all', { headers: { 'x-api-key': apiKey } }),
  getStudents: (apiKey: string) =>
    api.get('/students', { headers: { 'x-api-key': apiKey } }),
  getSubscription: (apiKey: string) =>
    api.get('/subscription', { headers: { 'x-api-key': apiKey } }),
};

// --- Teacher API ---
export const teacherAPI = {
  updateStatus: (id: string, action: 'activate' | 'deactivate' | 'delete') =>
    api.patch(`/teachers/${id}/status`, { action }),
};

// --- Student API ---
export const studentAPI = {
  getAll: () => api.get('/students'),
  updateStatus: (id: string, action: 'activate' | 'deactivate' | 'delete') =>
    api.patch(`/students/${id}/status`, { action }),
};

// --- Email API ---
export const emailAPI = {
  send: (data: { toGroup: string; subject: string; body: string }) => api.post('/send-email', data),
  getLogs: () => api.get('/email-logs'),
};

// --- Ads API ---
export const adsAPI = {
  create: (data: { title: string; body: string; targetGroup: string }) => api.post('/ads', data),
  getAll: () => api.get('/ads'),
  delete: (id: string) => api.delete(`/ads/${id}`),
};

// --- Stats API ---
export const statsAPI = {
  getSystemStats: () => api.get('/stats'),
};

// --- Helper functions for grouped fetches ---
export const fetchAllStudentsGrouped = async () => {
  try {
    const [adminsRes, studentsRes] = await Promise.all([adminAPI.getAll(), api.get('/students')]);
    console.log('Admins Response:', adminsRes.data);
    console.log('Students Response:', studentsRes.data);
    return { admins: adminsRes.data.admins || [], students: studentsRes.data || [] };
  } catch (error) {
    console.error('Error fetching students and admins:', error);
    throw error;
  }
};

export const fetchAllTeachersGrouped = async () => {
  try {
    const [adminsRes, teachersRes] = await Promise.all([adminAPI.getAll(), api.get('/teachers')]);
    console.log('Admins Response:', adminsRes.data);
    console.log('Teachers Response:', teachersRes.data);
    return { admins: adminsRes.data.admins || [], teachers: teachersRes.data.teachers || [] };
  } catch (error) {
    console.error('Error fetching teachers and admins:', error);
    throw error;
  }
};

export default api;
