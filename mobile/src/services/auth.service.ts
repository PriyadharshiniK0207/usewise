import { AuthResponse, User } from '../types/api';
import { apiRequest } from './api';
import { clearTokens, getStoredTokens, saveTokens } from './authStorage';

export async function register(input: {
  name: string;
  email: string;
  password: string;
}): Promise<User> {
  const data = await apiRequest<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: input,
    auth: false
  });
  await saveTokens({
    accessToken: data.accessToken,
    refreshToken: data.refreshToken
  });
  return data.user;
}

export async function login(input: { email: string; password: string }): Promise<User> {
  const data = await apiRequest<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: input,
    auth: false
  });
  await saveTokens({
    accessToken: data.accessToken,
    refreshToken: data.refreshToken
  });
  return data.user;
}

export async function logout(): Promise<void> {
  try {
    const tokens = await getStoredTokens();
    if (tokens?.refreshToken) {
      await apiRequest<{ message: string }>('/api/auth/logout', {
        method: 'POST',
        body: { refreshToken: tokens.refreshToken },
        auth: false
      });
    }
  } finally {
    await clearTokens();
  }
}

export async function forgotPassword(email: string): Promise<string> {
  const data = await apiRequest<{ message: string }>('/api/auth/forgot-password', {
    method: 'POST',
    body: { email },
    auth: false
  });
  return data.message;
}
