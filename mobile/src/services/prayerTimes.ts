import { CityConfig, PrayerSchedule, PrayerTimings } from '../types/news';

const PRAYER_NAMES: Array<{ key: keyof PrayerTimings; name: string; nameAr: string }> = [
  { key: 'Fajr', name: 'Fajr', nameAr: 'الفجر' },
  { key: 'Dhuhr', name: 'Dhuhr', nameAr: 'الظهر' },
  { key: 'Asr', name: 'Asr', nameAr: 'العصر' },
  { key: 'Maghrib', name: 'Maghrib', nameAr: 'المغرب' },
  { key: 'Isha', name: 'Isha', nameAr: 'العشاء' },
];

function cleanTime(raw: string): string {
  // AlAdhan sometimes appends timezone like "17:42 (+04)"
  return raw.split(' ')[0].trim();
}

function computeNextPrayer(timings: PrayerTimings): PrayerSchedule['nextPrayer'] {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  for (const p of PRAYER_NAMES) {
    const [hh, mm] = cleanTime(timings[p.key]).split(':').map(Number);
    if (Number.isNaN(hh) || Number.isNaN(mm)) continue;
    const prayerMinutes = hh * 60 + mm;
    if (prayerMinutes > currentMinutes) {
      return {
        name: p.name,
        nameAr: p.nameAr,
        time: cleanTime(timings[p.key]),
        minutesUntil: prayerMinutes - currentMinutes,
      };
    }
  }

  // Wrap to tomorrow's Fajr
  const [fHh, fMm] = cleanTime(timings.Fajr).split(':').map(Number);
  const fajrMinutes = (Number.isNaN(fHh) ? 5 : fHh) * 60 + (Number.isNaN(fMm) ? 0 : fMm);
  return {
    name: 'Fajr',
    nameAr: 'الفجر',
    time: cleanTime(timings.Fajr),
    minutesUntil: 24 * 60 - currentMinutes + fajrMinutes,
  };
}

export async function fetchPrayerTimes(city: CityConfig): Promise<PrayerSchedule> {
  const url =
    `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city.name)}` +
    `&country=${encodeURIComponent(city.country)}&method=8`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`AlAdhan API error: ${response.status}`);
  }

  const json = await response.json();
  const data = json?.data;
  const rawTimings = data?.timings;

  const timings: PrayerTimings = {
    Fajr: cleanTime(rawTimings?.Fajr ?? '05:25'),
    Sunrise: cleanTime(rawTimings?.Sunrise ?? '06:45'),
    Dhuhr: cleanTime(rawTimings?.Dhuhr ?? '12:15'),
    Asr: cleanTime(rawTimings?.Asr ?? '15:20'),
    Maghrib: cleanTime(rawTimings?.Maghrib ?? '17:38'),
    Isha: cleanTime(rawTimings?.Isha ?? '19:08'),
  };

  const hijri = data?.date?.hijri;
  const hijriDate = hijri
    ? `${hijri.day} ${hijri.month?.en ?? ''} ${hijri.year}`
    : '';

  return {
    city,
    timings,
    dateReadable: data?.date?.readable ?? '',
    hijriDate,
    nextPrayer: computeNextPrayer(timings),
  };
}
