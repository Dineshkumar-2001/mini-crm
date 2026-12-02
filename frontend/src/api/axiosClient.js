import axios from 'axios';

const rawBaseUrl =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'https://mini-crm-backend-atz2.onrender.com';

const normalizedBaseUrl = rawBaseUrl.replace(/\/+$/, '').replace(/\/api$/, '');

const axiosClient = axios.create({
  baseURL: `${normalizedBaseUrl}/api`,
  withCredentials: true,
});

axiosClient.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem('crm_access_token') || localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

export default axiosClient;