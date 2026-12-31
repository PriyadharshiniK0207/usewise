import {
  DashboardData,
  ItemCategory,
  ItemInput,
  ItemListResponse,
  ItemStatus,
  TrackedItem
} from '../types/api';
import { getLocalTodayString } from '../utils/dates';
import { apiRequest } from './api';

export async function fetchDashboard(limit = 10): Promise<DashboardData> {
  const today = getLocalTodayString();
  return apiRequest<DashboardData>(`/api/items/dashboard?today=${today}&limit=${limit}`);
}

export interface ListItemsParams {
  search?: string;
  category?: ItemCategory | '';
  status?: ItemStatus | '';
  sortBy?: 'expiryDate' | 'name' | 'price' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export async function fetchItems(params: ListItemsParams = {}): Promise<ItemListResponse> {
  const query = new URLSearchParams();
  query.set('today', getLocalTodayString());
  if (params.search?.trim()) query.set('search', params.search.trim());
  if (params.category) query.set('category', params.category);
  if (params.status) query.set('status', params.status);
  if (params.sortBy) query.set('sortBy', params.sortBy);
  if (params.sortOrder) query.set('sortOrder', params.sortOrder);
  query.set('page', String(params.page ?? 1));
  query.set('limit', String(params.limit ?? 100));

  return apiRequest<ItemListResponse>(`/api/items?${query.toString()}`);
}

export async function fetchItemById(id: string): Promise<TrackedItem> {
  const today = getLocalTodayString();
  const data = await apiRequest<{ item: TrackedItem }>(`/api/items/${id}?today=${today}`);
  return data.item;
}

export async function createItem(input: ItemInput): Promise<TrackedItem> {
  const data = await apiRequest<{ item: TrackedItem }>('/api/items', {
    method: 'POST',
    body: { ...input, today: getLocalTodayString() }
  });
  return data.item;
}

export async function updateItem(id: string, input: Partial<ItemInput>): Promise<TrackedItem> {
  const data = await apiRequest<{ item: TrackedItem }>(`/api/items/${id}`, {
    method: 'PATCH',
    body: { ...input, today: getLocalTodayString() }
  });
  return data.item;
}

export async function deleteItem(id: string): Promise<void> {
  await apiRequest<{ deletedId: string }>(`/api/items/${id}`, {
    method: 'DELETE'
  });
}

export async function renewItem(
  id: string,
  input: { newExpiryDate?: string; pricePaid?: number | null; note?: string }
): Promise<TrackedItem> {
  const data = await apiRequest<{ item: TrackedItem }>(`/api/items/${id}/renew`, {
    method: 'POST',
    body: { ...input, today: getLocalTodayString() }
  });
  return data.item;
}

export async function toggleItemUsed(id: string): Promise<TrackedItem> {
  const data = await apiRequest<{ item: TrackedItem }>(`/api/items/${id}/use`, {
    method: 'POST',
    body: { today: getLocalTodayString() }
  });
  return data.item;
}
