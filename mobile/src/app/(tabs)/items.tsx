import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CategoryArt } from '../../components/CategoryArt';
import { ItemCard, ItemGridCard } from '../../components/ItemCard';
import { ScalePressable } from '../../components/ui/Motion';
import { EmptyState, ErrorState, LoadingView } from '../../components/ui/States';
import { CATEGORY_OPTIONS } from '../../constants/item';
import { useTheme } from '../../context/ThemeContext';
import { fetchItems } from '../../services/item.service';
import { ItemCategory, ItemStatus, TrackedItem } from '../../types/api';

const EMPTY_ILLUSTRATION = require('../../../assets/images/empty-items.png');

type SortOption = {
  key: string;
  label: string;
  sortBy: 'expiryDate' | 'name' | 'price' | 'createdAt';
  sortOrder: 'asc' | 'desc';
};

const SORT_OPTIONS: SortOption[] = [
  { key: 'date-asc', label: 'Soonest', sortBy: 'expiryDate', sortOrder: 'asc' },
  { key: 'date-desc', label: 'Latest', sortBy: 'expiryDate', sortOrder: 'desc' },
  { key: 'name-asc', label: 'Name A–Z', sortBy: 'name', sortOrder: 'asc' },
  { key: 'price-desc', label: 'Price High', sortBy: 'price', sortOrder: 'desc' }
];

const STATUS_FILTERS: Array<{ value: ItemStatus | ''; label: string }> = [
  { value: '', label: 'All' },
  { value: 'expired', label: 'Expired' },
  { value: 'expiring_soon', label: 'Soon' },
  { value: 'safe', label: 'Safe' }
];

