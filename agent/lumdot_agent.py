"""
lumdot (لومدوت) Autonomous AI News Agent
Scrapes Global & Middle East AI RSS feeds, filters strictly for AI news,
deduplicates semantically via pgvector (>85% similarity in last 48h),
generates 2-paragraph editorial briefs + 3 "More" impact bullets,
and translates into EN, AR, FR, and HI in a single structured JSON call.
"""

from __future__ import annotations

import logging
import os
import re
import time
import urllib.request
from datetime import datetime, timezone
from html import unescape
from typing import Literal, Optional

import feedparser
from dotenv import load_dotenv
from google import genai
from google.genai import types
from pydantic import BaseModel, Field
from supabase import Client, create_client

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
logger = logging.getLogger("lumdot_agent")

# ============================================================
# CONFIGURATION
# ============================================================
GENERATION_MODELS = (
    "gemini-3.8-flash",
    "gemini-3.5-flash-lite",
    "gemini-3.5-flash",
)
EMBEDDING_MODEL = "gemini-embedding-2"
SIMILARITY_THRESHOLD = 0.85
LOOKBACK_HOURS = 48
MAX_ENTRIES_PER_FEED = 5
FEED_TIMEOUT_SECONDS = 15

FEEDS: list[dict[str, str]] = [
    {
        "name": "TechCrunch AI",
        "url": "https://techcrunch.com/category/artificial-intelligence/feed/",
        "default_region": "Global",
    },
    {
        "name": "MIT Technology Review",
        "url": "https://www.technologyreview.com/feed/",
        "default_region": "Global",
    },
    {
        "name": "Wamda",
        "url": "https://www.wamda.com/feed",
        "default_region": "Middle East",
    },
    {
        "name": "Google News MENA AI",
        "url": (
            "https://news.google.com/rss/search?"
            "q=(artificial+intelligence+OR+AI+OR+LLM)+AND+"
            "(UAE+OR+Saudi+OR+MENA+OR+Dubai+OR+Abu+Dhabi+OR+Qatar+OR+Riyadh)"
            "&hl=en-AE&gl=AE&ceid=AE:en"
        ),
        "default_region": "Middle East",
    },
]

FALLBACK_IMAGES = {
    "Middle East": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
    "Global": "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80",
}


# ============================================================
# PYDANTIC STRUCTURED OUTPUT SCHEMAS
# ============================================================
class MoreBreakdown(BaseModel):
    technical: str = Field(
        ..., description="Concise 1-sentence technical takeaway."
    )
    business: str = Field(
        ..., description="Concise 1-sentence business or market takeaway."
    )
    mena_impact: str = Field(
        ..., description="Concise 1-sentence Middle East / MENA ecosystem impact."
    )


class LocalizedArticle(BaseModel):
    headline: str = Field(
        ..., description="Crisp editorial headline (8-14 words)."
    )
    brief_p1: str = Field(
        ...,
        description="First editorial paragraph explaining the core news clearly and naturally.",
    )
    brief_p2: str = Field(
        ...,
        description="Second editorial paragraph providing context, stakes, or next steps.",
    )
    more: MoreBreakdown


class MultilingualTranslations(BaseModel):
    en: LocalizedArticle
    ar: LocalizedArticle
    fr: LocalizedArticle
    hi: LocalizedArticle


class ArticleAnalysis(BaseModel):
    is_ai_news: bool = Field(
        ...,
        description="True ONLY if the article is primarily about Artificial Intelligence, ML, LLMs, AI chips, AI policy, or AI startups.",
    )
    region: Literal["Middle East", "Global"] = Field(
        ...,
        description="Use 'Middle East' if the story centers on MENA countries, sovereign AI funds, or regional hubs; otherwise 'Global'.",
    )
    category: str = Field(
        ...,
        description="Short 1-2 word category such as 'AI Infra', 'Foundation Models', 'Policy', 'Enterprise AI', 'Robotics', or 'Funding'.",
    )
    translations: Optional[MultilingualTranslations] = Field(
        default=None,
        description="Required when is_ai_news is True. Null when is_ai_news is False.",
    )


