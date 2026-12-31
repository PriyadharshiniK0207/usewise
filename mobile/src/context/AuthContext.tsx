import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as authService from '../services/auth.service';
import { clearTokens, getStoredTokens } from '../services/authStorage';
import { setOnSessionExpired } from '../services/api';
import { fetchItems } from '../services/item.service';
import { cancelAllReminders, syncAllReminders } from '../services/notifications';
import * as userService from '../services/user.service';
import { ThemeOption, User } from '../types/api';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  themePreference: ThemeOption;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setUser: (user: User) => void;
  updatePreferences: (preferences: {
    theme?: ThemeOption;
    notificationHour?: number;
    notificationMinute?: number;
    defaultReminderDays?: number[];
  }) => Promise<User>;
  deleteAccount: (password: string) => Promise<void>;
  resyncReminders: (nextUser?: User) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const resyncReminders = useCallback(
    async (targetUser?: User) => {
      const activeUser = targetUser ?? user;
      if (!activeUser) return;
      try {
        const res = await fetchItems({ limit: 100 });
        await syncAllReminders(res.items, activeUser.preferences);
      } catch {
        // Non-fatal: reminders will sync next time user loads items or changes settings
      }
    },
    [user]
  );

  useEffect(() => {
    setOnSessionExpired(() => {
      void cancelAllReminders();
      setUserState(null);
    });
    return () => setOnSessionExpired(null);
  }, []);

  useEffect(() => {
    let mounted = true;
    async function startFreshOnLogin() {
      try {
        // Always open on the Login screen first on every fresh launch / reload
        await clearTokens();
      } finally {
        if (mounted) {
          setUserState(null);
          setIsLoading(false);
        }
      }
    }
    void startFreshOnLogin();
    return () => {
      mounted = false;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const loggedInUser = await authService.login({ email, password });
    setUserState(loggedInUser);
    void resyncReminders(loggedInUser);
  }, [resyncReminders]);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    const newUser = await authService.register({ name, email, password });
    setUserState(newUser);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      await cancelAllReminders();
      setUserState(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const me = await userService.fetchMe();
    setUserState(me);
  }, []);

  const setUser = useCallback((nextUser: User) => {
    setUserState(nextUser);
  }, []);

  const updatePreferences = useCallback(
    async (preferences: {
      theme?: ThemeOption;
      notificationHour?: number;
      notificationMinute?: number;
      defaultReminderDays?: number[];
    }) => {
      const updated = await userService.updateMe({ preferences });
      setUserState(updated);
      if (
        preferences.notificationHour !== undefined ||
        preferences.notificationMinute !== undefined
      ) {
        void resyncReminders(updated);
      }
      return updated;
    },
    [resyncReminders]
  );

  const deleteAccount = useCallback(async (password: string) => {
    await userService.deleteAccount(password);
    await cancelAllReminders();
    setUserState(null);
  }, []);

  const themePreference: ThemeOption = user?.preferences.theme ?? 'system';

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        themePreference,
        signIn,
        signUp,
        signOut,
        refreshUser,
        setUser,
        updatePreferences,
        deleteAccount,
        resyncReminders
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return ctx;
}
