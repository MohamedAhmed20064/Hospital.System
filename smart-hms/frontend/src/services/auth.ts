import api from './api';

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData extends LoginData {
  phone: string;
  role?: string;
}

export interface AuthResponse {
  success: boolean;
  user: {
    id: string;
    email: string;
    role: string;
    createdAt: string;
  };
  token: string;
}

export interface OtpResponse {
  success: boolean;
  message: string;
}

export const authService = {
  async login(data: LoginData): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/login', data);
    return res.data;
  },

  async googleLogin(credential: string): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/google-login', { credential });
    return res.data;
  },

  async register(data: RegisterData): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/register', data);
    return res.data;
  },

  async sendOtp(phone: string): Promise<OtpResponse> {
    const res = await api.post<OtpResponse>('/auth/send-otp', { phone });
    return res.data;
  },

  async verifyOtp(phone: string, otp: string): Promise<OtpResponse> {
    const res = await api.post<OtpResponse>('/auth/verify-otp', { phone, otp });
    return res.data;
  },

  async getMe() {
    const res = await api.get('/auth/me');
    return res.data;
  },
};
