import mongoose, { FilterQuery } from 'mongoose';
import {
  DEFAULT_CURRENCY,
  ITEM_CATEGORIES,
  ItemCategory,
  ItemStatus,
  MAX_RENEWAL_HISTORY_ENTRIES,
  RepeatCycle
} from '../constants/item';
import { IItem, IRenewalEntry, Item } from '../models/Item';
import { User } from '../models/User';
import { ApiError } from '../utils/apiError';
import {
  advanceExpiryDate,
  computeItemStatus,
  formatDateOnlyUtc,
  getDaysRemaining,
  parseDateOnlyToUtc,
  resolveTodayUtc
} from '../utils/dates';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializeRenewalEntry(entry: IRenewalEntry) {
  return {
    id: entry._id.toString(),
    previousExpiryDate: formatDateOnlyUtc(entry.previousExpiryDate),
    newExpiryDate: formatDateOnlyUtc(entry.newExpiryDate),
    renewedAt: entry.renewedAt,
    pricePaid: entry.pricePaid,
    note: entry.note
  };
}

export function serializeItem(item: IItem, todayUtc: Date, includePhoto = false) {
  const daysRemaining = getDaysRemaining(item.expiryDate, todayUtc);
  const status = computeItemStatus(item.expiryDate, todayUtc);

  return {
    id: item._id.toString(),
    name: item.name,
    category: item.category,
    expiryDate: formatDateOnlyUtc(item.expiryDate),
    daysRemaining,
    status,
    notes: item.notes,
    hasPhoto: Boolean(item.photo),
    ...(includePhoto ? { photo: item.photo } : {}),
    price: item.price,
    currency: item.currency,
    repeatCycle: item.repeatCycle,
    reminderDays: [...item.reminderDays],
    notificationsEnabled: item.notificationsEnabled,
    isUsed: Boolean(item.isUsed),
    usedAt: item.usedAt ?? null,
    renewalHistoryCount: item.renewalHistory.length,
    ...(includePhoto ? { renewalHistory: item.renewalHistory.map(serializeRenewalEntry) } : {}),
    createdAt: item.createdAt,
    updatedAt: item.updatedAt
  };
}

export async function getDashboard(userId: string, options: { today?: string; limit: number }) {
  const todayUtc = resolveTodayUtc(options.today);
  const items = await Item.find({ userId: new mongoose.Types.ObjectId(userId) })
    .sort({ expiryDate: 1 })
    .lean<IItem[]>();

  const activeItems = items.filter((item) => !item.isUsed);
  const usedItems = items.filter((item) => item.isUsed);

  let safe = 0;
  let expiringSoon = 0;
  let expired = 0;
  let savedAmount = 0;
  let wastedAmount = 0;
  let usedBeforeExpiryCount = 0;
  const byCategory: Record<ItemCategory, number> = {
    Food: 0,
    Medicine: 0,
    Skincare: 0,
    Documents: 0,
    Insurance: 0,
    Subscription: 0,
    Bills: 0,
    Warranty: 0,
    Vehicle: 0,
    Fitness: 0,
    Education: 0,
    Other: 0
  };

  for (const item of activeItems) {
    const status = computeItemStatus(item.expiryDate, todayUtc);
    if (status === 'safe') safe += 1;
    else if (status === 'expiring_soon') expiringSoon += 1;
    else {
      expired += 1;
      if (item.price !== null && item.price > 0) wastedAmount += item.price;
    }

    if (ITEM_CATEGORIES.includes(item.category)) {
      byCategory[item.category] += 1;
    }
  }

  for (const item of usedItems) {
    const usedOn = item.usedAt ?? todayUtc;
    const usedUtc = new Date(
      Date.UTC(usedOn.getUTCFullYear(), usedOn.getUTCMonth(), usedOn.getUTCDate())
    );
    if (usedUtc.getTime() <= item.expiryDate.getTime()) {
      usedBeforeExpiryCount += 1;
      if (item.price !== null && item.price > 0) savedAmount += item.price;
    }
  }

  // Upcoming active items sorted by soonest expiry date
  const upcoming = activeItems
    .slice(0, options.limit)
    .map((item) => serializeItem(item, todayUtc, false));

  return {
    today: formatDateOnlyUtc(todayUtc),
    counts: {
      total: activeItems.length,
      safe,
      expiringSoon,
      expired,
      used: usedItems.length
    },
    savings: {
      usedCount: usedItems.length,
      usedBeforeExpiryCount,
      savedAmount: Math.round(savedAmount * 100) / 100,
      wastedAmount: Math.round(wastedAmount * 100) / 100
    },
    byCategory,
    upcoming
  };
}

