import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SkeletonBlock } from '@/components/common/SkeletonBlock';
import { saveScanToHistory } from '@/features/history';
import type { MainStackParamList } from '@/navigation/types';
import { reauthenticateWithBiometrics, triggerHaptic } from '@/services';
import { useAnalyzeImageMutation } from '@/services/api';
import { useAppSelector } from '@/store';
import { useAppTheme } from '@/theme';

type Props = NativeStackScreenProps<MainStackParamList, 'Results'>;

type AnimatedResultCardProps = {
  index: number;
  reducedMotion: boolean;
  children: React.ReactNode;
  style?: object;
};

function AnimatedResultCard({
  children,
  index,
  reducedMotion,
  style,
}: AnimatedResultCardProps) {
  const progress = useSharedValue(0);

  React.useEffect(() => {
    progress.value = 0;
    progress.value = withDelay(
      reducedMotion ? 0 : 90 * index,
      withTiming(1, {
        duration: reducedMotion ? 120 : 420,
        easing: Easing.out(Easing.cubic),
      }),
    );
  }, [index, progress, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: progress.value,
      transform: [
        { translateY: interpolate(progress.value, [0, 1], [20, 0]) },
        { scale: interpolate(progress.value, [0, 1], [0.98, 1]) },
      ],
    };
  });

  return <Animated.View style={[animatedStyle, style]}>{children}</Animated.View>;
}

