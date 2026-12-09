import React from 'react';
import {
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { getFontFamily, THEME, UI_COPY } from '../constants/theme';
import { LanguageCode, RegionalEvent } from '../types/news';
import { CalendarIcon, CloseIcon, ExternalLinkIcon } from './Icons';

interface EventsModalProps {
  visible: boolean;
  lang: LanguageCode;
  events: RegionalEvent[];
  onClose: () => void;
}

export const EventsModal: React.FC<EventsModalProps> = ({
  visible,
  lang,
  events,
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
                <CalendarIcon size={16} color={THEME.primaryAccent} />
              </View>
              <Text style={[styles.title, { fontFamily: fontBold }]}>
                {copy.eventsTitle}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <CloseIcon size={18} color={THEME.primaryInk} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            {events.length === 0 ? (
              <Text style={[styles.empty, { fontFamily: fontRegular }]}>
                {copy.noEvents}
              </Text>
            ) : (
              events.map((evt) => {
                const title = isRTL && evt.title_ar ? evt.title_ar : evt.title;
                const dateRange = evt.end_date
                  ? `${evt.start_date} → ${evt.end_date}`
                  : evt.start_date;

                return (
                  <TouchableOpacity
                    key={evt.id}
                    activeOpacity={evt.registration_url ? 0.75 : 1}
                    onPress={() => {
                      if (evt.registration_url) {
                        Linking.openURL(evt.registration_url);
                      }
                    }}
                    style={styles.card}
                  >
                    <View style={[styles.cardTop, isRTL && styles.rowRTL]}>
                      <View style={styles.categoryPill}>
                        <Text style={[styles.categoryText, { fontFamily: fontSemi }]}>
                          {evt.category}
                        </Text>
                      </View>
                      {evt.registration_url && (
                        <ExternalLinkIcon size={14} color={THEME.primaryAccent} />
                      )}
                    </View>

                    <Text
                      style={[
                        styles.eventTitle,
                        isRTL && styles.textRTL,
                        { fontFamily: fontBold },
                      ]}
                    >
                      {title}
                    </Text>

                    <Text
                      style={[
                        styles.eventMeta,
                        isRTL && styles.textRTL,
                        { fontFamily: fontRegular },
                      ]}
                    >
                      {evt.city}, {evt.country}
                      {evt.venue ? ` · ${evt.venue}` : ''}
                    </Text>

                    <Text
                      style={[
                        styles.eventDate,
                        isRTL && styles.textRTL,
                        { fontFamily: fontSemi },
                      ]}
                    >
                      {dateRange}
                    </Text>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>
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
    maxHeight: '78%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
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
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: THEME.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    flexGrow: 0,
  },
  empty: {
    textAlign: 'center',
    color: THEME.mutedInk,
    paddingVertical: 32,
  },
  card: {
    backgroundColor: THEME.background,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: THEME.hairline,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  categoryPill: {
    backgroundColor: THEME.pastelHighlight,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
    color: THEME.primaryAccent,
  },
  eventTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.primaryInk,
    marginBottom: 4,
  },
  eventMeta: {
    fontSize: 13,
    color: THEME.mutedInk,
    marginBottom: 4,
  },
  eventDate: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.primaryAccent,
  },
  textRTL: {
    textAlign: 'right',
  },
});