export async function listItems(
  userId: string,
  options: {
    search?: string;
    category?: ItemCategory;
    status?: ItemStatus;
    sortBy: 'expiryDate' | 'name' | 'price' | 'createdAt';
    sortOrder: 'asc' | 'desc';
    page: number;
    limit: number;
    today?: string;
  }
) {
  const todayUtc = resolveTodayUtc(options.today);
  const filter: FilterQuery<IItem> = {
    userId: new mongoose.Types.ObjectId(userId)
  };

  if (options.category) {
    filter.category = options.category;
  }

  if (options.search) {
    const regex = new RegExp(escapeRegex(options.search), 'i');
    filter.$or = [{ name: regex }, { notes: regex }, { category: regex }];
  }

  // Filter by computed status directly using calendar day bounds so pagination stays accurate
  if (options.status) {
    const plus8Days = new Date(todayUtc.getTime() + 8 * 86_400_000);
    if (options.status === 'expired') {
      filter.expiryDate = { $lt: todayUtc };
    } else if (options.status === 'expiring_soon') {
      filter.expiryDate = { $gte: todayUtc, $lt: plus8Days };
    } else {
      filter.expiryDate = { $gte: plus8Days };
    }
  }

  const direction = options.sortOrder === 'desc' ? -1 : 1;
  const sort: Record<string, 1 | -1> = { [options.sortBy]: direction };
  if (options.sortBy !== 'expiryDate') {
    sort.expiryDate = 1;
  }

  const skip = (options.page - 1) * options.limit;

  // Exclude raw photo bytes from list queries while still detecting hasPhoto in projection
  const [total, rawItems] = await Promise.all([
    Item.countDocuments(filter),
    Item.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(options.limit)
      .select({
        name: 1,
        category: 1,
        expiryDate: 1,
        notes: 1,
        price: 1,
        currency: 1,
        repeatCycle: 1,
        reminderDays: 1,
        notificationsEnabled: 1,
        isUsed: 1,
        usedAt: 1,
        renewalHistory: 1,
        createdAt: 1,
        updatedAt: 1,
        hasPhoto: { $cond: [{ $ifNull: ['$photo', false] }, true, false] }
      })
      .lean<(IItem & { hasPhoto?: boolean })[]>()
  ]);

  const items = rawItems.map((item) => {
    const serialized = serializeItem(item, todayUtc, false);
    return { ...serialized, hasPhoto: Boolean(item.hasPhoto) };
  });

  return {
    today: formatDateOnlyUtc(todayUtc),
    items,
    pagination: {
      page: options.page,
      limit: options.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / options.limit))
    }
  };
}

export async function createItem(
  userId: string,
  input: {
    name: string;
    category: ItemCategory;
    expiryDate: string;
    notes: string;
    photo?: string | null;
    price?: number | null;
    currency?: string;
    repeatCycle: RepeatCycle;
    reminderDays?: number[];
    notificationsEnabled: boolean;
    today?: string;
  }
) {
  const user = await User.findById(userId).select('preferences.defaultReminderDays').lean();
  const defaultReminderDays = user?.preferences?.defaultReminderDays ?? [30, 7, 1, 0];

  const item = await Item.create({
    userId: new mongoose.Types.ObjectId(userId),
    name: input.name,
    category: input.category,
    expiryDate: parseDateOnlyToUtc(input.expiryDate),
    notes: input.notes,
    photo: input.photo ?? null,
    price: input.price ?? null,
    currency: input.currency ?? DEFAULT_CURRENCY,
    repeatCycle: input.repeatCycle,
    reminderDays: input.reminderDays ?? [...defaultReminderDays],
    notificationsEnabled: input.notificationsEnabled
  });

  const todayUtc = resolveTodayUtc(input.today);
  return serializeItem(item, todayUtc, true);
}

export async function getItemById(userId: string, itemId: string, today?: string) {
  const item = await Item.findOne({
    _id: new mongoose.Types.ObjectId(itemId),
    userId: new mongoose.Types.ObjectId(userId)
  });

  if (!item) {
    throw ApiError.notFound('Item not found.');
  }

  const todayUtc = resolveTodayUtc(today);
  return serializeItem(item, todayUtc, true);
}

