import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Attach DB credentials from sessionStorage to every request
api.interceptors.request.use((config) => {
  const dbCreds = sessionStorage.getItem('jsc_db_creds');
  if (dbCreds) {
    const { dbUser, dbPass } = JSON.parse(dbCreds);
    config.headers['x-db-user'] = dbUser;
    config.headers['x-db-pass'] = dbPass || '';
  }
  return config;
});

export default api;
