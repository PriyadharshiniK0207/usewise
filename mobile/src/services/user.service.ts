import { AuthResponse, ThemeOption, User } from '../types/api';
import { apiRequest } from './api';
import { clearTokens, saveTokens } from './authStorage';

export async function fetchMe(): Promise<User> {
  const data = await apiRequest<{ user: User }>('/api/users/me');
  return data.user;
}

export async function updateMe(input: {
  name?: string;
  preferences?: {
    theme?: ThemeOption;
    notificationHour?: number;
    notificationMinute?: number;
    defaultReminderDays?: number[];
  };
}): Promise<User> {
  const data = await apiRequest<{ user: User }>('/api/users/me', {
    method: 'PATCH',
    body: input
  });
  return data.user;
}

export async function changePassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<User> {
  const data = await apiRequest<AuthResponse>('/api/users/me/password', {
    method: 'PATCH',
    body: input
  });
  await saveTokens({
    accessToken: data.accessToken,
    refreshToken: data.refreshToken
  });
  return data.user;
}

export async function deleteAccount(password: string): Promise<void> {
  await apiRequest<{ message: string }>('/api/users/me', {
    method: 'DELETE',
    body: { password }
  });
  await clearTokens();
}
