import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { getFontFamily, THEME } from '../constants/theme';
import { LanguageCode, PrayerSchedule } from '../types/news';
import {
  CalendarIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CrescentIcon,
} from './Icons';

interface FloatingDockProps {
  lang: LanguageCode;
  prayerSchedule: PrayerSchedule | null;
  eventsCount: number;
  canStepUp: boolean;
  canStepDown: boolean;
  onOpenPrayer: () => void;
  onOpenEvents: () => void;
  onStepUp: () => void;
  onStepDown: () => void;
}

export const FloatingDock: React.FC<FloatingDockProps> = ({
  lang,
  prayerSchedule,
  eventsCount,
  canStepUp,
  canStepDown,
  onOpenPrayer,
  onOpenEvents,
  onStepUp,
  onStepDown,
}) => {
  const isRTL = lang === 'ar';
  const fontRegular = getFontFamily(lang, 'regular');
  const fontSemi = getFontFamily(lang, 'semibold');

  const prayerLabel = prayerSchedule
    ? `${isRTL ? prayerSchedule.nextPrayer.nameAr : prayerSchedule.nextPrayer.name} · ${prayerSchedule.nextPrayer.time}`
    : isRTL
    ? 'مواقيت الصلاة'
    : 'Prayer Times';

  const eventsLabel = isRTL
    ? `الفعاليات (${eventsCount})`
    : `AI Events (${eventsCount})`;

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <BlurView intensity={75} tint="light" style={styles.dockBlur}>
        <View style={[styles.dockInner, isRTL && styles.rowRTL]}>
          {/* Live Prayer Times Pill */}
          <TouchableOpacity
            onPress={onOpenPrayer}
            activeOpacity={0.75}
            style={[styles.pillButton, styles.prayerPill, isRTL && styles.rowRTL]}
          >
            <CrescentIcon size={14} color={THEME.primaryAccent} />
            <Text
              numberOfLines={1}
              style={[
                styles.pillText,
                { fontFamily: fontSemi, color: THEME.primaryInk },
              ]}
            >
              {prayerLabel}
            </Text>
          </TouchableOpacity>

          {/* Regional AI Events Pill */}
          <TouchableOpacity
            onPress={onOpenEvents}
            activeOpacity={0.75}
            style={[styles.pillButton, isRTL && styles.rowRTL]}
          >
            <CalendarIcon size={14} color={THEME.primaryInk} />
            <Text
              numberOfLines={1}
              style={[
                styles.pillText,
                { fontFamily: fontRegular, color: THEME.primaryInk },
              ]}
            >
              {eventsLabel}
            </Text>
          </TouchableOpacity>

          {/* Compact Up/Down Card Stepper */}
          <View style={[styles.stepperWrap, isRTL && styles.rowRTL]}>
            <TouchableOpacity
              onPress={onStepUp}
              disabled={!canStepUp}
              activeOpacity={0.7}
              style={[styles.stepperBtn, !canStepUp && styles.stepperDisabled]}
              accessibilityLabel="Previous card"
            >
              <ChevronUpIcon
                size={16}
                color={canStepUp ? THEME.primaryInk : THEME.mutedInk}
              />
            </TouchableOpacity>
            <View style={styles.stepperDivider} />
            <TouchableOpacity
              onPress={onStepDown}
              disabled={!canStepDown}
              activeOpacity={0.7}
              style={[styles.stepperBtn, !canStepDown && styles.stepperDisabled]}
              accessibilityLabel="Next card"
            >
              <ChevronDownIcon
                size={16}
                color={canStepDown ? THEME.primaryInk : THEME.mutedInk}
              />
            </TouchableOpacity>
          </View>
        </View>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  dockBlur: {
    borderRadius: 999,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(28, 26, 23, 0.1)',
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    shadowColor: '#1C1A17',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6,
  },
  dockInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 6,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  pillButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: 'rgba(242, 241, 237, 0.9)',
  },
  prayerPill: {
    backgroundColor: THEME.pastelHighlight,
  },
  pillText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  stepperWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.cardSurface,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: THEME.hairline,
    overflow: 'hidden',
  },
  stepperBtn: {
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  stepperDisabled: {
    opacity: 0.35,
  },
  stepperDivider: {
    width: 1,
    height: 14,
    backgroundColor: THEME.hairline,
  },
});
