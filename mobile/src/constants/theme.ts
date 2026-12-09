import { Platform } from 'react-native';
import { CityConfig, LanguageCode } from '../types/news';

export const THEME = {
  background: '#F2F1ED',
  cardSurface: '#FFFFFF',
  pastelHighlight: '#F2EBCC',
  primaryAccent: '#B87D14',
  primaryInk: '#1C1A17',
  mutedInk: '#6B655B',
  hairline: 'rgba(28, 26, 23, 0.08)',
  glassLight: 'rgba(255, 255, 255, 0.72)',
  glassDark: 'rgba(28, 26, 23, 0.56)',
} as const;

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  shortLabel: string;
  speechLocale: string;
  isRTL: boolean;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', shortLabel: 'EN', speechLocale: 'en-US', isRTL: false },
  { code: 'ar', label: 'العربية', shortLabel: 'عربي', speechLocale: 'ar-SA', isRTL: true },
  { code: 'fr', label: 'Français', shortLabel: 'FR', speechLocale: 'fr-FR', isRTL: false },
  { code: 'hi', label: 'हिन्दी', shortLabel: 'हि', speechLocale: 'hi-IN', isRTL: false },
];

export const UI_COPY: Record<
  LanguageCode,
  {
    brief: string;
    more: string;
    askAi: string;
    technical: string;
    business: string;
    menaImpact: string;
    middleEast: string;
    global: string;
    prayerTitle: string;
    eventsTitle: string;
    nextPrayer: string;
    askAiPlaceholder: string;
    askAiTitle: string;
    noEvents: string;
    loading: string;
    sharePrefix: string;
  }
> = {
  en: {
    brief: 'Brief',
    more: 'More',
    askAi: 'Ask AI',
    technical: 'Technical',
    business: 'Business',
    menaImpact: 'MENA Impact',
    middleEast: 'Middle East',
    global: 'Global',
    prayerTitle: 'Prayer Times · Gulf Method 8',
    eventsTitle: 'Regional AI Events',
    nextPrayer: 'Next',
    askAiPlaceholder: 'Ask about this story...',
    askAiTitle: 'lumdot AI Context',
    noEvents: 'No upcoming regional events scheduled.',
    loading: 'Loading...',
    sharePrefix: 'Read on lumdot',
  },
  ar: {
    brief: 'الموجز',
    more: 'المزيد',
    askAi: 'اسأل AI',
    technical: 'تقنياً',
    business: 'الأعمال',
    menaImpact: 'أثر المنطقة',
    middleEast: 'الشرق الأوسط',
    global: 'عالمي',
    prayerTitle: 'مواقيت الصلاة · تقويم الخليج 8',
    eventsTitle: 'فعاليات الذكاء الاصطناعي الإقليمية',
    nextPrayer: 'التالي',
    askAiPlaceholder: 'اسأل عن هذا الخبر...',
    askAiTitle: 'سياق لومدوت الذكي',
    noEvents: 'لا توجد فعاليات إقليمية قادمة مجدولة.',
    loading: 'جارٍ التحميل...',
    sharePrefix: 'اقرأ على لومدوت',
  },
  fr: {
    brief: 'Bref',
    more: 'Plus',
    askAi: 'Ask AI',
    technical: 'Technique',
    business: 'Business',
    menaImpact: 'Impact MENA',
    middleEast: 'Moyen-Orient',
    global: 'Global',
    prayerTitle: 'Prières · Méthode Golfe 8',
    eventsTitle: 'Événements IA MENA',
    nextPrayer: 'Prochaine',
    askAiPlaceholder: 'Interroger sur cet article...',
    askAiTitle: 'Contexte IA lumdot',
    noEvents: 'Aucun événement régional prévu.',
    loading: 'Chargement...',
    sharePrefix: 'Lire sur lumdot',
  },
  hi: {
    brief: 'संक्षेप',
    more: 'अधिक',
    askAi: 'AI से पूछें',
    technical: 'तकनीकी',
    business: 'व्यापार',
    menaImpact: 'MENA प्रभाव',
    middleEast: 'मध्य पूर्व',
    global: 'वैश्विक',
    prayerTitle: 'नमाज़ का समय · गल्फ मेथड 8',
    eventsTitle: 'क्षेत्रीय AI कार्यक्रम',
    nextPrayer: 'अगला',
    askAiPlaceholder: 'इस खबर के बारे में पूछें...',
    askAiTitle: 'lumdot AI संदर्भ',
    noEvents: 'कोई आगामी क्षेत्रीय कार्यक्रम नहीं है।',
    loading: 'लोड हो रहा है...',
    sharePrefix: 'lumdot पर पढ़ें',
  },
};

export const PRAYER_CITIES: CityConfig[] = [
  { id: 'abu-dhabi', name: 'Abu Dhabi', nameAr: 'أبوظبي', country: 'United Arab Emirates', countryAr: 'الإمارات' },
  { id: 'dubai', name: 'Dubai', nameAr: 'دبي', country: 'United Arab Emirates', countryAr: 'الإمارات' },
  { id: 'riyadh', name: 'Riyadh', nameAr: 'الرياض', country: 'Saudi Arabia', countryAr: 'السعودية' },
  { id: 'doha', name: 'Doha', nameAr: 'الدوحة', country: 'Qatar', countryAr: 'قطر' },
  { id: 'cairo', name: 'Cairo', nameAr: 'القاهرة', country: 'Egypt', countryAr: 'مصر' },
];

export function getFontFamily(lang: LanguageCode, weight: 'regular' | 'semibold' | 'bold' = 'regular'): string | undefined {
  if (lang === 'ar') {
    if (weight === 'bold') return 'Cairo_700Bold';
    if (weight === 'semibold') return 'Cairo_600SemiBold';
    return 'Cairo_400Regular';
  }
  return Platform.select({
    ios: undefined, // Apple SF Pro system default
    android: 'sans-serif',
    default: undefined,
  });
}
