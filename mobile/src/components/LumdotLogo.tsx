import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { getFontFamily, THEME } from '../constants/theme';
import { LanguageCode } from '../types/news';

interface LumdotLogoProps {
  lang: LanguageCode;
  compact?: boolean;
}

export const LumdotLogo: React.FC<LumdotLogoProps> = ({ lang, compact = false }) => {
  const isRTL = lang === 'ar';

  return (
    <View style={[styles.container, isRTL && styles.containerRTL]}>
      <View style={styles.badge}>
        <Svg width={16} height={16} viewBox="0 0 24 24" fill="#FFFFFF">
          <Path d="M5.5 4.2A2.2 2.2 0 0 1 7.7 2h.6a2.2 2.2 0 0 1 2.2 2.2v11.3h7.3a2.2 2.2 0 0 1 2.2 2.2v.6a2.2 2.2 0 0 1-2.2 2.2H7.7a2.2 2.2 0 0 1-2.2-2.2V4.2Z" />
          <Circle cx="17.2" cy="7.2" r="3.1" />
        </Svg>
      </View>

      {!compact && (
        <View style={[styles.wordmarkWrap, isRTL && styles.wordmarkRTL]}>
          {lang === 'ar' ? (
            <Text
              style={[
                styles.arabicWordmark,
                { fontFamily: getFontFamily('ar', 'bold') },
              ]}
            >
              لومدوت
              <Text style={styles.amberDot}>·</Text>
            </Text>
          ) : (
            <Text style={styles.latinWordmark}>
              <Text style={styles.lumText}>lum</Text>
              <Text style={styles.dotText}>dot</Text>
              <Text style={styles.amberDot}>·</Text>
            </Text>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.cardSurface,
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.hairline,
    shadowColor: '#1C1A17',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  containerRTL: {
    flexDirection: 'row-reverse',
  },
  badge: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: THEME.primaryAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmarkWrap: {
    marginLeft: 7,
    marginRight: 4,
  },
  wordmarkRTL: {
    marginLeft: 4,
    marginRight: 7,
  },
  latinWordmark: {
    fontSize: 15,
    letterSpacing: -0.3,
    color: THEME.primaryInk,
  },
  lumText: {
    fontWeight: '600',
    color: THEME.primaryInk,
  },
  dotText: {
    fontWeight: '300',
    color: THEME.primaryInk,
  },
  arabicWordmark: {
    fontSize: 15,
    color: THEME.primaryInk,
  },
  amberDot: {
    fontWeight: '800',
    color: THEME.primaryAccent,
  },
});
