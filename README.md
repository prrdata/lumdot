# lumdot (لومدوت)

Cross-platform AI news briefing app (`mobile/`) and autonomous multilingual AI news agent (`agent/`) with Supabase `pgvector` deduplication (`supabase/schema.sql`) and hourly GitHub Actions automation (`.github/workflows/update_news.yml`).

## Structure

- `mobile/` — React Native (Expo, TypeScript) iOS & Android app
- `agent/` — Autonomous Python news agent (`lumdot_agent.py`, `requirements.txt`)
- `supabase/schema.sql` — PostgreSQL + `pgvector` schema for multilingual articles, events, and >85% 48h semantic deduplication
- `.github/workflows/update_news.yml` — Hourly cron job running `lumdot_agent.py`

## Quick Start

### 1. Supabase
Run `supabase/schema.sql` in your Supabase SQL Editor.

### 2. Mobile App
```bash
cd mobile
npm install
npx expo start
```
Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` in `mobile/.env` (the app also includes curated offline/demo articles and MENA AI events so it runs immediately out of the box).

### 3. Autonomous Agent
```bash
cd agent
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python lumdot_agent.py
```
