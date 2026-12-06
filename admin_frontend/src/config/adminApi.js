import axios from 'axios';
import { API_BASE_URL } from './api';

const adminApi = axios.create({
  baseURL: API_BASE_URL,
});

adminApi.interceptors.request.use((config) => {
  try {
    const session = JSON.parse(localStorage.getItem('nvshop_admin_session') || 'null');
    if (session?.token) {
      config.headers.Authorization = `Bearer ${session.token}`;
    }
  } catch (error) {
    console.error('Unable to read the administrator session.', error);
  }
  return config;
});

export default adminApi;
