// Import Axios to centralize all HTTP requests to the Express API.
import axios from "axios";

// Read the API base URL from Vite environment configuration.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Keep the JWT in JavaScript memory rather than persistent browser storage.
let accessToken = null;

// Update the in-memory token when authentication succeeds or the user logs out.
export function setAccessToken(token) {
  accessToken = token;
}

// Create one Axios client so all requests share the same base URL and timeout.
const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" }
});

// Attach the current in-memory token to protected API requests.
api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

// Export the configured client for authentication and task services.
export default api;
