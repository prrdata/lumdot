export type LanguageCode = 'en' | 'ar' | 'fr' | 'hi';

export interface MoreBreakdown {
  technical: string;
  business: string;
  mena_impact: string;
}

export interface LocalizedArticle {
  headline: string;
  brief_p1: string;
  brief_p2: string;
  more: MoreBreakdown;
}

export interface ArticleTranslations {
  en: LocalizedArticle;
  ar: LocalizedArticle;
  fr: LocalizedArticle;
  hi: LocalizedArticle;
}

export interface Article {
  id: string;
  source_url: string;
  source_name: string;
  image_url: string | null;
  region: 'Middle East' | 'Global';
  category: string;
  published_at: string;
  translations: ArticleTranslations;
}

export interface RegionalEvent {
  id: string;
  title: string;
  title_ar?: string | null;
  city: string;
  country: string;
  venue?: string | null;
  start_date: string;
  end_date?: string | null;
  category: string;
  registration_url?: string | null;
  is_featured?: boolean;
}

export interface CityConfig {
  id: string;
  name: string;
  nameAr: string;
  country: string;
  countryAr: string;
}

export interface PrayerTimings {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

export interface PrayerSchedule {
  city: CityConfig;
  timings: PrayerTimings;
  dateReadable: string;
  hijriDate: string;
  nextPrayer: {
    name: string;
    nameAr: string;
    time: string;
    minutesUntil: number;
  };
}
