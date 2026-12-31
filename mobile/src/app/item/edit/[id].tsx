import React, { useCallback, useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ItemForm } from '../../../components/ItemForm';
import { ErrorState, LoadingView } from '../../../components/ui/States';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../context/ThemeContext';
import { fetchItemById, updateItem } from '../../../services/item.service';
import { scheduleItemReminders } from '../../../services/notifications';
import { ItemInput, TrackedItem } from '../../../types/api';

export default function EditItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { user } = useAuth();

  const [item, setItem] = useState<TrackedItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      setError(null);
      const data = await fetchItemById(id);
      setItem(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load item.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleUpdate = async (values: ItemInput) => {
    if (!id) return;
    setSubmitting(true);
    try {
      const updated = await updateItem(id, values);
      if (user) {
        await scheduleItemReminders(updated, user.preferences, true);
      }
      router.back();
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingView message="Loading item..." />;
  }

  if (error || !item) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center' }}>
        <ErrorState message={error ?? 'Item not found.'} onRetry={() => void load()} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <ItemForm
        initialValues={{
          name: item.name,
          category: item.category,
          expiryDate: item.expiryDate,
          notes: item.notes,
          photo: item.photo ?? null,
          price: item.price,
          currency: item.currency,
          repeatCycle: item.repeatCycle,
          reminderDays: item.reminderDays,
          notificationsEnabled: item.notificationsEnabled
        }}
        submitLabel="Save Changes"
        submitting={submitting}
        isEdit
        onSubmit={handleUpdate}
      />
    </KeyboardAvoidingView>
  );
}
