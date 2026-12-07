import { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DailySpotlight } from '../api/spotlight';
import { Strings } from '../i18n';

type Props = {
  visible: boolean;
  loading: boolean;
  data: DailySpotlight | null;
  t: Strings;
  onFlyToMap: () => void;
  onSkip: () => void;
};

export function DailySpotlightOverlay({ visible, loading, data, t, onFlyToMap, onSkip }: Props) {
  const insets = useSafeAreaInsets();
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    if (!visible) {
      fade.setValue(0);
      scale.setValue(0.92);
      return;
    }
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 420, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 7, tension: 80, useNativeDriver: true }),
    ]).start();
  }, [visible, fade, scale]);

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent>
      <Animated.View style={[styles.backdrop, { opacity: fade }]}>
        <Animated.View
          style={[
            styles.sheet,
            { paddingBottom: insets.bottom + 20, paddingTop: insets.top + 12, transform: [{ scale }] },
          ]}
        >
          <Text style={styles.badge}>{t.spotlightBadge}</Text>

          {loading ? (
            <View style={styles.loadingBlock}>
              <ActivityIndicator size="large" color="#1A73E8" />
              <Text style={styles.loadingText}>{t.spotlightLoading}</Text>
            </View>
          ) : data ? (
            <>
              {data.celebrity.thumbnailUrl ? (
                <Image source={{ uri: data.celebrity.thumbnailUrl }} style={styles.hero} resizeMode="cover" />
              ) : (
                <View style={[styles.hero, styles.heroPlaceholder]}>
                  <Text style={styles.heroPlaceholderText}>?</Text>
                </View>
              )}
              <Text style={styles.name}>{data.celebrity.title}</Text>
              <Text style={styles.headline}>{t.spotlightHeadline(data.placeUsed)}</Text>
              {data.celebrity.description ? (
                <Text style={styles.description} numberOfLines={2}>
                  {data.celebrity.description}
                </Text>
              ) : null}
              <Pressable style={styles.primary} onPress={onFlyToMap}>
                <Text style={styles.primaryText}>{t.spotlightFly}</Text>
              </Pressable>
            </>
          ) : (
            <Text style={styles.loadingText}>{t.spotlightFailed}</Text>
          )}

          <Pressable style={styles.skip} onPress={onSkip} hitSlop={12}>
            <Text style={styles.skipText}>{t.spotlightSkip}</Text>
          </Pressable>
        </Animated.View>

      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  badge: {
    alignSelf: 'center',
    fontSize: 12,
    fontWeight: '800',
    color: '#1A73E8',
    letterSpacing: 1,
    marginBottom: 16,
  },
  loadingBlock: {
    paddingVertical: 48,
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
    color: '#5F6368',
    textAlign: 'center',
    paddingVertical: 24,
  },
  hero: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    marginBottom: 16,
    backgroundColor: '#E8EAED',
  },
  heroPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroPlaceholderText: {
    fontSize: 48,
    color: '#9AA0A6',
  },
  name: {
    fontSize: 22,
    fontWeight: '800',
    color: '#202124',
    textAlign: 'center',
    marginBottom: 8,
  },
  headline: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A73E8',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 22,
  },
  description: {
    fontSize: 14,
    color: '#5F6368',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  primary: {
    width: '100%',
    backgroundColor: '#1A73E8',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 8,
  },
  primaryText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  skip: {
    paddingVertical: 12,
  },
  skipText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#80868B',
  },
});