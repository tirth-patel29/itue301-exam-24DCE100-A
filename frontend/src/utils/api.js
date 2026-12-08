const rawBase =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? 'http://localhost:5000/api/v1'
    : 'https://itue301-exam-24dce100-a.onrender.com/api/v1');

const trimmed = rawBase.replace(/\/+$/, '');

// Ensure /api/v1 is always appended even if VITE_API_URL was set without it
export const API_URL = trimmed.endsWith('/api/v1') ? trimmed : `${trimmed}/api/v1`;