export default function ItemsScreen() {
  const { colors, isDark } = useTheme();
  const params = useLocalSearchParams<{ status?: ItemStatus }>();

  const [items, setItems] = useState<TrackedItem[]>([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState<ItemCategory | ''>('');
  const [status, setStatus] = useState<ItemStatus | ''>('');
  const [sortOption, setSortOption] = useState<SortOption>(SORT_OPTIONS[0]);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (params.status) {
      setStatus(params.status);
    }
  }, [params.status]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const load = useCallback(
    async (isRefresh = false) => {
      try {
        setError(null);
        if (isRefresh) setRefreshing(true);
        const res = await fetchItems({
          search: debouncedSearch,
          category,
          status,
          sortBy: sortOption.sortBy,
          sortOrder: sortOption.sortOrder
        });
        setItems(res.items);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load items.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [debouncedSearch, category, status, sortOption]
  );

  useFocusEffect(
    useCallback(() => {
      void load(false);
    }, [load])
  );

  const cycleSort = () => {
    const idx = SORT_OPTIONS.findIndex((o) => o.key === sortOption.key);
    setSortOption(SORT_OPTIONS[(idx + 1) % SORT_OPTIONS.length]);
  };

  const hasActiveFilters = Boolean(debouncedSearch || category || status);
  const expiredCount = items.filter((i) => i.status === 'expired').length;
  const soonCount = items.filter((i) => i.status === 'expiring_soon').length;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient
        colors={colors.heroGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <SafeAreaView edges={['top']}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerTitle}>All Items</Text>
              <Text style={styles.headerSub}>
                {items.length} shown
                {expiredCount > 0 ? ` · ${expiredCount} expired` : ''}
                {soonCount > 0 ? ` · ${soonCount} soon` : ''}
              </Text>
            </View>

            <View style={styles.viewToggle}>
              <Pressable
                onPress={() => setViewMode('list')}
                style={[
                  styles.toggleBtn,
                  viewMode === 'list' ? styles.toggleBtnActive : null
                ]}
                hitSlop={6}
              >
                <Ionicons
                  name="list"
                  size={17}
                  color={viewMode === 'list' ? colors.primaryDark : '#FFFFFF'}
                />
              </Pressable>
              <Pressable
                onPress={() => setViewMode('grid')}
                style={[
                  styles.toggleBtn,
                  viewMode === 'grid' ? styles.toggleBtnActive : null
                ]}
                hitSlop={6}
              >
                <Ionicons
                  name="grid"
                  size={16}
                  color={viewMode === 'grid' ? colors.primaryDark : '#FFFFFF'}
                />
              </Pressable>
            </View>
          </View>

          <View style={styles.searchRow}>
            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={18} color="#475569" />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search items or notes..."
                placeholderTextColor="#64748B"
                style={styles.searchInput}
              />
              {search ? (
                <Pressable onPress={() => setSearch('')} hitSlop={8}>
                  <Ionicons name="close-circle" size={18} color="#64748B" />
                </Pressable>
              ) : null}
            </View>

            <ScalePressable onPress={cycleSort} scaleTo={0.93} style={styles.sortBtn}>
              <Ionicons name="swap-vertical-outline" size={16} color="#FFFFFF" />
              <Text style={styles.sortText} numberOfLines={1}>
                {sortOption.label}
              </Text>
            </ScalePressable>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <View style={styles.filtersArea}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {STATUS_FILTERS.map((f) => {
            const active = status === f.value;
            return (
              <ScalePressable
                key={f.label}
                onPress={() => setStatus(f.value)}
                scaleTo={0.93}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border
                  }
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? colors.primaryText : colors.textSecondary }
                  ]}
                >
                  {f.label}
                </Text>
              </ScalePressable>
            );
          })}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRowLast}
        >
          <ScalePressable
            onPress={() => setCategory('')}
            scaleTo={0.94}
            style={[
              styles.chipArt,
              {
                backgroundColor: category === '' ? colors.primarySoft : colors.surface,
                borderColor: category === '' ? colors.primary : colors.border
              }
            ]}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: '800',
                color: category === '' ? colors.primary : colors.textSecondary
              }}
            >
              All Categories
            </Text>
          </ScalePressable>

          {CATEGORY_OPTIONS.map((c) => {
            const active = category === c.value;
            return (
              <ScalePressable
                key={c.value}
                onPress={() => setCategory(active ? '' : c.value)}
                scaleTo={0.94}
                style={[
                  styles.chipArt,
                  {
                    backgroundColor: active
                      ? isDark
                        ? c.softDark
                        : c.softLight
                      : colors.surface,
                    borderColor: active ? c.color : colors.border
                  }
                ]}
              >
                <CategoryArt category={c.value} size={22} rounded={7} />
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '700',
                    color: active ? c.color : colors.textSecondary
                  }}
                >
                  {c.label}
                </Text>
              </ScalePressable>
            );
          })}
        </ScrollView>
      </View>

      {loading ? (
        <LoadingView message="Loading items..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load(false)} />
      ) : (
        <FlatList
          key={viewMode}
          data={items}
          numColumns={viewMode === 'grid' ? 2 : 1}
          columnWrapperStyle={viewMode === 'grid' ? { gap: 12 } : undefined}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void load(true)}
              tintColor={colors.primary}
            />
          }
          renderItem={({ item, index }) =>
            viewMode === 'grid' ? (
              <ItemGridCard
                item={item}
                index={index}
                onPress={() => router.push(`/item/${item.id}`)}
              />
            ) : (
              <ItemCard
                item={item}
                index={index}
                onPress={() => router.push(`/item/${item.id}`)}
              />
            )
          }
          ListEmptyComponent={
            <EmptyState
              icon={hasActiveFilters ? 'search-outline' : 'sparkles-outline'}
              image={hasActiveFilters ? undefined : EMPTY_ILLUSTRATION}
              title={hasActiveFilters ? 'No matching items' : 'Your list is empty'}
              message={
                hasActiveFilters
                  ? 'Try clearing your search or switching filters.'
                  : 'Tap the glowing + button below to add your first expiry or renewal date.'
              }
              actionLabel={hasActiveFilters ? 'Clear Filters' : 'Add Item'}
              onAction={() => {
                if (hasActiveFilters) {
                  setSearch('');
                  setCategory('');
                  setStatus('');
                } else {
                  router.push('/(tabs)/add');
                }
              }}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  headerGradient: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 12
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '800'
  },
  headerSub: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 1
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    padding: 3
  },
  toggleBtn: {
    width: 34,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center'
  },
  toggleBtnActive: {
    backgroundColor: '#FFFFFF'
  },
  searchRow: {
    flexDirection: 'row',
    gap: 8
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
    paddingVertical: 6
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 44,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.32)'
  },
  sortText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800'
  },
  filtersArea: {
    paddingTop: 12,
    paddingHorizontal: 16
  },
  chipRow: {
    gap: 8,
    paddingBottom: 8
  },
  chipRowLast: {
    gap: 8,
    paddingBottom: 4,
    paddingRight: 10
  },
  chip: {
    paddingHorizontal: 15,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: '800'
  },
  chipArt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 115
  }
});