# ============================================================
# HELPERS
# ============================================================
def strip_html(raw: str) -> str:
    text = re.sub(r"<[^>]+>", " ", raw or "")
    text = unescape(text)
    return re.sub(r"\s+", " ", text).strip()


def extract_image_url(entry: feedparser.FeedParserDict, region: str) -> str:
    media_content = entry.get("media_content") or []
    for item in media_content:
        if isinstance(item, dict) and item.get("url"):
            return item["url"]

    media_thumb = entry.get("media_thumbnail") or []
    for item in media_thumb:
        if isinstance(item, dict) and item.get("url"):
            return item["url"]

    for link in entry.get("links") or []:
        if isinstance(link, dict) and str(link.get("type", "")).startswith("image/"):
            if link.get("href"):
                return link["href"]

    summary_html = entry.get("summary", "") or ""
    img_match = re.search(r'<img[^>]+src=["\']([^"\']+)["\']', summary_html)
    if img_match:
        return img_match.group(1)

    return FALLBACK_IMAGES.get(region, FALLBACK_IMAGES["Global"])


def parse_published_at(entry: feedparser.FeedParserDict) -> str:
    parsed = entry.get("published_parsed") or entry.get("updated_parsed")
    if parsed:
        dt = datetime.fromtimestamp(time.mktime(parsed), tz=timezone.utc)
        return dt.isoformat()
    return datetime.now(timezone.utc).isoformat()


def get_embedding(ai_client: genai.Client, text: str) -> list[float]:
    response = ai_client.models.embed_content(
        model=EMBEDDING_MODEL,
        contents=text,
        config=types.EmbedContentConfig(output_dimensionality=768),
    )
    return list(response.embeddings[0].values)


def is_duplicate_article(
    sb: Client, source_url: str, embedding: list[float]
) -> bool:
    existing = (
        sb.table("articles")
        .select("id")
        .eq("source_url", source_url)
        .limit(1)
        .execute()
    )
    if existing.data:
        return True

    rpc_res = sb.rpc(
        "match_recent_articles",
        {
            "query_embedding": embedding,
            "similarity_threshold": SIMILARITY_THRESHOLD,
            "lookback_hours": LOOKBACK_HOURS,
            "match_count": 1,
        },
    ).execute()

    return bool(rpc_res.data)


def analyze_and_translate(
    ai_client: genai.Client,
    title: str,
    summary: str,
    source_name: str,
    default_region: str,
) -> ArticleAnalysis:
    prompt = f"""
You are the editorial AI for lumdot (لومدوت), an executive AI news briefing app.
Analyze the following article and return structured JSON matching the schema.

Source: {source_name}
Default Feed Region Hint: {default_region}
Title: {title}
Summary: {summary[:2500]}

Rules:
1. Set is_ai_news = true ONLY if the article is genuinely about Artificial Intelligence, LLMs, AI infrastructure, AI startups, robotics, or AI regulation.
2. If is_ai_news is false, set translations = null.
3. If is_ai_news is true:
   - Tag region as "Middle East" if it involves MENA (UAE, Saudi Arabia, Qatar, Egypt, Bahrain, etc.), sovereign AI initiatives, or regional founders; otherwise "Global".
   - Write a crisp headline and a natural, authoritative 2-paragraph editorial brief (brief_p1 + brief_p2) with zero fluff.
   - Provide 3 concise "more" bullets: technical, business, and mena_impact.
   - Produce accurate, natural-sounding translations in ALL four languages:
     * en (English)
     * ar (Modern Standard Arabic, crisp editorial tone)
     * fr (French)
     * hi (Hindi in Devanagari script)
"""
    last_exc: Optional[Exception] = None
    for model_name in GENERATION_MODELS:
        for attempt in range(2):
            try:
                response = ai_client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        response_schema=ArticleAnalysis,
                        temperature=0.2,
                    ),
                )
                return ArticleAnalysis.model_validate_json(response.text)
            except Exception as exc:
                last_exc = exc
                wait_sec = 4 * (attempt + 1)
                logger.warning(
                    "Model %s attempt %d failed (%s); retrying in %ds",
                    model_name,
                    attempt + 1,
                    exc,
                    wait_sec,
                )
                time.sleep(wait_sec)
    assert last_exc is not None
    raise last_exc


