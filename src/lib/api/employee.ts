import apiClient from './axios';
import type { ApiResponse, Employee, EmployeeFormData } from './types';

export const employeeApi = {
  getAll: async (page: number = 1, limit: number = 10, keyword: string = ''): Promise<ApiResponse<Employee[]>> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });
    if (keyword) {
      params.append('keyword', keyword);
    }
    const response = await apiClient.get<ApiResponse<Employee[]>>(`/employees?${params.toString()}`);
    return response.data;
  },

  getByNoreg: async (noreg: string): Promise<ApiResponse<Employee>> => {
    const response = await apiClient.get<ApiResponse<Employee>>(`/employees/${noreg}`);
    return response.data;
  },

  create: async (data: EmployeeFormData): Promise<ApiResponse<Employee>> => {
    const formData = new FormData();
    formData.append('noreg', data.noreg);
    formData.append('name', data.name);
    formData.append('email', data.email);
    formData.append('phone', data.phone);
    formData.append('position', data.position);
    if (data.photo) {
      formData.append('photo', data.photo);
    }

    const response = await apiClient.post<ApiResponse<Employee>>('/employees', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  update: async (noreg: string, data: Partial<EmployeeFormData>): Promise<ApiResponse<Employee>> => {
    const formData = new FormData();
    if (data.name) formData.append('name', data.name);
    if (data.email) formData.append('email', data.email);
    if (data.phone) formData.append('phone', data.phone);
    if (data.position) formData.append('position', data.position);
    if (data.photo) formData.append('photo', data.photo);

    const response = await apiClient.put<ApiResponse<Employee>>(`/employees/${noreg}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  delete: async (noreg: string): Promise<ApiResponse<null>> => {
    const response = await apiClient.delete<ApiResponse<null>>(`/employees/${noreg}`);
    return response.data;
  },
};
