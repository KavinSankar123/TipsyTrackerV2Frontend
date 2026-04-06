import { apiClient, ApiResponse } from './client';
import { ENDPOINTS } from '../config/api';

// Request types
export interface SignUpRequest {
  name: string;
  email: string;
  phone?: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// Response types - adjust these based on your Go API's response structure
export interface AuthUser {
  name: string;
  email: string;
  phone?: string;
  createdAt?: string;
}

export interface SignUpResponse {
  user: AuthUser;
  token: string;
  message?: string;
}

export interface LoginResponse {
  user: AuthUser;
  token: string;
}

// Auth API functions
export const authApi = {
  signUp: async (data: SignUpRequest): Promise<ApiResponse<SignUpResponse>> => {
    const response = await apiClient.post<SignUpResponse>(
      ENDPOINTS.AUTH.SIGN_UP,
      data
    );
    
    // If signup successful and we got a token, store it
    if (response.success && response.data?.token) {
      apiClient.setAuthToken(response.data.token);
    }
    
    return response;
  },

  login: async (data: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
    const response = await apiClient.post<LoginResponse>(
      ENDPOINTS.AUTH.LOGIN,
      data
    );
    
    // If login successful and we got a token, store it
    if (response.success && response.data?.token) {
      apiClient.setAuthToken(response.data.token);
    }
    
    return response;
  },

  logout: async (): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<void>(ENDPOINTS.AUTH.LOGOUT, {});
    apiClient.setAuthToken(null);
    return response;
  },
};
