import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ItemForm } from '../../components/ItemForm';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { createItem } from '../../services/item.service';
import { scheduleItemReminders } from '../../services/notifications';
import { ItemCategory, ItemInput } from '../../types/api';

export default function AddItemScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const params = useLocalSearchParams<{
    presetCategory?: ItemCategory;
    presetName?: string;
    presetExpiry?: string;
  }>();
  const [submitting, setSubmitting] = useState(false);
  const [formKey, setFormKey] = useState(0);

  const handleCreate = async (values: ItemInput) => {
    setSubmitting(true);
    try {
      const created = await createItem(values);
      if (user && created.notificationsEnabled) {
        await scheduleItemReminders(created, user.preferences, true);
      }
      setFormKey((k) => k + 1);
      router.push(`/item/${created.id}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <ItemForm
        key={`${formKey}-${params.presetCategory ?? ''}-${params.presetName ?? ''}-${params.presetExpiry ?? ''}`}
        initialValues={{
          ...(params.presetCategory ? { category: params.presetCategory } : {}),
          ...(params.presetName ? { name: params.presetName } : {}),
          ...(params.presetExpiry ? { expiryDate: params.presetExpiry } : {})
        }}
        scannerSummary={
          params.presetExpiry && params.presetName
            ? `"${params.presetName}" (${params.presetCategory ?? 'Food'}) · Expiry Date set to ${params.presetExpiry}`
            : params.presetExpiry
              ? `Expiry Date set to ${params.presetExpiry} — scroll down to Expiry / Renewal Date to verify.`
              : params.presetName
                ? `Product "${params.presetName}" (${params.presetCategory ?? 'Food'}) filled! Scroll down to pick its Expiry Date.`
                : undefined
        }
        defaultReminderDays={user?.preferences.defaultReminderDays ?? [30, 7, 1, 0]}
        submitLabel="Save Item & Set Reminders"
        submitting={submitting}
        isEdit={false}
        onSubmit={handleCreate}
      />
    </KeyboardAvoidingView>
  );
}
