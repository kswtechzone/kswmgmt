'use client';

import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth-store';
import * as authApi from '@/features/auth/services/auth-api';
import type { LoginInput, RegisterInput, VerifyOtpInput, ForgotPasswordInput, ResetPasswordInput } from '@/features/auth/validation/auth-schema';

export function useAuth() {
  const { user, isAuthenticated, isLoading, login, logout, setLoading } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: (data: LoginInput) => authApi.login(data.email, data.password),
    onSuccess: (response) => {
      const token = response?.data?.token ?? response?.token ?? response?.data?.access_token;
      const userData = response?.data?.user ?? response?.user;
      if (token && userData) {
        login(userData, token);
      }
    },
  });

  const registerMutation = useMutation({
    mutationFn: (data: RegisterInput) => authApi.register(data),
  });

  const verifyOtpMutation = useMutation({
    mutationFn: (data: VerifyOtpInput & { userId: string }) => authApi.verifyOtp(data.userId, data.code),
  });

  const forgotPasswordMutation = useMutation({
    mutationFn: (data: ForgotPasswordInput) => authApi.forgotPassword(data.email),
  });

  const resetPasswordMutation = useMutation({
    mutationFn: (data: ResetPasswordInput) => authApi.resetPassword(data.token, data.password),
  });

  const logoutMutation = useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: () => {
      logout();
    },
    onError: () => {
      logout();
    },
  });

  const checkAuth = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setLoading(false);
        return;
      }
      const response = await authApi.getProfile();
      const userData = response?.data?.data ?? response?.data?.user ?? response?.data;
      if (userData) {
        login(userData, token);
      }
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    verifyOtp: verifyOtpMutation.mutateAsync,
    forgotPassword: forgotPasswordMutation.mutateAsync,
    resetPassword: resetPasswordMutation.mutateAsync,
    logout: logoutMutation.mutateAsync,
    checkAuth,
    isLoginLoading: loginMutation.isPending,
    isRegisterLoading: registerMutation.isPending,
    isVerifyOtpLoading: verifyOtpMutation.isPending,
    isForgotPasswordLoading: forgotPasswordMutation.isPending,
    isResetPasswordLoading: resetPasswordMutation.isPending,
    isLogoutLoading: logoutMutation.isPending,
    loginError: loginMutation.error,
    registerError: registerMutation.error,
    verifyOtpError: verifyOtpMutation.error,
    forgotPasswordError: forgotPasswordMutation.error,
    resetPasswordError: resetPasswordMutation.error,
    loginData: loginMutation.data,
    registerData: registerMutation.data,
    verifyOtpData: verifyOtpMutation.data,
    forgotPasswordData: forgotPasswordMutation.data,
    resetPasswordData: resetPasswordMutation.data,
  };
}