export async function updateItem(
  userId: string,
  itemId: string,
  updates: {
    name?: string;
    category?: ItemCategory;
    expiryDate?: string;
    notes?: string;
    photo?: string | null;
    price?: number | null;
    currency?: string;
    repeatCycle?: RepeatCycle;
    reminderDays?: number[];
    notificationsEnabled?: boolean;
    today?: string;
  }
) {
  const item = await Item.findOne({
    _id: new mongoose.Types.ObjectId(itemId),
    userId: new mongoose.Types.ObjectId(userId)
  });

  if (!item) {
    throw ApiError.notFound('Item not found.');
  }

  if (updates.name !== undefined) item.name = updates.name;
  if (updates.category !== undefined) item.category = updates.category;
  if (updates.expiryDate !== undefined) item.expiryDate = parseDateOnlyToUtc(updates.expiryDate);
  if (updates.notes !== undefined) item.notes = updates.notes;
  if (updates.photo !== undefined) item.photo = updates.photo;
  if (updates.price !== undefined) item.price = updates.price;
  if (updates.currency !== undefined) item.currency = updates.currency;
  if (updates.repeatCycle !== undefined) item.repeatCycle = updates.repeatCycle;
  if (updates.reminderDays !== undefined) item.reminderDays = updates.reminderDays;
  if (updates.notificationsEnabled !== undefined) {
    item.notificationsEnabled = updates.notificationsEnabled;
  }

  await item.save();
  const todayUtc = resolveTodayUtc(updates.today);
  return serializeItem(item, todayUtc, true);
}

export async function deleteItem(userId: string, itemId: string): Promise<{ deletedId: string }> {
  const deleted = await Item.findOneAndDelete({
    _id: new mongoose.Types.ObjectId(itemId),
    userId: new mongoose.Types.ObjectId(userId)
  });

  if (!deleted) {
    throw ApiError.notFound('Item not found.');
  }

  return { deletedId: deleted._id.toString() };
}

export async function renewItem(
  userId: string,
  itemId: string,
  input: {
    newExpiryDate?: string;
    pricePaid?: number | null;
    note: string;
    today?: string;
  }
) {
  const item = await Item.findOne({
    _id: new mongoose.Types.ObjectId(itemId),
    userId: new mongoose.Types.ObjectId(userId)
  });

  if (!item) {
    throw ApiError.notFound('Item not found.');
  }

  const previousExpiryDate = item.expiryDate;
  let nextExpiryDate: Date;

  if (input.newExpiryDate) {
    nextExpiryDate = parseDateOnlyToUtc(input.newExpiryDate);
  } else if (item.repeatCycle === 'monthly' || item.repeatCycle === 'yearly') {
    nextExpiryDate = advanceExpiryDate(previousExpiryDate, item.repeatCycle);
  } else {
    throw ApiError.badRequest(
      'This item has no repeat cycle. Please select the new expiry date to renew it.',
      undefined,
      'NEW_EXPIRY_DATE_REQUIRED'
    );
  }

  item.expiryDate = nextExpiryDate;
  item.renewalHistory.unshift({
    _id: new mongoose.Types.ObjectId(),
    previousExpiryDate,
    newExpiryDate: nextExpiryDate,
    renewedAt: new Date(),
    pricePaid: input.pricePaid !== undefined ? input.pricePaid : item.price,
    note: input.note
  });

  if (item.renewalHistory.length > MAX_RENEWAL_HISTORY_ENTRIES) {
    item.renewalHistory = item.renewalHistory.slice(0, MAX_RENEWAL_HISTORY_ENTRIES);
  }

  await item.save();
  const todayUtc = resolveTodayUtc(input.today);
  return serializeItem(item, todayUtc, true);
}

export async function getItemHistory(userId: string, itemId: string) {
  const item = await Item.findOne({
    _id: new mongoose.Types.ObjectId(itemId),
    userId: new mongoose.Types.ObjectId(userId)
  })
    .select('renewalHistory')
    .lean<Pick<IItem, 'renewalHistory'>>();

  if (!item) {
    throw ApiError.notFound('Item not found.');
  }

  return item.renewalHistory.map(serializeRenewalEntry);
}

export async function markItemUsed(userId: string, itemId: string, today?: string) {
  const item = await Item.findOne({
    _id: new mongoose.Types.ObjectId(itemId),
    userId: new mongoose.Types.ObjectId(userId)
  });

  if (!item) {
    throw ApiError.notFound('Item not found.');
  }

  item.isUsed = !item.isUsed;
  item.usedAt = item.isUsed ? new Date() : null;
  await item.save();

  const todayUtc = resolveTodayUtc(today);
  return serializeItem(item, todayUtc, true);
}
