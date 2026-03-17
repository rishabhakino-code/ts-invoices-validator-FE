import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 30000,
});

/* ── Attach JWT token to every request ── */
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('db_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor — unwrap data or throw error
API.interceptors.response.use(
  res  => res.data,
  err  => {
    const message = err.response?.data?.message || err.message || 'Network error';
    // Auto-logout on 401 (token expired)
    if (err.response?.status === 401) {
      localStorage.removeItem('db_token');
      localStorage.removeItem('db_user');
    }
    return Promise.reject(new Error(message));
  }
);

/* ─────────────────────────────────────────────────────────
   AUTH API  — used by AuthContext + auth pages
───────────────────────────────────────────────────────── */
export const authApi = {
  login:          (data)        => API.post('/auth/login',                data),
  register:       (data)        => API.post('/auth/register',             data),
  getMe:          ()            => API.get ('/auth/me'),
  updateProfile:  (data)        => API.put ('/auth/profile',              data),
  changePassword: (data)        => API.put ('/auth/change-password',      data),
  forgotPassword: (data)        => API.post('/auth/forgot-password',      data),
  resetPassword:  (token, data) => API.post(`/auth/reset-password/${token}`, data),
};

/* ─────────────────────────────────────────────────────────
   MSP API
───────────────────────────────────────────────────────── */
export const mspApi = {
  getAll:     (params = {}) => API.get('/msps', { params }),
  getClients: (mspId)       => API.get(`/msps/${mspId}/clients`),
};

/* ─── MSPs ─── */
export const fetchMSPs = () => API.get('/msps');

/* ─── Clients ─── */
export const fetchClients = (mspId) => API.get('/clients', { params: { mspId } });

/* ─── Uploads ─── */
export const uploadExcel = (file, mspId, clientIds) => {
  const form = new FormData();
  form.append('file', file);
  form.append('mspId', mspId);
  form.append('clientIds', JSON.stringify(clientIds));
  return API.post('/upload/excel', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const uploadPDF = (file, mspId, clientIds) => {
  const form = new FormData();
  form.append('file', file);
  form.append('mspId', mspId);
  form.append('clientIds', JSON.stringify(clientIds));
  return API.post('/upload/pdf', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

/* ─────────────────────────────────────────────────────────
   UPLOAD API
───────────────────────────────────────────────────────── */
export const uploadApi = {
  uploadExcel: (file, mspId, clientId, onProgress) => {
    const fd = new FormData();
    fd.append('file', file); fd.append('mspId', mspId); fd.append('clientId', clientId);
    return API.post('/upload/excel', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: e => onProgress?.(Math.round((e.loaded * 100) / e.total)),
    });
  },
  uploadPdf: (file, sessionId, onProgress) => {
    const fd = new FormData();
    fd.append('file', file); fd.append('sessionId', sessionId);
    return API.post('/upload/pdf', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: e => onProgress?.(Math.round((e.loaded * 100) / e.total)),
    });
  },
};

/* ─────────────────────────────────────────────────────────
   VALIDATE API
───────────────────────────────────────────────────────── */
export const validateApi = {
  compare: (sessionId, pdfRecords, pdfFilename) =>
    API.post('/validate', { sessionId, pdfRecords, pdfFilename }),
};

/* ─────────────────────────────────────────────────────────
   REPORT API
───────────────────────────────────────────────────────── */
export const reportApi = {
  download: async (sessionId) => {
    const response = await axios.get(`/api/report/${sessionId}/download`, {
      responseType: 'blob',
      headers: { Authorization: `Bearer ${localStorage.getItem('db_token')}` },
    });
    const url  = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href  = url;
    const cd   = response.headers['content-disposition'] || '';
    const m    = cd.match(/filename="?([^"]+)"?/);
    link.download = m ? m[1] : `DataBridge_Report_${sessionId}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  },
};


/* ─── Report ─── */
export const validateRecords = (mspId, clientIds) =>
  API.post('/report/validate', { mspId, clientIds });

export const downloadReport = (mspId, clientIds) =>
  API.get('/report/download', {
    params: { mspId, clientIds: JSON.stringify(clientIds) },
    responseType: 'blob',
  });

/* ===============================
   MSP APIs
================================ */
// export const adminMspApi = {
//   getAll: () => API.get("/msps"),
//   getStats: () => API.get("/msps/stats/overview"),
//   create: (data) => API.post("/msps", data),
//   update: (id, data) => API.put(`/msps/${id}`, data),
//   remove: (id) => API.delete(`/msps/${id}`),
// };

// /* ===============================
//    CLIENT APIs
// ================================ */
// export const adminClientApi = {
//   getByMsp: (mspId) => API.get(`/msps/${mspId}/clients`),
//   create: (data) => API.post('/clients', data),
//   update: (id, data) => API.put(`/clients/${id}`, data),
//   remove: (id) => API.delete(`/clients/${id}`),
// };

// /* ─────────────────────────────────────────────────────────
//    ADMIN — MSP & CLIENT MANAGEMENT
// ───────────────────────────────────────────────────────── */
// export const adminMspApi = {
//   getAll:     (params = {}) => API.get('/msps', { params }),
//   getById:    (id)          => API.get(`/msps/${id}`),
//   getStats:   ()            => API.get('/msps/stats/overview'),
//   create:     (data)        => API.post('/msps', data),
//   update:     (id, data)    => API.put(`/msps/${id}`, data),
//   remove:     (id)          => API.delete(`/msps/${id}`),
//   getClients: (mspId)       => API.get(`/msps/${mspId}/clients`),
// };

// export const adminClientApi = {
//   getByMsp: (mspId)     => API.get('/clients', { params: { mspId } }),
//   getById:  (id)        => API.get(`/clients/${id}`),
//   create:   (data)      => API.post('/clients', data),
//   update:   (id, data)  => API.put(`/clients/${id}`, data),
//   remove:   (id)        => API.delete(`/clients/${id}`),
// };

/* ─────────────────────────────────────────────────────────
   ADMIN — MSP & CLIENT MANAGEMENT
───────────────────────────────────────────────────────── */
export const adminMspApi = {
  getAll:     (params = {}) => API.get('/msps', { params }),
  getById:    (id)          => API.get(`/msps/${id}`),
  getStats:   ()            => API.get('/msps/stats/overview'),
  create:     (data)        => API.post('/msps', data),
  update:     (id, data)    => API.put(`/msps/${id}`, data),
  remove:     (id)          => API.delete(`/msps/${id}`),
  getClients: (mspId)       => API.get(`/msps/${mspId}/clients`),
};

export const adminClientApi = {
  getByMsp: (mspId)     => API.get('/clients', { params: { mspId } }),
  getById:  (id)        => API.get(`/clients/${id}`),
  create:   (data)      => API.post('/clients', data),
  update:   (id, data)  => API.put(`/clients/${id}`, data),
  remove:   (id)        => API.delete(`/clients/${id}`),
};