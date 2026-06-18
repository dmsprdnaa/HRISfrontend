import { Injectable } from '@angular/core';
import axios from 'axios';
import { environment } from '../../environments/environment';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl;

  constructor() {
    this.setupAxiosInterceptor();
  }

  public async login(email: string, password: string):Promise<{success: boolean, message?: string, user?: User}> {
    try {
      const response = await axios.post(`${this.apiUrl}/auth/login`, {
        email,
        password,
        device_name: 'ionic-mobile'
      });

      if (response.data.success) {
        localStorage.setItem('hris_token', response.data.data.token);
        localStorage.setItem('hris_user', JSON.stringify(response.data.data.user));
        this.setupAxiosInterceptor();
        return { success: true, user: response.data.data.user };
      }
      return { success: false, message: response.data.message || 'Login failed' };
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Email atau password salah.';
      return { success: false, message: msg };
    }
  }

  public async logout(): Promise<void> {
    try {
      await axios.post(`${this.apiUrl}/auth/logout`);
    } catch (e) {
      // Ignore errors on logout
    } finally {
      localStorage.removeItem('hris_token');
      localStorage.removeItem('hris_user');
    }
  }

  public getToken(): string | null {
    return localStorage.getItem('hris_token');
  }

  public getUser(): User | null {
    const user = localStorage.getItem('hris_user');
    return user ? JSON.parse(user) : null;
  }

  public isLoggedIn(): boolean {
    return !!this.getToken();
  }

  public setupAxiosInterceptor() {
    axios.interceptors.request.use(config => {
      const token = this.getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      config.headers.Accept = 'application/json';
      return config;
    });
  }
}
