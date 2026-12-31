import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { TrackedItem, UserPreferences } from '../types/api';
import { parseDateStringLocal } from '../utils/dates';

const CHANNEL_ID = 'usewise-reminders';
const STORAGE_KEY = 'usewise.notificationMap.v1';

type NotificationMap = Record<string, string[]>;

try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false
    })
  });
} catch {
  // Handled gracefully if runtime environment restricts notification handler setup
}

async function loadMap(): Promise<NotificationMap> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as NotificationMap) : {};
  } catch {
    return {};
  }
}

async function saveMap(map: NotificationMap): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Non-fatal
  }
}

export async function ensureNotificationSetup(requestPermission = false): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Expiry Reminders',
      description: 'Reminders before your tracked items expire or renew',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 200, 120, 200],
      lightColor: '#0F766E'
    }).catch(() => undefined);
  }

  const current = await Notifications.getPermissionsAsync();
  if (current.granted || current.status === 'granted') return true;
  if (!requestPermission) return false;

  const requested = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: true, allowSound: true }
  });
  return requested.granted || requested.status === 'granted';
}

function buildReminderBody(item: TrackedItem, daysBefore: number): { title: string; body: string } {
  if (daysBefore === 0) {
    return {
      title: `${item.name} expires today`,
      body: `Category: ${item.category}. Open UseWise to mark it renewed or update it.`
    };
  }
  if (daysBefore === 1) {
    return {
      title: `${item.name} expires tomorrow`,
      body: `Only 1 day left for your ${item.category.toLowerCase()} item.`
    };
  }
  return {
    title: `${item.name} expires in ${daysBefore} days`,
    body: `Reminder for your ${item.category.toLowerCase()} item (${item.expiryDate}).`
  };
}

export async function cancelItemReminders(itemId: string): Promise<void> {
  const map = await loadMap();
  const existingIds = map[itemId] ?? [];
  await Promise.all(
    existingIds.map((id) =>
      Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined)
    )
  );
  delete map[itemId];
  await saveMap(map);
}

export async function scheduleItemReminders(
  item: TrackedItem,
  preferences: Pick<UserPreferences, 'notificationHour' | 'notificationMinute'>,
  requestPermission = false
): Promise<number> {
  await cancelItemReminders(item.id);
  if (!item.notificationsEnabled || item.reminderDays.length === 0) return 0;

  const granted = await ensureNotificationSetup(requestPermission);
  if (!granted) return 0;

  const map = await loadMap();
  const scheduledIds: string[] = [];
  const now = Date.now();

  for (const daysBefore of item.reminderDays) {
    const triggerDate = parseDateStringLocal(item.expiryDate);
    triggerDate.setDate(triggerDate.getDate() - daysBefore);
    triggerDate.setHours(preferences.notificationHour, preferences.notificationMinute, 0, 0);

    // Skip reminders already in the past
    if (triggerDate.getTime() <= now + 10_000) continue;

    const { title, body } = buildReminderBody(item, daysBefore);
    try {
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: { itemId: item.id },
          sound: 'default'
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
          ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {})
        }
      });
      scheduledIds.push(id);
    } catch {
      // Continue scheduling remaining dates even if one fails
    }
  }

  if (scheduledIds.length > 0) {
    map[item.id] = scheduledIds;
    await saveMap(map);
  }
  return scheduledIds.length;
}

export async function syncAllReminders(
  items: TrackedItem[],
  preferences: Pick<UserPreferences, 'notificationHour' | 'notificationMinute'>
): Promise<void> {
  try {
    const granted = await ensureNotificationSetup(false);
    if (!granted) return;

    await Notifications.cancelAllScheduledNotificationsAsync();
    await saveMap({});

    for (const item of items) {
      if (item.notificationsEnabled && item.daysRemaining >= 0) {
        await scheduleItemReminders(item, preferences, false);
      }
    }
  } catch {
    // Non-fatal
  }
}

export async function cancelAllReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => undefined);
  await AsyncStorage.removeItem(STORAGE_KEY).catch(() => undefined);
}

export async function sendTestNotification(): Promise<{ ok: boolean; error?: string }> {
  try {
    const granted = await ensureNotificationSetup(true);
    if (!granted) {
      return {
        ok: false,
        error:
          'Notifications are turned off for this app. Open Android Settings → Apps → Expo Go → Notifications and turn them ON.'
      };
    }

    const triggerDate = new Date(Date.now() + 3000);
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'UseWise reminder test',
        body: 'Alerts are working! You will get timely notifications before items expire.',
        sound: 'default'
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {})
      }
    });
    return { ok: true };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to schedule notification on this device.';
    return {
      ok: false,
      error: message
    };
  }
}
