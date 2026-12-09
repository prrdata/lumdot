import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  Cairo_400Regular,
  Cairo_600SemiBold,
  Cairo_700Bold,
  useFonts,
} from '@expo-google-fonts/cairo';
import * as Speech from 'expo-speech';
import { StatusBar } from 'expo-status-bar';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { AskAiDrawer } from './src/components/AskAiDrawer';
import { EventsModal } from './src/components/EventsModal';
import { FloatingDock } from './src/components/FloatingDock';
import { NewsCard } from './src/components/NewsCard';
import { PrayerModal } from './src/components/PrayerModal';
import { LANGUAGES, PRAYER_CITIES, THEME } from './src/constants/theme';
import { FALLBACK_ARTICLES, FALLBACK_EVENTS } from './src/data/fallbackData';
import { fetchPrayerTimes } from './src/services/prayerTimes';
import { fetchArticles, fetchEvents } from './src/services/supabase';
import {
  Article,
  CityConfig,
  LanguageCode,
  PrayerSchedule,
  RegionalEvent,
} from './src/types/news';

function LumdotMain() {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();

  const [fontsLoaded] = useFonts({
    Cairo_400Regular,
    Cairo_600SemiBold,
    Cairo_700Bold,
  });

  const [articles, setArticles] = useState<Article[]>(FALLBACK_ARTICLES);
  const [events, setEvents] = useState<RegionalEvent[]>(FALLBACK_EVENTS);
  const [lang, setLang] = useState<LanguageCode>('en');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>({});
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const [selectedCity, setSelectedCity] = useState<CityConfig>(PRAYER_CITIES[0]);
  const [prayerSchedule, setPrayerSchedule] = useState<PrayerSchedule | null>(null);
  const [prayerLoading, setPrayerLoading] = useState(false);

  const [prayerModalOpen, setPrayerModalOpen] = useState(false);
  const [eventsModalOpen, setEventsModalOpen] = useState(false);
  const [askAiArticle, setAskAiArticle] = useState<Article | null>(null);

  const listRef = useRef<FlatList<Article>>(null);
  const [feedHeight, setFeedHeight] = useState<number>(0);

  // Measure feedWrap so exactly one card fills the viewport above the dock (zero peeking)
  const usableHeight = windowHeight - insets.top - insets.bottom;
  const pageHeight = feedHeight > 0 ? feedHeight : Math.max(520, Math.round(usableHeight * 0.89));
  const cardGap = 10;
  const cardHeight = pageHeight - cardGap;
  const snapInterval = pageHeight;

  useEffect(() => {
    let active = true;
    (async () => {
      const [loadedArticles, loadedEvents] = await Promise.all([
        fetchArticles(),
        fetchEvents(),
      ]);
      if (active) {
        setArticles(loadedArticles);
        setEvents(loadedEvents);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      setPrayerLoading(true);
      try {
        const schedule = await fetchPrayerTimes(selectedCity);
        if (active) setPrayerSchedule(schedule);
      } catch {
        // Keep previous schedule if offline
      } finally {
        if (active) setPrayerLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [selectedCity]);

  useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

  const handleToggleSpeech = useCallback(
    (article: Article) => {
      if (speakingId === article.id) {
        Speech.stop();
        setSpeakingId(null);
        return;
      }

      Speech.stop();
      const localized = article.translations[lang] ?? article.translations.en;
      const langMeta = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];
      const text = `${localized.headline}. ${localized.brief_p1} ${localized.brief_p2}`;

      setSpeakingId(article.id);
      Speech.speak(text, {
        language: langMeta.speechLocale,
        rate: 0.98,
        onDone: () => setSpeakingId(null),
        onStopped: () => setSpeakingId(null),
        onError: () => setSpeakingId(null),
      });
    },
    [lang, speakingId]
  );

  const handleChangeLang = useCallback(
    (nextLang: LanguageCode) => {
      if (speakingId) {
        Speech.stop();
        setSpeakingId(null);
      }
      setLang(nextLang);
    },
    [speakingId]
  );

  const handleToggleBookmark = useCallback((id: string) => {
    setBookmarks((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const stepToIndex = useCallback(
    (target: number) => {
      if (target < 0 || target >= articles.length) return;
      listRef.current?.scrollToOffset({
        offset: target * snapInterval,
        animated: true,
      });
      setCurrentIndex(target);
    },
    [articles.length, snapInterval]
  );

  const handleScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetY = e.nativeEvent.contentOffset.y;
      const idx = Math.round(offsetY / snapInterval);
      if (idx >= 0 && idx < articles.length && idx !== currentIndex) {
        setCurrentIndex(idx);
      }
    },
    [articles.length, currentIndex, snapInterval]
  );

  if (!fontsLoaded) {
    return <View style={[styles.screen, { backgroundColor: THEME.background }]} />;
  }

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top + 8,
          paddingBottom: Math.max(insets.bottom, 10),
        },
      ]}
    >
      <StatusBar style="dark" />

      {/* News-first: Zero top header bar, zero top filter tabs */}
      <View
        style={styles.feedWrap}
        onLayout={(e) => {
          const h = Math.round(e.nativeEvent.layout.height);
          if (h > 0 && h !== feedHeight) {
            setFeedHeight(h);
          }
        }}
      >
        <FlatList
          ref={listRef}
          data={articles}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          pagingEnabled
          snapToInterval={snapInterval}
          snapToAlignment="start"
          decelerationRate="fast"
          disableIntervalMomentum
          getItemLayout={(_, index) => ({
            length: snapInterval,
            offset: snapInterval * index,
            index,
          })}
          onMomentumScrollEnd={handleScrollEnd}
          contentContainerStyle={{
            paddingHorizontal: 14,
          }}
          renderItem={({ item, index }) => (
            <View style={{ height: pageHeight, paddingBottom: cardGap }}>
              <NewsCard
                article={item}
                index={index}
                total={articles.length}
                cardHeight={cardHeight}
                lang={lang}
                isBookmarked={Boolean(bookmarks[item.id])}
                isSpeaking={speakingId === item.id}
                onChangeLang={handleChangeLang}
                onToggleBookmark={handleToggleBookmark}
                onToggleSpeech={handleToggleSpeech}
                onOpenAskAi={setAskAiArticle}
              />
            </View>
          )}
        />
      </View>

      {/* Floating Bottom Utility Dock */}
      <View style={styles.dockContainer}>
        <FloatingDock
          lang={lang}
          prayerSchedule={prayerSchedule}
          eventsCount={events.length}
          canStepUp={currentIndex > 0}
          canStepDown={currentIndex < articles.length - 1}
          onOpenPrayer={() => setPrayerModalOpen(true)}
          onOpenEvents={() => setEventsModalOpen(true)}
          onStepUp={() => stepToIndex(currentIndex - 1)}
          onStepDown={() => stepToIndex(currentIndex + 1)}
        />
      </View>

      {/* Modals & Drawers */}
      <PrayerModal
        visible={prayerModalOpen}
        lang={lang}
        selectedCity={selectedCity}
        schedule={prayerSchedule}
        loading={prayerLoading}
        onSelectCity={setSelectedCity}
        onClose={() => setPrayerModalOpen(false)}
      />

      <EventsModal
        visible={eventsModalOpen}
        lang={lang}
        events={events}
        onClose={() => setEventsModalOpen(false)}
      />

      <AskAiDrawer
        visible={Boolean(askAiArticle)}
        article={askAiArticle}
        lang={lang}
        onClose={() => setAskAiArticle(null)}
      />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <LumdotMain />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: THEME.background,
  },
  feedWrap: {
    flex: 1,
  },
  dockContainer: {
    paddingTop: 6,
  },
});
