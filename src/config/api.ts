// API Configuration
// Update this to match your Go API's host and port

export const API_CONFIG = {
  // For iOS Simulator, use localhost
  // For Android Emulator, use 10.0.2.2 (Android's localhost alias)
  // For physical device, use your machine's local IP (e.g., 192.168.1.x)
  BASE_URL: __DEV__ 
    ? 'http://10.0.0.222:8080' 
    : 'https://api.tipsytracker.com',
  
  TIMEOUT: 10000, // 10 seconds
};

export const ENDPOINTS = {
  AUTH: {
    SIGN_UP: '/api/auth/signup',
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
  },
  USER: {
    PROFILE: '/api/user/profile',
  },
  // Future endpoints
  EVENTS: {
    LIST: '/api/events',
    CREATE: '/api/events/create',
    JOIN: '/api/events/join',
  },
  CHECK_IN: {
    SUBMIT: '/api/checkin',
  },
};
