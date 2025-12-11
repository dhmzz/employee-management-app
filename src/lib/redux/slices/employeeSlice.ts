import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { employeeApi } from '@/lib/api/employee';
import type { Employee, EmployeeFormData } from '@/lib/api/types';

interface EmployeeState {
  employees: Employee[];
  isLoading: boolean;
  error: string | null;
  currentPage: number;
  totalPages: number;
  total: number;
  limit: number;
  keyword: string;
}

const initialState: EmployeeState = {
  employees: [],
  isLoading: false,
  error: null,
  currentPage: 1,
  totalPages: 1,
  total: 0,
  limit: 10,
  keyword: '',
};

export const fetchEmployees = createAsyncThunk(
  'employee/fetchAll',
  async ({ page, limit, keyword }: { page: number; limit: number; keyword?: string }, { rejectWithValue }) => {
    try {
      const response = await employeeApi.getAll(page, limit, keyword || '');
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch employees');
    }
  }
);

export const createEmployee = createAsyncThunk(
  'employee/create',
  async (data: EmployeeFormData, { rejectWithValue }) => {
    try {
      const response = await employeeApi.create(data);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create employee');
    }
  }
);

export const updateEmployee = createAsyncThunk(
  'employee/update',
  async ({ noreg, data }: { noreg: string; data: Partial<EmployeeFormData> }, { rejectWithValue }) => {
    try {
      const response = await employeeApi.update(noreg, data);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update employee');
    }
  }
);

export const deleteEmployee = createAsyncThunk(
  'employee/delete',
  async (noreg: string, { rejectWithValue }) => {
    try {
      const response = await employeeApi.delete(noreg);
      return { noreg, response };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete employee');
    }
  }
);

const employeeSlice = createSlice({
  name: 'employee',
  initialState,
  reducers: {
    setPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
    setKeyword: (state, action: PayloadAction<string>) => {
      state.keyword = action.payload;
      state.currentPage = 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.isLoading = false;
        state.employees = action.payload.data;
        state.currentPage = action.payload.meta?.pagination?.currentPage || action.payload.meta?.page || 1;
        state.totalPages = action.payload.meta?.pagination?.totalPages || action.payload.meta?.totalPages || 1;
        state.total = action.payload.meta?.pagination?.totalItems || action.payload.meta?.total || 0;
        state.limit = action.payload.meta?.limit || 10;
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createEmployee.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createEmployee.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(createEmployee.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(updateEmployee.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateEmployee.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(updateEmployee.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteEmployee.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(deleteEmployee.fulfilled, (state, action) => {
        state.isLoading = false;
        state.employees = state.employees.filter((emp) => emp.noreg !== action.payload.noreg);
      })
      .addCase(deleteEmployee.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setPage, setKeyword } = employeeSlice.actions;
export default employeeSlice.reducer;