# ============================================================
# MAIN PIPELINE
# ============================================================
def run_agent() -> None:
    gemini_key = os.environ.get("GEMINI_API_KEY")
    supabase_url = os.environ.get("SUPABASE_URL")
    supabase_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

    if not gemini_key or not supabase_url or not supabase_key:
        raise RuntimeError(
            "Missing required environment variables: "
            "GEMINI_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY"
        )

    ai_client = genai.Client(
        api_key=gemini_key,
        http_options=types.HttpOptions(timeout=120000),
    )
    sb: Client = create_client(supabase_url, supabase_key)

    inserted_count = 0
    skipped_non_ai = 0
    skipped_dup = 0

    for feed_cfg in FEEDS:
        logger.info("Fetching feed: %s", feed_cfg["name"])
        try:
            req = urllib.request.Request(
                feed_cfg["url"],
                headers={"User-Agent": "Mozilla/5.0 (compatible; lumdot-agent/1.0)"},
            )
            with urllib.request.urlopen(req, timeout=FEED_TIMEOUT_SECONDS) as resp:
                raw_feed = resp.read()
            parsed_feed = feedparser.parse(raw_feed)
        except Exception as exc:
            logger.warning("Failed to fetch feed %s: %s", feed_cfg["name"], exc)
            continue

        entries = (parsed_feed.entries or [])[:MAX_ENTRIES_PER_FEED]
        logger.info("Fetched %d entries from %s", len(entries), feed_cfg["name"])

        for entry in entries:
            source_url = entry.get("link") or ""
            title = strip_html(entry.get("title") or "")
            summary = strip_html(
                entry.get("summary") or entry.get("description") or ""
            )

            if not source_url or not title:
                continue

            embed_input = f"{title}\n{summary[:600]}"
            try:
                embedding = get_embedding(ai_client, embed_input)
                if is_duplicate_article(sb, source_url, embedding):
                    skipped_dup += 1
                    logger.info("Duplicate skipped: %s", title[:70])
                    continue

                analysis = analyze_and_translate(
                    ai_client=ai_client,
                    title=title,
                    summary=summary,
                    source_name=feed_cfg["name"],
                    default_region=feed_cfg["default_region"],
                )

                if not analysis.is_ai_news or not analysis.translations:
                    skipped_non_ai += 1
                    logger.info("Non-AI skipped: %s", title[:70])
                    continue

                image_url = extract_image_url(entry, analysis.region)
                published_at = parse_published_at(entry)

                record = {
                    "source_url": source_url,
                    "source_name": feed_cfg["name"],
                    "image_url": image_url,
                    "region": analysis.region,
                    "category": analysis.category,
                    "published_at": published_at,
                    "translations": analysis.translations.model_dump(),
                    "embedding": embedding,
                }

                sb.table("articles").insert(record).execute()
                inserted_count += 1
                logger.info(
                    "Inserted [%s | %s]: %s",
                    analysis.region,
                    analysis.category,
                    analysis.translations.en.headline,
                )

            except Exception as exc:
                logger.exception("Error processing '%s': %s", title[:60], exc)

    logger.info(
        "Run complete — inserted: %d, duplicates skipped: %d, non-AI skipped: %d",
        inserted_count,
        skipped_dup,
        skipped_non_ai,
    )


if __name__ == "__main__":
    run_agent()
