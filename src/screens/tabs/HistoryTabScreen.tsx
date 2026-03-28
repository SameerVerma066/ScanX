import type { CompositeNavigationProp } from '@react-navigation/native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SkeletonBlock } from '@/components/common/SkeletonBlock';
import {
  listHistoryScans,
  setHistoryCategory,
  setHistoryQuery,
  setHistorySort,
  type HistoryCategory,
  type HistorySort,
  type StoredScan,
} from '@/features/history';
import type { MainStackParamList, MainTabParamList } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/store';
import { useAppTheme } from '@/theme';

type HistoryNav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'History'>,
  NativeStackNavigationProp<MainStackParamList>
>;

const CATEGORY_OPTIONS: HistoryCategory[] = [
  'all',
  'receipt',
  'document',
  'object',
  'food',
  'other',
];

const SORT_OPTIONS: Array<{ label: string; value: HistorySort }> = [
  { label: 'Newest', value: 'newest' },
  { label: 'Oldest', value: 'oldest' },
  { label: 'Confidence', value: 'highestConfidence' },
];

export function HistoryTabScreen() {
  const navigation = useNavigation<HistoryNav>();
  const dispatch = useAppDispatch();
  const { category, query, sort } = useAppSelector(state => state.historyUi);
  const { colors, isDark } = useAppTheme();
  const [rows, setRows] = React.useState<StoredScan[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const bg = colors.background;
  const fg = colors.text;
  const muted = colors.muted;
  const card = colors.card;
  const border = isDark ? '#1E2530' : '#E4E8F0';
  const sortBorder = isDark ? '#1E2530' : '#D9E0EA';

  const searchStyle = React.useMemo(
    () => ({ color: fg, backgroundColor: card, borderColor: border }),
    [border, card, fg],
  );
  const inactiveChipTextStyle = React.useMemo(() => ({ color: fg }), [fg]);
  const sortTextColorStyle = React.useMemo(() => ({ color: fg }), [fg]);
  const errorBorderStyle = React.useMemo(() => ({ borderColor: '#9E4343' }), []);

  const loadHistory = React.useCallback(async () => {
    try {
      setError(null);
      setIsLoading(true);
      const data = await listHistoryScans({ category, query, sort });
      setRows(data);
    } catch {
      setError('Failed to load local history. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [category, query, sort]);

  useFocusEffect(
    React.useCallback(() => {
      loadHistory();
    }, [loadHistory]),
  );

  const handleOpen = React.useCallback(
    (item: StoredScan) => {
      navigation.navigate('Results', {
        scanId: item.scanId,
        title: item.title,
        imageUri: item.imageUri,
        initialAnalysis: item.analysis,
        savedAt: item.createdAt,
      });
    },
    [navigation],
  );

  const renderRow = React.useCallback(
    ({ item }: { item: StoredScan }) => {
      const confidence = `${Math.round(item.analysis.confidence * 100)}%`;
      const created = new Date(item.createdAt).toLocaleString();

      return (
        <Pressable
          accessibilityRole="button"
          onPress={() => handleOpen(item)}
          style={({ pressed }) => [
            styles.scanCard,
            {
              backgroundColor: card,
              borderColor: isDark ? '#1E2530' : '#E4E8F0',
              opacity: pressed ? 0.9 : 1,
            },
          ]}
        >
          <View style={styles.rowTop}>
            <Text style={[styles.cardTitle, { color: fg }]} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={[styles.confidence, { color: fg }]}>{confidence}</Text>
          </View>

          <Text style={[styles.summary, { color: muted }]} numberOfLines={2}>
            {item.analysis.summary}
          </Text>

          <View style={styles.rowBottom}>
            <Text style={[styles.metaTag, { color: fg }]}>{item.analysis.category}</Text>
            <Text style={[styles.metaDate, { color: muted }]}>{created}</Text>
          </View>
        </Pressable>
      );
    },
    [card, fg, handleOpen, isDark, muted],
  );

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: bg }]}
      edges={['bottom']}
    >
      <View style={styles.body}>
        <Text style={[styles.title, { color: fg }]}>History</Text>

        <TextInput
          value={query}
          onChangeText={text => dispatch(setHistoryQuery(text))}
          placeholder="Search by title, summary, or scan id"
          placeholderTextColor={muted}
          style={[
            styles.search,
            searchStyle,
          ]}
        />

        <View style={styles.filtersRow}>
          {CATEGORY_OPTIONS.map(option => (
            <Pressable
              key={option}
              accessibilityRole="button"
              onPress={() => dispatch(setHistoryCategory(option))}
              style={({ pressed }) => [
                styles.filterChip,
                {
                  backgroundColor:
                    category === option ? colors.accent : card,
                  borderColor: border,
                  opacity: pressed ? 0.88 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  category === option
                    ? styles.filterChipTextActive
                    : inactiveChipTextStyle,
                ]}
              >
                {option}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.sortRow}>
          {SORT_OPTIONS.map(option => (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              onPress={() => dispatch(setHistorySort(option.value))}
              style={({ pressed }) => [
                styles.sortBtn,
                {
                  borderColor: sortBorder,
                  backgroundColor: sort === option.value ? card : 'transparent',
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text style={[styles.sortText, sortTextColorStyle]}>{option.label}</Text>
            </Pressable>
          ))}
        </View>

        {error ? (
          <View style={[styles.errorBox, errorBorderStyle]}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={loadHistory}
              style={({ pressed }) => [
                styles.reloadBtn,
                { opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Text style={styles.reloadText}>Reload</Text>
            </Pressable>
          </View>
        ) : null}

        {isLoading ? (
          <View style={styles.skeletonWrap}>
            <SkeletonBlock style={styles.skeletonCard} />
            <SkeletonBlock style={styles.skeletonCard} />
            <SkeletonBlock style={styles.skeletonCard} />
          </View>
        ) : (
          <FlatList
            data={rows}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={renderRow}
            onRefresh={loadHistory}
            refreshing={isLoading}
            ListEmptyComponent={
              <View style={styles.emptyWrap}>
                <Text style={[styles.emptyTitle, { color: fg }]}>No scans yet</Text>
                <Text style={[styles.emptyText, { color: muted }]}> 
                  Capture and analyze scans from Camera to see offline history here.
                </Text>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  body: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  search: {
    marginTop: 12,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  filtersRow: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  filterChipTextActive: {
    color: '#0B0D12',
  },
  sortRow: {
    marginTop: 12,
    marginBottom: 10,
    flexDirection: 'row',
    gap: 8,
  },
  sortBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  sortText: {
    fontSize: 12,
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 20,
    gap: 10,
  },
  scanCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
  },
  confidence: {
    fontSize: 13,
    fontWeight: '700',
  },
  summary: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
  },
  rowBottom: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  metaTag: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  metaDate: {
    fontSize: 12,
  },
  emptyWrap: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  errorBox: {
    marginTop: 10,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 13,
    marginBottom: 10,
  },
  reloadBtn: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#5EEAD4',
  },
  reloadText: {
    color: '#0B0D12',
    fontSize: 12,
    fontWeight: '700',
  },
  skeletonWrap: {
    paddingTop: 10,
    gap: 10,
  },
  skeletonCard: {
    height: 102,
    borderRadius: 14,
  },
});
