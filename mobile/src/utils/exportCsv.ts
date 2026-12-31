import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { TrackedItem } from '../types/api';

function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function exportItemsToCsv(items: TrackedItem[]): Promise<void> {
  const header = [
    'Name',
    'Category',
    'Expiry Date',
    'Status',
    'Days Left',
    'Repeat Cycle',
    'Price',
    'Currency',
    'Used',
    'Renewals Count',
    'Notes'
  ].join(',');

  const rows = items.map((item) =>
    [
      item.name,
      item.category,
      item.expiryDate,
      item.isUsed ? 'Used' : item.status,
      item.daysRemaining,
      item.repeatCycle,
      item.price ?? '',
      item.currency,
      item.isUsed ? 'Yes' : 'No',
      item.renewalHistoryCount,
      item.notes
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  const csvContent = [header, ...rows].join('\n');
  const fileUri = `${FileSystem.cacheDirectory ?? ''}usewise-backup-${new Date()
    .toISOString()
    .slice(0, 10)}.csv`;

  await FileSystem.writeAsStringAsync(fileUri, csvContent, {
    encoding: FileSystem.EncodingType.UTF8
  });

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    throw new Error('Sharing is not available on this device.');
  }

  await Sharing.shareAsync(fileUri, {
    mimeType: 'text/csv',
    dialogTitle: 'Export UseWise Backup (CSV)',
    UTI: 'public.comma-separated-values-text'
  });
}
