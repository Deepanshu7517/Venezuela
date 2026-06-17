/**
 * Centralized API configuration.
 * Change the base URL here to update all API calls across the app.
 */

// Production backend (MongoDB, Auth, SCADA)
// Dynamically resolve the API base URL based on the browser's current host
// This allows the app to work seamlessly across localhost and network IPs (e.g., 10.x.x.x)
export const API_BASE_URL = typeof window !== 'undefined' 
  ? `http://${window.location.hostname}:5001` 
  : "http://localhost:5001";

// Convenience helpers
export const API_ENDPOINTS = {
  mongodb: `${API_BASE_URL}/api/mongodb`,
  mongodbDownload: `${API_BASE_URL}/api/mongodb/download`,
  scada: `${API_BASE_URL}/api/scada`,
  auth: `${API_BASE_URL}/api/auth`,
  authLogin: `${API_BASE_URL}/api/auth/login`,
  authRegister: `${API_BASE_URL}/api/auth/register`,
  authUsers: `${API_BASE_URL}/api/auth/users`,
} as const;
