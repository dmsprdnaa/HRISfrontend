import { Injectable } from '@angular/core';
import axios, { AxiosInstance } from 'axios';
import { environment } from '../../environments/environment';

export interface DashboardData {
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
  attendance_today?: TodayAttendance | null;
  today_attendance?: TodayAttendance | null;
  stats?: {
    total_hadir: number;
    total_cuti: number;
    total_lembur: number;
  };
}

export interface TodayAttendance {
  id: number;
  date: string;
  check_in_time: string | null;
  check_out_time: string | null;
  check_in_latitude: number | null;
  check_in_longitude: number | null;
  check_out_latitude: number | null;
  check_out_longitude: number | null;
  status: string;
  notes: string | null;
}

export interface AttendanceResponse {
  success: boolean;
  message: string;
  data: TodayAttendance;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: environment.apiUrl,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });

    this.api.interceptors.request.use(config => {
      const token = localStorage.getItem('hris_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    this.api.interceptors.response.use(
      response => response,
      error => {
        if (error.response?.status === 401) {
          localStorage.removeItem('hris_token');
          localStorage.removeItem('hris_user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  async getDashboard(): Promise<ApiResponse<DashboardData>> {
    const response = await this.api.get('/dashboard');
    return response.data;
  }

  async checkIn(latitude: number, longitude: number): Promise<ApiResponse<TodayAttendance>> {
    const response = await this.api.post('/attendances/check-in', {
      latitude,
      longitude
    });
    return response.data;
  }

  async checkOut(latitude: number, longitude: number): Promise<ApiResponse<TodayAttendance>> {
    const response = await this.api.post('/attendances/check-out', {
      latitude,
      longitude
    });
    return response.data;
  }

  async getTodayAttendance(): Promise<ApiResponse<TodayAttendance>> {
    const response = await this.api.get('/attendances/today');
    return response.data;
  }
}
