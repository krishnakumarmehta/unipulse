import axios from 'axios';

const defaultUrl = import.meta.env.PROD ? '/api' : 'http://localhost:3001/api';
const rawUrl = (import.meta.env.VITE_API_URL || defaultUrl).replace(/\/+$/, '');
const baseURL = rawUrl === '/api' || rawUrl.endsWith('/api') ? rawUrl : `${rawUrl}/api`;

const api = axios.create({ baseURL });
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

export default api;
