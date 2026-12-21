
import axios from "axios";
  
const http = axios.create({
  baseURL: "https://webdevelopment-backend-production-ebe5cc0a.up.railway.app",
  headers: {
    "Content-Type": "application/json",
  },
});


// Attach JWT to every request
http.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Handle unauthorized responses
let isLoggingOut = false;

http.interceptors.response.use(
  (response) => response,

  (error) => {
    if (error.response?.status === 401 && !isLoggingOut) {
      isLoggingOut = true;

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      window.dispatchEvent(new Event("authChange"));
      window.location.href = "/signin";
    }

    return Promise.reject(error);
  }
);



http.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default http;
