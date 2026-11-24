const API_URL = process.env.API_URL ?? 'http://31.41.44.225:8000';

const api = { '/api': { target: API_URL, secure: false, changeOrigin: true, logLevel: 'debug' } };

export default api;
