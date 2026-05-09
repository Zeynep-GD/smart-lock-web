import axios from 'axios';

const api = axios.create({
  baseURL: 'https://smart-lock-production.up.railway.app/api', 
});

// İŞTE SİHİRLİ KISIM: Axios Interceptor (Araya Girici)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;