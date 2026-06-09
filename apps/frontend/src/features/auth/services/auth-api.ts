import api from '@/lib/api';
import type { RegisterInput } from '../validation/auth-schema';

export async function login(email: string, password: string) {
  const response = await api.post('/api/auth/login', { email, password });
  return response.data;
}

export async function register(data: RegisterInput) {
  const response = await api.post('/api/auth/register', {
    name: data.name,
    email: data.email,
    password: data.password,
  });
  return response.data;
}

export async function verifyOtp(userId: string, code: string) {
  const response = await api.post('/api/auth/verify-otp', { userId, code });
  return response.data;
}

export async function forgotPassword(email: string) {
  const response = await api.post('/api/auth/forgot-password', { email });
  return response.data;
}

export async function resetPassword(token: string, password: string) {
  const response = await api.post('/api/auth/reset-password', { token, password });
  return response.data;
}

export async function refreshToken() {
  const response = await api.post('/api/auth/refresh');
  return response.data;
}

export async function getProfile() {
  const response = await api.get('/api/auth/profile');
  return response.data;
}

export async function logout() {
  const response = await api.post('/api/auth/logout');
  return response.data;
}