export function ResultsScreen({ navigation, route }: Props) {
  const { colors, isDark } = useAppTheme();
  const hapticsEnabled = useAppSelector(state => state.settings.hapticsEnabled);
  const { imageUri, initialAnalysis, savedAt, scanId, title } = route.params;
  const [analyzeImage, analyzeState] = useAnalyzeImageMutation();
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [isPersistError, setIsPersistError] = React.useState(false);

  const hasTriggeredAnalysisRef = React.useRef(false);
  const hasPersistedHistoryRef = React.useRef(false);
  const confidenceProgress = useSharedValue(0);

  const runAnalysis = React.useCallback(async () => {
    if (!imageUri) {
      return;
    }
    await analyzeImage({ imageUri });
  }, [analyzeImage, imageUri]);

  React.useEffect(() => {
    if (!imageUri || initialAnalysis || hasTriggeredAnalysisRef.current) {
      return;
    }
    hasTriggeredAnalysisRef.current = true;
    runAnalysis();
  }, [imageUri, initialAnalysis, runAnalysis]);

  React.useEffect(() => {
    let isMounted = true;

    AccessibilityInfo.isReduceMotionEnabled().then(isEnabled => {
      if (isMounted) {
        setReducedMotion(isEnabled);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const bg = isDark ? colors.backgroundDark : colors.backgroundLight;
  const fg = isDark ? colors.textDark : colors.textLight;
  const muted = isDark ? colors.mutedDark : colors.mutedLight;
  const card = isDark ? colors.cardDark : colors.cardLight;
  const analysis = analyzeState.data ?? initialAnalysis;
  const keyDataEntries = analysis ? Object.entries(analysis.keyData) : [];
  const errorText =
    analyzeState.error != null && 'data' in analyzeState.error
      ? analyzeState.error.data.message
      : 'Analysis failed. Please try again.';

  React.useEffect(() => {
    if (!analysis || hasPersistedHistoryRef.current) {
      return;
    }

    hasPersistedHistoryRef.current = true;
    setIsPersistError(false);

    saveScanToHistory({
      scanId,
      title,
      imageUri,
      createdAt: savedAt,
      analysis,
    }).catch(() => {
      setIsPersistError(true);
      hasPersistedHistoryRef.current = false;
    });
  }, [analysis, imageUri, savedAt, scanId, title]);

  React.useEffect(() => {
    confidenceProgress.value = withTiming(analysis?.confidence ?? 0, {
      duration: reducedMotion ? 120 : 700,
      easing: Easing.out(Easing.quad),
    });
  }, [analysis?.confidence, confidenceProgress, reducedMotion]);

  React.useEffect(() => {
    if (analyzeState.isError) {
      triggerHaptic('error', hapticsEnabled);
    }
  }, [analyzeState.isError, hapticsEnabled]);

  React.useEffect(() => {
    if (analysis) {
      triggerHaptic('success', hapticsEnabled);
    }
  }, [analysis, hapticsEnabled]);

  const handleShare = React.useCallback(async () => {
    if (!analysis) {
      return;
    }

    try {
      await reauthenticateWithBiometrics('Authenticate to share scan result');

      await Share.share({
        title: title ?? 'Scan result',
        message: [
          `Scan: ${title ?? 'Scan result'}`,
          `ID: ${scanId}`,
          `Category: ${analysis.category}`,
          `Confidence: ${Math.round(analysis.confidence * 100)}%`,
          `Summary: ${analysis.summary}`,
        ].join('\n'),
      });

      triggerHaptic('light', hapticsEnabled);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Could not share this result right now.';
      Alert.alert('Share unavailable', message);
      triggerHaptic('warning', hapticsEnabled);
    }
  }, [analysis, hapticsEnabled, scanId, title]);

  const confidenceBarStyle = useAnimatedStyle(() => {
    return {
      width: `${Math.round(confidenceProgress.value * 100)}%`,
    };
  });

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: bg }]}
      edges={['bottom']}
    >
      <ScrollView contentContainerStyle={styles.body}>
        <AnimatedResultCard index={0} reducedMotion={reducedMotion}>
          <View style={[styles.card, { backgroundColor: card }]}> 
            <Text style={[styles.heading, { color: fg }]}>
              {title ?? 'Scan result'}
            </Text>
            <Text style={[styles.meta, { color: muted }]}>Scan ID</Text>
            <Text style={[styles.value, { color: fg }]}>{scanId}</Text>

            {imageUri ? (
              <View style={styles.previewWrap}>
                <Image
                  source={{ uri: imageUri }}
                  resizeMode="cover"
                  style={styles.previewImage}
                />
              </View>
            ) : null}

            {!imageUri ? (
              <Text style={[styles.hint, { color: muted }]}> 
                No image available for AI analysis.
              </Text>
            ) : null}
          </View>
        </AnimatedResultCard>

        {analyzeState.isLoading && !initialAnalysis ? (
          <AnimatedResultCard index={1} reducedMotion={reducedMotion}>
            <View style={[styles.card, styles.statusCard, { backgroundColor: card }]}> 
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color={colors.accent} />
                <Text style={[styles.loadingText, { color: muted }]}> 
                  Running AI analysis...
                </Text>
              </View>
              <SkeletonBlock style={styles.skeletonLineWide} />
              <SkeletonBlock style={styles.skeletonLineMid} />
              <SkeletonBlock style={styles.skeletonLineThin} />
            </View>
          </AnimatedResultCard>
        ) : null}

        {analyzeState.isError && !initialAnalysis ? (
          <AnimatedResultCard index={2} reducedMotion={reducedMotion}>
            <View style={[styles.card, styles.errorCard, { backgroundColor: card }]}> 
              <Text style={styles.errorTitle}> 
                Analysis error
              </Text>
              <Text style={[styles.errorBody, { color: muted }]}>{errorText}</Text>
              <Pressable
                accessibilityRole="button"
                onPress={runAnalysis}
                style={({ pressed }) => [
                  styles.retryBtn,
                  { opacity: pressed ? 0.85 : 1 },
                ]}
              >
                <Text style={styles.retryBtnText}>Retry analysis</Text>
              </Pressable>
            </View>
          </AnimatedResultCard>
        ) : null}

        {analysis ? (
          <>
            <AnimatedResultCard index={3} reducedMotion={reducedMotion}>
              <View style={[styles.card, { backgroundColor: card }]}> 
                {initialAnalysis ? (
                  <View style={styles.historyBadgeRow}>
                    <Text style={[styles.historyBadge, { color: fg }]}>From history</Text>
                  </View>
                ) : null}

                <View style={styles.rowBetween}>
                  <Text style={[styles.meta, { color: muted }]}>Category</Text>
                  <Text style={[styles.categoryPill, { color: fg }]}> 
                    {analysis.category}
                  </Text>
                </View>

                <View style={styles.confidenceHeader}>
                  <Text style={[styles.meta, { color: muted }]}>Confidence</Text>
                  <Text style={[styles.statValue, { color: fg }]}> 
                    {`${Math.round(analysis.confidence * 100)}%`}
                  </Text>
                </View>
                <View style={styles.confidenceTrack}>
                  <Animated.View style={[styles.confidenceFill, confidenceBarStyle]} />
                </View>

                <Text style={[styles.sectionTitle, { color: fg }]}>Summary</Text>
                <Text style={[styles.sectionBody, { color: muted }]}> 
                  {analysis.summary}
                </Text>

                {isPersistError ? (
                  <Text style={[styles.persistHint, { color: muted }]}> 
                    Saved locally failed. You can still view this result.
                  </Text>
                ) : null}
              </View>
            </AnimatedResultCard>

            {analysis.extractedText.length > 0 ? (
              <AnimatedResultCard index={4} reducedMotion={reducedMotion}>
                <View style={[styles.card, { backgroundColor: card }]}> 
                  <Text style={[styles.sectionTitle, { color: fg }]}> 
                    Extracted text
                  </Text>
                  {analysis.extractedText.map(line => (
                    <Text key={line} style={[styles.listItem, { color: muted }]}> 
                      {`• ${line}`}
                    </Text>
                  ))}
                </View>
              </AnimatedResultCard>
            ) : null}

            {keyDataEntries.length > 0 ? (
              <AnimatedResultCard index={5} reducedMotion={reducedMotion}>
                <View style={[styles.card, { backgroundColor: card }]}> 
                  <Text style={[styles.sectionTitle, { color: fg }]}>Key data</Text>
                  {keyDataEntries.map(([key, value]) => (
                    <View key={key} style={styles.rowBetween}>
                      <Text style={[styles.kvKey, { color: muted }]}>{key}</Text>
                      <Text style={[styles.kvValue, { color: fg }]}>{value}</Text>
                    </View>
                  ))}
                </View>
              </AnimatedResultCard>
            ) : null}

            {analysis.insights.length > 0 ? (
              <AnimatedResultCard index={6} reducedMotion={reducedMotion}>
                <View style={[styles.card, { backgroundColor: card }]}> 
                  <Text style={[styles.sectionTitle, { color: fg }]}>Insights</Text>
                  {analysis.insights.map(item => (
                    <Text key={item} style={[styles.listItem, { color: muted }]}> 
                      {`• ${item}`}
                    </Text>
                  ))}
                </View>
              </AnimatedResultCard>
            ) : null}

            {analysis.suggestedActions.length > 0 ? (
              <AnimatedResultCard index={7} reducedMotion={reducedMotion}>
                <View style={[styles.card, { backgroundColor: card }]}> 
                  <Text style={[styles.sectionTitle, { color: fg }]}> 
                    Suggested actions
                  </Text>
                  {analysis.suggestedActions.map(item => (
                    <Text key={item} style={[styles.listItem, { color: muted }]}> 
                      {`• ${item}`}
                    </Text>
                  ))}
                </View>
              </AnimatedResultCard>
            ) : null}
          </>
        ) : null}

        {analysis ? (
          <AnimatedResultCard index={8} reducedMotion={reducedMotion}>
            <Pressable
              accessibilityRole="button"
              onPress={handleShare}
              style={({ pressed }) => [
                styles.primaryBtn,
                { opacity: pressed ? 0.88 : 1 },
              ]}
            >
              <Text style={styles.primaryBtnText}>Share (biometric)</Text>
            </Pressable>
          </AnimatedResultCard>
        ) : null}

        <AnimatedResultCard index={9} reducedMotion={reducedMotion}>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [
              styles.secondaryBtn,
              { borderColor: muted, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Text style={[styles.secondaryBtnText, { color: fg }]}>Close</Text>
          </Pressable>
        </AnimatedResultCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  body: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
  },
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
  },
  statusCard: {
    marginBottom: 20,
  },
  historyBadgeRow: {
    marginBottom: 8,
  },
  historyBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(94,234,212,0.14)',
    borderRadius: 999,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 16,
  },
  meta: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    fontFamily: Platform.select({
      ios: 'Menlo',
      android: 'monospace',
      default: undefined,
    }),
    marginBottom: 16,
  },
  hint: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: 4,
  },
  previewWrap: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    height: 220,
    backgroundColor: '#0F141C',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  loadingRow: {
    marginTop: 8,
    marginBottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
  },
  skeletonLineWide: {
    height: 12,
    marginTop: 14,
    width: '100%',
  },
  skeletonLineMid: {
    height: 12,
    marginTop: 10,
    width: '74%',
  },
  skeletonLineThin: {
    height: 12,
    marginTop: 10,
    width: '52%',
  },
  errorCard: {
    borderRadius: 12,
    padding: 14,
    backgroundColor: 'rgba(230,65,65,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(230,65,65,0.3)',
  },
  errorTitle: {
    color: '#FF8E8E',
    fontWeight: '700',
    marginBottom: 4,
    fontSize: 14,
  },
  errorBody: {
    color: '#FFD8D8',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 10,
  },
  retryBtn: {
    alignSelf: 'flex-start',
    backgroundColor: '#5EEAD4',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  retryBtnText: {
    color: '#0B0D12',
    fontSize: 13,
    fontWeight: '700',
  },
  rowBetween: {
    marginTop: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  confidenceHeader: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  confidenceTrack: {
    marginTop: 8,
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: 'rgba(94,234,212,0.18)',
  },
  confidenceFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#5EEAD4',
  },
  categoryPill: {
    backgroundColor: 'rgba(94,234,212,0.14)',
    overflow: 'hidden',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    textTransform: 'capitalize',
    fontSize: 13,
    fontWeight: '700',
  },
  statValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  sectionBlock: {
    marginTop: 12,
  },
  sectionTitle: {
    marginTop: 2,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  sectionBody: {
    fontSize: 14,
    lineHeight: 21,
  },
  persistHint: {
    marginTop: 10,
    fontSize: 13,
    lineHeight: 18,
  },
  listItem: {
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 2,
  },
  kvKey: {
    flex: 1,
    fontSize: 13,
    textTransform: 'capitalize',
  },
  kvValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: 13,
    fontWeight: '600',
  },
  secondaryBtn: {
    alignSelf: 'flex-start',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 18,
  },
  secondaryBtnText: {
    fontSize: 16,
    fontWeight: '600',
  },
  primaryBtn: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 18,
    backgroundColor: '#5EEAD4',
    marginBottom: 10,
  },
  primaryBtnText: {
    color: '#0B0D12',
    fontSize: 15,
    fontWeight: '700',
  },
});
