import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { fileURLToPath } from 'node:url';

const envPath = fileURLToPath(new URL('.env', import.meta.url));

if (existsSync(envPath)) {
  loadEnvFile(envPath);
}

const API_URL = process.env.API_URL;
const MEDIA_URL = process.env.MEDIA_URL;

const api = {
  '/api': { target: API_URL, secure: false, changeOrigin: true, logLevel: 'debug' },
  '/users-bucket': { target: MEDIA_URL, secure: false, changeOrigin: true, logLevel: 'debug' },
  '/tournaments-bucket': {
    target: MEDIA_URL,
    secure: false,
    changeOrigin: true,
    logLevel: 'debug',
  },
  '/teams-bucket': { target: MEDIA_URL, secure: false, changeOrigin: true, logLevel: 'debug' },
};

export default api;
