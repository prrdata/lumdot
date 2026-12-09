import React from 'react';
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { getFontFamily, PRAYER_CITIES, THEME, UI_COPY } from '../constants/theme';
import { CityConfig, LanguageCode, PrayerSchedule, PrayerTimings } from '../types/news';
import { CloseIcon, CrescentIcon } from './Icons';

interface PrayerModalProps {
  visible: boolean;
  lang: LanguageCode;
  selectedCity: CityConfig;
  schedule: PrayerSchedule | null;
  loading: boolean;
  onSelectCity: (city: CityConfig) => void;
  onClose: () => void;
}

const ROWS: Array<{ key: keyof PrayerTimings; en: string; ar: string }> = [
  { key: 'Fajr', en: 'Fajr', ar: 'الفجر' },
  { key: 'Sunrise', en: 'Sunrise', ar: 'الشروق' },
  { key: 'Dhuhr', en: 'Dhuhr', ar: 'الظهر' },
  { key: 'Asr', en: 'Asr', ar: 'العصر' },
  { key: 'Maghrib', en: 'Maghrib', ar: 'المغرب' },
  { key: 'Isha', en: 'Isha', ar: 'العشاء' },
];

export const PrayerModal: React.FC<PrayerModalProps> = ({
  visible,
  lang,
  selectedCity,
  schedule,
  loading,
  onSelectCity,
  onClose,
}) => {
  const isRTL = lang === 'ar';
  const copy = UI_COPY[lang];
  const fontRegular = getFontFamily(lang, 'regular');
  const fontSemi = getFontFamily(lang, 'semibold');
  const fontBold = getFontFamily(lang, 'bold');

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={[styles.header, isRTL && styles.rowRTL]}>
            <View style={[styles.titleRow, isRTL && styles.rowRTL]}>
              <View style={styles.iconBadge}>
                <CrescentIcon size={16} color={THEME.primaryAccent} />
              </View>
              <View>
                <Text style={[styles.title, { fontFamily: fontBold }]}>
                  {copy.prayerTitle}
                </Text>
                {schedule?.hijriDate ? (
                  <Text style={[styles.subtitle, { fontFamily: fontRegular }]}>
                    {schedule.dateReadable} · {schedule.hijriDate}
                  </Text>
                ) : null}
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <CloseIcon size={18} color={THEME.primaryInk} />
            </TouchableOpacity>
          </View>

          {/* 5-City Switcher */}
          <View style={[styles.cityGrid, isRTL && styles.rowRTL]}>
            {PRAYER_CITIES.map((city) => {
              const active = city.id === selectedCity.id;
              return (
                <TouchableOpacity
                  key={city.id}
                  onPress={() => onSelectCity(city)}
                  activeOpacity={0.75}
                  style={[styles.cityChip, active && styles.cityChipActive]}
                >
                  <Text
                    style={[
                      styles.cityChipText,
                      active && styles.cityChipTextActive,
                      { fontFamily: active ? fontSemi : fontRegular },
                    ]}
                  >
                    {isRTL ? city.nameAr : city.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Prayer Timings */}
          {loading || !schedule ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator color={THEME.primaryAccent} />
              <Text style={[styles.loadingText, { fontFamily: fontRegular }]}>
                {copy.loading}
              </Text>
            </View>
          ) : (
            <View style={styles.timingsList}>
              {ROWS.map((row) => {
                const isNext = schedule.nextPrayer.name === row.en;
                return (
                  <View
                    key={row.key}
                    style={[
                      styles.timingRow,
                      isNext && styles.timingRowActive,
                      isRTL && styles.rowRTL,
                    ]}
                  >
                    <View style={[styles.timingLabelWrap, isRTL && styles.rowRTL]}>
                      <Text
                        style={[
                          styles.timingName,
                          isNext && styles.timingNameActive,
                          { fontFamily: isNext ? fontBold : fontSemi },
                        ]}
                      >
                        {isRTL ? row.ar : row.en}
                      </Text>
                      {isNext && (
                        <View style={styles.nextBadge}>
                          <Text style={[styles.nextBadgeText, { fontFamily: fontSemi }]}>
                            {copy.nextPrayer}
                          </Text>
                        </View>
                      )}
                    </View>
                    <Text
                      style={[
                        styles.timingValue,
                        isNext && styles.timingNameActive,
                        { fontFamily: fontBold },
                      ]}
                    >
                      {schedule.timings[row.key]}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(28, 26, 23, 0.35)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: THEME.cardSurface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 34,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: THEME.pastelHighlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.primaryInk,
  },
  subtitle: {
    fontSize: 12,
    color: THEME.mutedInk,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: THEME.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  cityChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: THEME.background,
    borderWidth: 1,
    borderColor: THEME.hairline,
  },
  cityChipActive: {
    backgroundColor: THEME.primaryAccent,
    borderColor: THEME.primaryAccent,
  },
  cityChipText: {
    fontSize: 13,
    color: THEME.primaryInk,
  },
  cityChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  loadingWrap: {
    paddingVertical: 36,
    alignItems: 'center',
    gap: 8,
  },
  loadingText: {
    fontSize: 13,
    color: THEME.mutedInk,
  },
  timingsList: {
    gap: 8,
  },
  timingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: THEME.background,
  },
  timingRowActive: {
    backgroundColor: THEME.pastelHighlight,
    borderWidth: 1,
    borderColor: 'rgba(184, 125, 20, 0.35)',
  },
  timingLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timingName: {
    fontSize: 14.5,
    color: THEME.primaryInk,
  },
  timingNameActive: {
    color: THEME.primaryInk,
    fontWeight: '700',
  },
  nextBadge: {
    backgroundColor: THEME.primaryAccent,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  nextBadgeText: {
    fontSize: 10.5,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  timingValue: {
    fontSize: 15,
    color: THEME.primaryInk,
    fontVariant: ['tabular-nums'],
  },
});
