import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { occupationLabel, Strings } from '../i18n';
import { INTEREST_CATEGORY_IDS } from '../occupation';
import { OccupationId } from '../types';

type Props = {
  visible: boolean;
  variant: 'onboarding' | 'edit';
  initialSelection: OccupationId[];
  t: Strings;
  onSave: (categories: OccupationId[]) => void;
  onClose?: () => void;
};

export function CategoryOnboardingModal({
  visible,
  variant,
  initialSelection,
  t,
  onSave,
  onClose,
}: Props) {
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<Set<OccupationId>>(new Set());

  useEffect(() => {
    if (visible) {
      setSelected(new Set(initialSelection));
    }
  }, [visible, initialSelection]);

  const toggle = (id: OccupationId) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const canSave = selected.size > 0;
  const isEdit = variant === 'edit';

  return (
    <Modal visible={visible} animationType="fade" presentationStyle="fullScreen">
      <View style={[styles.container, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.topBar}>
          <Text style={styles.eyebrow}>{isEdit ? t.interestsEditEyebrow : t.onboardingEyebrow}</Text>
          {isEdit && onClose ? (
            <Pressable onPress={onClose} hitSlop={12}>
              <Text style={styles.close}>{t.close}</Text>
            </Pressable>
          ) : (
            <View />
          )}
        </View>
        <Text style={styles.title}>{isEdit ? t.interestsEditTitle : t.onboardingTitle}</Text>
        <Text style={styles.subtitle}>{isEdit ? t.interestsEditSubtitle : t.onboardingSubtitle}</Text>

        <ScrollView contentContainerStyle={styles.chips} showsVerticalScrollIndicator={false}>
          {INTEREST_CATEGORY_IDS.map((id) => {
            const active = selected.has(id);
            return (
              <Pressable
                key={id}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => toggle(id)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {occupationLabel(t, id)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Pressable
          style={[styles.cta, !canSave && styles.ctaDisabled]}
          disabled={!canSave}
          onPress={() => onSave([...selected])}
        >
          <Text style={styles.ctaText}>{isEdit ? t.interestsSave : t.onboardingContinue}</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1A73E8',
    letterSpacing: 0.5,
  },
  close: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A73E8',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#202124',
    lineHeight: 32,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: '#5F6368',
    marginBottom: 24,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingBottom: 24,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: '#F1F3F4',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  chipActive: {
    backgroundColor: '#E8F0FE',
    borderColor: '#1A73E8',
  },
  chipText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#5F6368',
  },
  chipTextActive: {
    color: '#1A73E8',
  },
  cta: {
    backgroundColor: '#1A73E8',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  ctaDisabled: {
    opacity: 0.45,
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
});