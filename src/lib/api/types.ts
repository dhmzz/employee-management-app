export interface ApiResponse<T = any> {
  status: boolean;
  message: string;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
    pagination?: {
      currentPage: number;
      totalPages: number;
      totalItems: number;
    };
  };
}

export interface User {
  id: number;
  name: string;
  username: string;
  role: string;
  created_at?: string;
  updated_at?: string;
}

export interface AuthData {
  token: string;
  user: User;
}

export interface RegisterRequest {
  name: string;
  username: string;
  password: string;
  role: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface Employee {
  noreg: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  photo: string;
  photoUrl: string;
  created_by_name: string;
  created_at: string;
  updated_at: string;
}

export interface EmployeeFormData {
  noreg: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  photo: File | null;
}
