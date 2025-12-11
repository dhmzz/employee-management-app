import apiClient from './axios';
import type { ApiResponse, AuthData, RegisterRequest, LoginRequest } from './types';

export const authApi = {
  register: async (data: RegisterRequest): Promise<ApiResponse<AuthData>> => {
    const response = await apiClient.post<ApiResponse<AuthData>>('/auth/register', data);
    return response.data;
  },

  login: async (data: LoginRequest): Promise<ApiResponse<AuthData>> => {
    const response = await apiClient.post<ApiResponse<AuthData>>('/auth/login', data);
    return response.data;
  },

  getProfile: async (): Promise<ApiResponse<any>> => {
    const response = await apiClient.get<ApiResponse<any>>('/auth/profile');
    return response.data;
  },
};
