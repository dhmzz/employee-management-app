import axiosInstance from './axios';
import type { ApiResponse, User } from './types';

export const userApi = {
  getAll: async (page: number = 1, limit: number = 10, keyword: string = ''): Promise<ApiResponse<User[]>> => {
    const params: any = { page, limit };
    if (keyword) {
      params.keyword = keyword;
    }
    const response = await axiosInstance.get('/users', { params });
    return response.data;
  },

  getById: async (id: number): Promise<ApiResponse<User>> => {
    const response = await axiosInstance.get(`/users/${id}`);
    return response.data;
  },

  create: async (data: any): Promise<ApiResponse<User>> => {
    const response = await axiosInstance.post('/users', data);
    return response.data;
  },

  update: async (id: number, data: any): Promise<ApiResponse<User>> => {
    const response = await axiosInstance.put(`/users/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await axiosInstance.delete(`/users/${id}`);
    return response.data;
  },
};
