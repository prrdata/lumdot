import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { FALLBACK_ARTICLES, FALLBACK_EVENTS } from '../data/fallbackData';
import { Article, RegionalEvent } from '../types/news';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

const isConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('your-project.supabase.co');

export const supabase: SupabaseClient | null = isConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export async function fetchArticles(limit = 30): Promise<Article[]> {
  if (!supabase) {
    return FALLBACK_ARTICLES;
  }

  try {
    const { data, error } = await supabase
      .from('articles')
      .select('id, source_url, source_name, image_url, region, category, published_at, translations')
      .order('published_at', { ascending: false })
      .limit(limit);

    if (error || !data || data.length === 0) {
      return FALLBACK_ARTICLES;
    }

    return data as Article[];
  } catch {
    return FALLBACK_ARTICLES;
  }
}

export async function fetchEvents(): Promise<RegionalEvent[]> {
  if (!supabase) {
    return FALLBACK_EVENTS;
  }

  try {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('events')
      .select('id, title, title_ar, city, country, venue, start_date, end_date, category, registration_url, is_featured')
      .gte('start_date', today)
      .order('start_date', { ascending: true })
      .limit(20);

    if (error || !data || data.length === 0) {
      return FALLBACK_EVENTS;
    }

    return data as RegionalEvent[];
  } catch {
    return FALLBACK_EVENTS;
  }
}
