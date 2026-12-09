import React, { useMemo, useState } from 'react';
import {
  Image,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { getFontFamily, LANGUAGES, THEME, UI_COPY } from '../constants/theme';
import { Article, LanguageCode } from '../types/news';
import {
  BookmarkIcon,
  ShareIcon,
  SparklesIcon,
  StopIcon,
  VolumeIcon,
} from './Icons';
import { LumdotLogo } from './LumdotLogo';

interface NewsCardProps {
  article: Article;
  index: number;
  total: number;
  cardHeight: number;
  lang: LanguageCode;
  isBookmarked: boolean;
  isSpeaking: boolean;
  onChangeLang: (lang: LanguageCode) => void;
  onToggleBookmark: (articleId: string) => void;
  onToggleSpeech: (article: Article) => void;
  onOpenAskAi: (article: Article) => void;
}

function formatDate(iso: string, lang: LanguageCode): string {
  try {
    const d = new Date(iso);
    const locale =
      lang === 'ar'
        ? 'ar-AE'
        : lang === 'fr'
        ? 'fr-FR'
        : lang === 'hi'
        ? 'hi-IN'
        : 'en-US';
    return d.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

export const NewsCard: React.FC<NewsCardProps> = ({
  article,
  index,
  total,
  cardHeight,
  lang,
  isBookmarked,
  isSpeaking,
  onChangeLang,
  onToggleBookmark,
  onToggleSpeech,
  onOpenAskAi,
}) => {
  const [tab, setTab] = useState<'brief' | 'more'>('brief');

  const isRTL = lang === 'ar';
  const copy = UI_COPY[lang];
  const localized = article.translations[lang] ?? article.translations.en;

  const topHeight = Math.round(cardHeight * 0.35);
  const bottomHeight = cardHeight - topHeight;

  const fontRegular = getFontFamily(lang, 'regular');
  const fontSemi = getFontFamily(lang, 'semibold');
  const fontBold = getFontFamily(lang, 'bold');

  // Area-aware auto-fit typography: picks the largest comfortable scale
  // that fits inside bottomHeight with zero scrolling and zero clipping.
  const typography = useMemo(() => {
    const availableHeight = Math.max(220, bottomHeight - 108);
    const tiers = [
      { h: 23, b: 17.2, gap: 15, cplH: 27, cplB: 35, moreText: 14.5, moreLine: 21, morePad: 12, moreGap: 12 },
      { h: 21.5, b: 16.2, gap: 14, cplH: 29, cplB: 37, moreText: 14, moreLine: 20, morePad: 11, moreGap: 11 },
      { h: 20, b: 15.2, gap: 12, cplH: 31, cplB: 39, moreText: 13.5, moreLine: 19, morePad: 10, moreGap: 10 },
      { h: 18.5, b: 14.2, gap: 10, cplH: 33, cplB: 42, moreText: 13, moreLine: 18.5, morePad: 9, moreGap: 8 },
      { h: 16.5, b: 13, gap: 8, cplH: 36, cplB: 45, moreText: 12.2, moreLine: 17, morePad: 7, moreGap: 7 },
    ];

    for (const tier of tiers) {
      const hLines = Math.min(3, Math.max(1, Math.ceil(localized.headline.length / tier.cplH)));
      const p1Lines = Math.max(1, Math.ceil(localized.brief_p1.length / tier.cplB));
      const p2Lines = Math.max(1, Math.ceil(localized.brief_p2.length / tier.cplB));

      const headlineLine = Math.round(tier.h * 1.26);
      const bodyLine = Math.round(tier.b * 1.48);
      const estimatedHeight =
        hLines * headlineLine +
        12 +
        (p1Lines + p2Lines) * bodyLine +
        tier.gap;

      if (estimatedHeight <= availableHeight) {
        return {
          headlineSize: tier.h,
          headlineLine,
          bodySize: tier.b,
          bodyLine,
          paragraphGap: tier.gap,
          moreTextSize: tier.moreText,
          moreTextLine: tier.moreLine,
          morePadV: tier.morePad,
          moreGap: tier.moreGap,
        };
      }
    }

    const fallback = tiers[tiers.length - 1];
    return {
      headlineSize: fallback.h,
      headlineLine: Math.round(fallback.h * 1.26),
      bodySize: fallback.b,
      bodyLine: Math.round(fallback.b * 1.44),
      paragraphGap: fallback.gap,
      moreTextSize: fallback.moreText,
      moreTextLine: fallback.moreLine,
      morePadV: fallback.morePad,
      moreGap: fallback.moreGap,
    };
  }, [bottomHeight, localized]);

  const regionLabel =
    article.region === 'Middle East' ? copy.middleEast : copy.global;
  const counterText = `${regionLabel} · ${article.category} · ${index + 1}/${total}`;
  const formattedDate = formatDate(article.published_at, lang);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${localized.headline}\n\n${copy.sharePrefix}: ${article.source_url}`,
        url: article.source_url,
      });
    } catch {
      // User cancelled share sheet
    }
  };

  return (
    <View style={[styles.card, { height: cardHeight }]}>
      {/* TOP 35%: Full-bleed editorial image + Liquid Glass pills */}
      <View style={[styles.topSection, { height: topHeight }]}>
        <Image
          source={{
            uri:
              article.image_url ||
              'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80',
          }}
          style={styles.heroImage}
          resizeMode="cover"
        />

        {/* Top Floating Liquid Glass Bar */}
        <View style={[styles.topGlassRow, isRTL && styles.rowRTL]}>
          {/* Left Pill: Region · Category · Card Counter */}
          <BlurView intensity={50} tint="dark" style={styles.glassPill}>
            <Text
              numberOfLines={1}
              style={[styles.metaPillText, { fontFamily: fontSemi }]}
            >
              {counterText}
            </Text>
          </BlurView>

          {/* Right Pills: Audio Briefing + 4-Language Instant Toggle */}
          <View style={[styles.rightPills, isRTL && styles.rowRTL]}>
            <TouchableOpacity
              onPress={() => onToggleSpeech(article)}
              activeOpacity={0.8}
              accessibilityLabel="Audio Briefing"
            >
              <BlurView
                intensity={55}
                tint="dark"
                style={[styles.audioPill, isSpeaking && styles.audioPillActive]}
              >
                {isSpeaking ? (
                  <StopIcon size={13} color="#FFFFFF" />
                ) : (
                  <VolumeIcon size={14} color="#FFFFFF" />
                )}
              </BlurView>
            </TouchableOpacity>

            <BlurView intensity={55} tint="dark" style={styles.langPill}>
              <View style={[styles.langRow, isRTL && styles.rowRTL]}>
                {LANGUAGES.map((l) => {
                  const active = l.code === lang;
                  return (
                    <TouchableOpacity
                      key={l.code}
                      onPress={() => onChangeLang(l.code)}
                      activeOpacity={0.75}
                      style={[styles.langBtn, active && styles.langBtnActive]}
                    >
                      <Text
                        style={[
                          styles.langText,
                          active && styles.langTextActive,
                          l.code === 'ar' && { fontFamily: getFontFamily('ar', 'bold') },
                        ]}
                      >
                        {l.shortLabel}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </BlurView>
          </View>
        </View>
      </View>

      {/* BOTTOM 65%: Pure White Reading Area (overflow: hidden, ZERO scrolling) */}
      <View style={[styles.bottomSection, { height: bottomHeight }]}>
        <View style={styles.contentArea}>
          <Text
            style={[
              styles.headline,
              isRTL && styles.textRTL,
              {
                fontFamily: fontBold,
                fontSize: typography.headlineSize,
                lineHeight: typography.headlineLine,
              },
            ]}
            numberOfLines={3}
            adjustsFontSizeToFit
            minimumFontScale={0.82}
          >
            {localized.headline}
          </Text>

          {tab === 'brief' ? (
            <View style={[styles.briefContainer, { gap: typography.paragraphGap }]}>
              <Text
                style={[
                  styles.briefParagraph,
                  isRTL && styles.textRTL,
                  {
                    fontFamily: fontRegular,
                    fontSize: typography.bodySize,
                    lineHeight: typography.bodyLine,
                  },
                ]}
              >
                {localized.brief_p1}
              </Text>
              <Text
                style={[
                  styles.briefParagraph,
                  isRTL && styles.textRTL,
                  {
                    fontFamily: fontRegular,
                    fontSize: typography.bodySize,
                    lineHeight: typography.bodyLine,
                  },
                ]}
              >
                {localized.brief_p2}
              </Text>
            </View>
          ) : (
            <View style={[styles.moreContainer, { gap: typography.moreGap }]}>
              <View
                style={[
                  styles.moreBulletCard,
                  { paddingVertical: typography.morePadV },
                  isRTL && styles.moreBulletRTL,
                ]}
              >
                <Text
                  style={[
                    styles.moreLabel,
                    isRTL && styles.textRTL,
                    { fontFamily: fontBold },
                  ]}
                >
                  {copy.technical}
                </Text>
                <Text
                  style={[
                    styles.moreText,
                    isRTL && styles.textRTL,
                    {
                      fontFamily: fontRegular,
                      fontSize: typography.moreTextSize,
                      lineHeight: typography.moreTextLine,
                    },
                  ]}
                  numberOfLines={3}
                >
                  {localized.more.technical}
                </Text>
              </View>

              <View
                style={[
                  styles.moreBulletCard,
                  { paddingVertical: typography.morePadV },
                  isRTL && styles.moreBulletRTL,
                ]}
              >
                <Text
                  style={[
                    styles.moreLabel,
                    isRTL && styles.textRTL,
                    { fontFamily: fontBold },
                  ]}
                >
                  {copy.business}
                </Text>
                <Text
                  style={[
                    styles.moreText,
                    isRTL && styles.textRTL,
                    {
                      fontFamily: fontRegular,
                      fontSize: typography.moreTextSize,
                      lineHeight: typography.moreTextLine,
                    },
                  ]}
                  numberOfLines={3}
                >
                  {localized.more.business}
                </Text>
              </View>

              <View
                style={[
                  styles.moreBulletCard,
                  { paddingVertical: typography.morePadV },
                  isRTL && styles.moreBulletRTL,
                ]}
              >
                <Text
                  style={[
                    styles.moreLabel,
                    isRTL && styles.textRTL,
                    { fontFamily: fontBold },
                  ]}
                >
                  {copy.menaImpact}
                </Text>
                <Text
                  style={[
                    styles.moreText,
                    isRTL && styles.textRTL,
                    {
                      fontFamily: fontRegular,
                      fontSize: typography.moreTextSize,
                      lineHeight: typography.moreTextLine,
                    },
                  ]}
                  numberOfLines={3}
                >
                  {localized.more.mena_impact}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Quiet Source · Date + Bottom Brief/More Toggle & Ask AI Drawer */}
        <View style={styles.footerArea}>
          <Text
            numberOfLines={1}
            style={[
              styles.sourceLine,
              isRTL && styles.textRTL,
              { fontFamily: fontRegular },
            ]}
          >
            {article.source_name}
            {formattedDate ? ` · ${formattedDate}` : ''}
          </Text>

          <View style={[styles.controlsRow, isRTL && styles.rowRTL]}>
            <View style={[styles.segmentedToggle, isRTL && styles.rowRTL]}>
              <TouchableOpacity
                onPress={() => setTab('brief')}
                activeOpacity={0.75}
                style={[styles.segBtn, tab === 'brief' && styles.segBtnActive]}
              >
                <Text
                  style={[
                    styles.segText,
                    tab === 'brief' && styles.segTextActive,
                    { fontFamily: tab === 'brief' ? fontSemi : fontRegular },
                  ]}
                >
                  {copy.brief}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setTab('more')}
                activeOpacity={0.75}
                style={[styles.segBtn, tab === 'more' && styles.segBtnActive]}
              >
                <Text
                  style={[
                    styles.segText,
                    tab === 'more' && styles.segTextActive,
                    { fontFamily: tab === 'more' ? fontSemi : fontRegular },
                  ]}
                >
                  {copy.more}
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={() => onOpenAskAi(article)}
              activeOpacity={0.75}
              style={[styles.askAiBtn, isRTL && styles.rowRTL]}
            >
              <SparklesIcon size={13} color={THEME.primaryAccent} />
              <Text style={[styles.askAiText, { fontFamily: fontSemi }]}>
                {copy.askAi}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* IMAGE-TO-TEXT SEAM: Floating lumdot· badge (left) & Bookmark/Share (right) */}
      <View
        style={[
          styles.seamOverlay,
          { top: topHeight - 18 },
          isRTL && styles.rowRTL,
        ]}
        pointerEvents="box-none"
      >
        <LumdotLogo lang={lang} />

        <View style={[styles.seamActions, isRTL && styles.rowRTL]}>
          <TouchableOpacity
            onPress={() => onToggleBookmark(article.id)}
            activeOpacity={0.75}
            style={styles.seamActionBtn}
            accessibilityLabel="Bookmark article"
          >
            <BookmarkIcon
              size={16}
              color={isBookmarked ? THEME.primaryAccent : THEME.primaryInk}
              filled={isBookmarked}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleShare}
            activeOpacity={0.75}
            style={styles.seamActionBtn}
            accessibilityLabel="Share article"
          >
            <ShareIcon size={16} color={THEME.primaryInk} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: THEME.cardSurface,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: THEME.hairline,
    shadowColor: '#1C1A17',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 5,
  },
  topSection: {
    width: '100%',
    backgroundColor: '#E5E2DA',
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  topGlassRow: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  glassPill: {
    borderRadius: 999,
    overflow: 'hidden',
    paddingHorizontal: 9,
    paddingVertical: 5,
    backgroundColor: THEME.glassDark,
    flexShrink: 1,
  },
  metaPillText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '600',
  },
  rightPills: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 0,
  },
  audioPill: {
    width: 30,
    height: 30,
    borderRadius: 15,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.glassDark,
  },
  audioPillActive: {
    backgroundColor: THEME.primaryAccent,
  },
  langPill: {
    borderRadius: 999,
    overflow: 'hidden',
    padding: 3,
    backgroundColor: THEME.glassDark,
  },
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  langBtn: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
  },
  langBtnActive: {
    backgroundColor: THEME.primaryAccent,
  },
  langText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    fontWeight: '600',
  },
  langTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  seamOverlay: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  seamActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  seamActionBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: THEME.cardSurface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: THEME.hairline,
    shadowColor: '#1C1A17',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  bottomSection: {
    backgroundColor: THEME.cardSurface,
    paddingTop: 26,
    paddingHorizontal: 18,
    paddingBottom: 14,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  contentArea: {
    flex: 1,
    overflow: 'hidden',
  },
  headline: {
    color: THEME.primaryInk,
    fontWeight: '700',
    marginBottom: 10,
  },
  briefContainer: {
    gap: 9,
    overflow: 'hidden',
  },
  briefParagraph: {
    color: '#34302A',
  },
  moreContainer: {
    gap: 8,
    overflow: 'hidden',
  },
  moreBulletCard: {
    backgroundColor: THEME.background,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderLeftWidth: 3,
    borderLeftColor: THEME.primaryAccent,
  },
  moreBulletRTL: {
    borderLeftWidth: 0,
    borderRightWidth: 3,
    borderRightColor: THEME.primaryAccent,
  },
  moreLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: THEME.primaryAccent,
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  moreText: {
    fontSize: 13,
    lineHeight: 18.5,
    color: THEME.primaryInk,
  },
  footerArea: {
    paddingTop: 8,
    gap: 8,
  },
  sourceLine: {
    fontSize: 12,
    color: THEME.mutedInk,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  segmentedToggle: {
    flexDirection: 'row',
    backgroundColor: THEME.background,
    borderRadius: 999,
    padding: 3,
    borderWidth: 1,
    borderColor: THEME.hairline,
  },
  segBtn: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
  },
  segBtnActive: {
    backgroundColor: THEME.pastelHighlight,
  },
  segText: {
    fontSize: 12.5,
    color: THEME.mutedInk,
  },
  segTextActive: {
    color: THEME.primaryInk,
    fontWeight: '600',
  },
  askAiBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: THEME.pastelHighlight,
    borderWidth: 1,
    borderColor: 'rgba(184, 125, 20, 0.25)',
  },
  askAiText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: THEME.primaryInk,
  },
  textRTL: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
