import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const INSTAGRAM_USERNAME = 'samriddhi.photo';
const CACHE_TTL_MS = 30 * 60 * 1000; // Auto-refresh every 30 minutes
const DATA_DIR = path.join(__dirname, 'data');
const ARCHIVE_FILE = path.join(DATA_DIR, 'samriddhi_archive.json');

interface SamriddhiPostRecord {
  id: string;
  shortcode: string;
  permalink: string;
  displayUrl: string;
  localImage?: string;
  caption: string;
  title: string;
  tag: string;
  badge: string;
  aspect: string;
  isVideo: boolean;
  likeCount: number;
  viewCount: number;
  commentCount: number;
  timestamp: number;
  lastCheckedAt: number;
}

interface SamriddhiArchive {
  profile: {
    username: string;
    fullName: string;
    followersCount: number;
    postsCount: number;
  };
  lastSyncedAt: number;
  posts: Record<string, SamriddhiPostRecord>;
}

interface CuratedMeta {
  title: string;
  tag: string;
  badge: string;
  localImage?: string;
  aspect?: string;
  defaultCaption?: string;
  defaultLikes?: number;
  defaultViews?: number;
}

const CURATED_METADATA: Record<string, CuratedMeta> = {
  Ddd_90CAStm: {
    title: 'Joyful Candid Bride & Radiant Smile',
    tag: 'Candid Smile',
    badge: 'Candid Bride',
    localImage: '/images/instagram_candid_bride_smile.jpg',
    aspect: 'aspect-[3/4]',
    defaultCaption: '#candidbride #bridecandid #candidweddingphotography #bridemoments #indianbride #bridalportrait',
    defaultLikes: 19,
  },
  Dc6Lvk4gcKU: {
    title: 'Two Sides One Story — Bride & Groom Couple Session',
    tag: 'Bride & Groom',
    badge: 'Couple Goals',
    localImage: '/images/instagram_post_bride_groom.jpg',
    aspect: 'aspect-square',
    defaultCaption: '#twosidesonestory #standingwithyou #brideandgroom #weddinginspirations #realweddings #couplegoals',
    defaultLikes: 19,
  },
  'Ddd-pyoBiH5': {
    title: 'Radiant Bridal Candid & Makeup Portrait',
    tag: 'Candid Bridal',
    badge: 'Candid Portrait',
    localImage: '/images/instagram_post_candid_bride.webp',
    aspect: 'aspect-square',
    defaultCaption: '#marriage #bridalmakeup #weddingphoto #weddingphotography #photoofday',
    defaultLikes: 15,
  },
  DdOE7ipAetG: {
    title: 'Two Sides One Story — Bride & Sister Portrait',
    tag: 'Bride Sister',
    badge: 'Bride & Sister',
    localImage: '/images/instagram_post_ddoe7ip.jpg',
    aspect: 'aspect-[3/2]',
    defaultCaption: '#twosidesonestory #standingwithyou #brideandsister #sistergoals #samriddhiphoto',
    defaultLikes: 15,
  },
  Dc8c4VZgWBv: {
    title: 'Bridal Mehndi Art & Henna Photoshoot',
    tag: 'Mehndi Art Session',
    badge: 'Bridal Henna',
    localImage: '/images/instagram_post_mehndi.jpg',
    aspect: 'aspect-square',
    defaultCaption: '#mehndidesign #mehndiartist #hennaart #mehndilove #trendingmehndi #mehndiphotoshoot',
    defaultLikes: 14,
  },
  DWFFe1sE_3F: {
    title: 'Sacred Varmala & Royal Marriage Ceremony',
    tag: 'Sacred Varmala',
    badge: 'Marriage Rituals',
    localImage: '/images/instagram_featured_post.jpg',
    aspect: 'aspect-[3/4]',
    defaultCaption: '#varmala #weddingrituals #sacredwedding #emotions @samriddhi.photo',
    defaultLikes: 12,
  },
  'DWFHOuQk-_A': {
    title: 'Royal Marriage Ceremony & Couple Portraiture',
    tag: 'Royal Couple',
    badge: 'Royal Couple',
    localImage: '/images/instagram_heritage_couple.jpg',
    aspect: 'aspect-[3/4]',
    defaultCaption: '#royalwedding #indianwedding #traditionalattire #heritage @samriddhi.photo',
    defaultLikes: 11,
  },
  Ddv1v4bgeXt: {
    title: 'Wedding Ring & Indirapuram Shadi Moments',
    tag: 'Wedding Ring',
    badge: 'Shadi Season',
    aspect: 'aspect-[3/4]',
    defaultCaption: '#indirapuram #shadi #shadiseason #weddingring #weddingsutra #weddingphotoshoot',
    defaultLikes: 16,
  },
  DdOHbORAanZ: {
    title: 'Sangeet & Wedding Dance Celebration',
    tag: 'Wedding Dance',
    badge: 'Sangeet Dance',
    aspect: 'aspect-[3/4]',
    defaultCaption: '#weddingdance #weddingphotographers #indainwedding #shadiseason',
    defaultLikes: 16,
  },
  Dd_tbZAgeIX: {
    title: 'Shadi Season Bridal & Couple Highlights',
    tag: 'Shadi Season',
    badge: 'Wedding Story',
    aspect: 'aspect-[3/4]',
    defaultCaption: '#shadi #shadiseason #weddingsutra #weddingphotoshoot #weddinginspirations',
    defaultLikes: 7,
  },
};

function deriveTitleAndTag(caption: string, shortcode: string, isVideo: boolean): { title: string; tag: string; badge: string } {
  const curated = CURATED_METADATA[shortcode];
  if (curated) {
    return { title: curated.title, tag: curated.tag, badge: curated.badge };
  }

  const cleanLines = caption
    .split('\n')
    .map((line) => line.replace(/#[\w\u0900-\u097F]+/g, '').replace(/@[\w.]+/g, '').trim())
    .filter((line) => line.length >= 4);

  const lower = caption.toLowerCase();
  let tag = isVideo ? 'Wedding Reel' : 'Wedding Photo';
  let badge = isVideo ? 'Trending Reel' : 'Top Post';

  if (lower.includes('dance') || lower.includes('sangeet')) {
    tag = 'Wedding Dance';
    badge = 'Sangeet Dance';
  } else if (lower.includes('mehndi') || lower.includes('henna')) {
    tag = 'Mehndi Art';
    badge = 'Bridal Henna';
  } else if (lower.includes('haldi')) {
    tag = 'Haldi Ceremony';
    badge = 'Haldi Shoot';
  } else if (lower.includes('ring') || lower.includes('engagement') || lower.includes('sagaai')) {
    tag = 'Ring Ceremony';
    badge = 'Engagement';
  } else if (lower.includes('prewedding') || lower.includes('pre-wedding')) {
    tag = 'Pre-Wedding';
    badge = 'Couple Shoot';
  } else if (lower.includes('candid') || lower.includes('bride')) {
    tag = 'Candid Bridal';
    badge = 'Bridal Portrait';
  } else if (lower.includes('varmala') || lower.includes('jaimala')) {
    tag = 'Varmala Ceremony';
    badge = 'Wedding Rituals';
  }

  const title = cleanLines[0]
    ? cleanLines[0].slice(0, 72)
    : `${tag} — @${INSTAGRAM_USERNAME}`;

  return { title, tag, badge };
}

function loadArchive(): SamriddhiArchive {
  try {
    if (fs.existsSync(ARCHIVE_FILE)) {
      const raw = fs.readFileSync(ARCHIVE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as SamriddhiArchive;
      if (parsed && parsed.posts) {
        return parsed;
      }
    }
  } catch {
    // Fall back to seeded archive
  }

  const now = Date.now();
  const seeded: Record<string, SamriddhiPostRecord> = {};
  for (const [shortcode, meta] of Object.entries(CURATED_METADATA)) {
    seeded[shortcode] = {
      id: `ig-${shortcode}`,
      shortcode,
      permalink: `https://www.instagram.com/p/${shortcode}/`,
      displayUrl: '',
      localImage: meta.localImage,
      caption: meta.defaultCaption || '',
      title: meta.title,
      tag: meta.tag,
      badge: meta.badge,
      aspect: meta.aspect || 'aspect-square',
      isVideo: false,
      likeCount: meta.defaultLikes || 0,
      viewCount: meta.defaultViews || 0,
      commentCount: 0,
      timestamp: 0,
      lastCheckedAt: 0,
    };
  }

  return {
    profile: {
      username: INSTAGRAM_USERNAME,
      fullName: 'Smriti Photo Kumbh',
      followersCount: 28,
      postsCount: 14,
    },
    lastSyncedAt: 0,
    posts: seeded,
  };
}

function saveArchive(archive: SamriddhiArchive): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(ARCHIVE_FILE, JSON.stringify(archive, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not persist samriddhi archive:', err);
  }
}

function extractShortcodeFromPermalink(permalink: string): string | null {
  const match = permalink.match(/\/(?:p|reel|tv)\/([A-Za-z0-9_-]+)/);
  return match ? match[1] : null;
}

function aspectFromDimensions(dimensions?: { width?: number; height?: number }): string {
  if (!dimensions?.width || !dimensions?.height) return 'aspect-square';
  const ratio = dimensions.width / dimensions.height;
  if (ratio < 0.85) return 'aspect-[3/4]';
  if (ratio > 1.2) return 'aspect-[3/2]';
  return 'aspect-square';
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function parseFormattedCount(raw: string): number {
  const cleaned = raw.trim().replace(/,/g, '').toUpperCase();
  if (cleaned.endsWith('K')) {
    return Math.round(parseFloat(cleaned.slice(0, -1)) * 1000);
  }
  if (cleaned.endsWith('M')) {
    return Math.round(parseFloat(cleaned.slice(0, -1)) * 1000000);
  }
  const num = parseInt(cleaned, 10);
  return Number.isFinite(num) ? num : 0;
}

async function fetchProfileEmbedPosts(archive: SamriddhiArchive): Promise<Set<string>> {
  const updatedShortcodes = new Set<string>();
  const url = `https://www.instagram.com/${INSTAGRAM_USERNAME}/embed/`;

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0',
    },
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error(`Instagram profile embed returned HTTP ${response.status}`);
  }

  const html = await response.text();
  const marker = '"contextJSON":';
  const idx = html.indexOf(marker);
  if (idx === -1) {
    return updatedShortcodes;
  }

  // Extract balanced JSON string literal after "contextJSON":
  let i = idx + marker.length;
  while (i < html.length && html[i] !== '"') i++;
  if (i >= html.length) return updatedShortcodes;

  let j = i + 1;
  let escaped = false;
  while (j < html.length) {
    const ch = html[j];
    if (escaped) {
      escaped = false;
    } else if (ch === '\\') {
      escaped = true;
    } else if (ch === '"') {
      break;
    }
    j++;
  }

  const rawJsonString = JSON.parse(html.slice(i, j + 1)) as string;
  const parsed = JSON.parse(rawJsonString) as {
    context?: {
      username?: string;
      full_name?: string;
      followers_count?: number;
      posts_count?: number;
      graphql_media?: Array<{
        shortcode_media?: Record<string, any>;
      }>;
    };
  };

  const ctx = parsed?.context;
  if (!ctx) return updatedShortcodes;

  archive.profile = {
    username: ctx.username || INSTAGRAM_USERNAME,
    fullName: ctx.full_name || archive.profile.fullName,
    followersCount: typeof ctx.followers_count === 'number' ? ctx.followers_count : archive.profile.followersCount,
    postsCount: typeof ctx.posts_count === 'number' ? ctx.posts_count : archive.profile.postsCount,
  };

  const mediaList = Array.isArray(ctx.graphql_media) ? ctx.graphql_media : [];
  const now = Date.now();

  for (const entry of mediaList) {
    const sm = (entry.shortcode_media || entry) as Record<string, any>;
    const shortcode = sm?.shortcode as string | undefined;
    if (!shortcode) continue;

    const captionEdges = sm?.edge_media_to_caption?.edges;
    const caption = Array.isArray(captionEdges) && captionEdges[0]?.node?.text
      ? String(captionEdges[0].node.text)
      : (archive.posts[shortcode]?.caption || '');

    const isVideo = Boolean(sm?.is_video);
    const likeCount = Number(sm?.edge_liked_by?.count ?? archive.posts[shortcode]?.likeCount ?? 0);
    const viewCount = Number(sm?.video_view_count ?? sm?.view_count ?? archive.posts[shortcode]?.viewCount ?? 0);
    const commentCount = Number(sm?.edge_media_to_comment?.count ?? archive.posts[shortcode]?.commentCount ?? 0);
    const displayUrl = String(sm?.display_url || sm?.thumbnail_src || archive.posts[shortcode]?.displayUrl || '');
    const timestamp = Number(sm?.taken_at_timestamp || archive.posts[shortcode]?.timestamp || 0);
    const curated = CURATED_METADATA[shortcode];
    const derived = deriveTitleAndTag(caption, shortcode, isVideo);
    const aspect = curated?.aspect || aspectFromDimensions(sm?.dimensions);

    archive.posts[shortcode] = {
      id: `ig-${shortcode}`,
      shortcode,
      permalink: isVideo
        ? `https://www.instagram.com/reel/${shortcode}/`
        : `https://www.instagram.com/p/${shortcode}/`,
      displayUrl,
      localImage: curated?.localImage || archive.posts[shortcode]?.localImage,
      caption,
      title: derived.title,
      tag: derived.tag,
      badge: derived.badge,
      aspect,
      isVideo,
      likeCount,
      viewCount,
      commentCount,
      timestamp,
      lastCheckedAt: now,
    };
    updatedShortcodes.add(shortcode);
  }

  return updatedShortcodes;
}

async function refreshSinglePostEmbed(archive: SamriddhiArchive, shortcode: string): Promise<void> {
  const existing = archive.posts[shortcode];
  const url = `https://www.instagram.com/p/${shortcode}/embed/captioned/`;

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) return;
    const html = await response.text();

    // Verify post belongs to samriddhi.photo if username appears
    const ownerMatch = html.match(/class="UsernameText"[^>]*>([^<]+)</) || html.match(/class="CaptionUsername"[^>]*>([^<]+)</);
    if (ownerMatch && ownerMatch[1].trim().toLowerCase() !== INSTAGRAM_USERNAME) {
      return;
    }

    const likesMatch =
      html.match(/likeCountClick[^>]*>(\d[\d,.]*[KMkm]?)\s+likes?/i) ||
      html.match(/>(\d[\d,.]*[KMkm]?)\s+likes?</i);
    const viewsMatch =
      html.match(/>(\d[\d,.]*[KMkm]?)\s+views?</i) ||
      html.match(/"video_view_count":(\d+)/);
    const commentsMatch = html.match(/View all\s+(\d[\d,.]*[KMkm]?)\s+comments?/i);
    const isVideo = /EmbeddedMediaVideo|class="VideoSprite"/i.test(html);

    let displayUrl = existing?.displayUrl || '';
    const imgMatch = html.match(/class="EmbeddedMediaImage"[^>]*src="([^"]+)"/) ||
      html.match(/src="(https:\/\/[^"]+cdninstagram\.com\/v\/t51\.[^"]+)"/);
    if (imgMatch && imgMatch[1]) {
      displayUrl = decodeHtmlEntities(imgMatch[1]);
    }

    let caption = existing?.caption || '';
    const capMatch = html.match(/<div class="Caption"[^>]*>([\s\S]*?)<\/div>/);
    if (capMatch && capMatch[1]) {
      const stripped = decodeHtmlEntities(
        capMatch[1]
          .replace(/<a[^>]*class="CaptionUsername"[^>]*>[\s\S]*?<\/a>/i, '')
          .replace(/<br\s*\/?>/gi, '\n')
          .replace(/<[^>]+>/g, ' ')
      )
        .replace(/\s+\n/g, '\n')
        .replace(/[ \t]{2,}/g, ' ')
        .trim();
      if (stripped.length > 2) {
        caption = stripped;
      }
    }

    const likeCount = likesMatch ? parseFormattedCount(likesMatch[1]) : (existing?.likeCount || 0);
    const viewCount = viewsMatch ? parseFormattedCount(viewsMatch[1]) : (existing?.viewCount || 0);
    const commentCount = commentsMatch ? parseFormattedCount(commentsMatch[1]) : (existing?.commentCount || 0);
    const curated = CURATED_METADATA[shortcode];
    const derived = deriveTitleAndTag(caption, shortcode, isVideo);

    archive.posts[shortcode] = {
      id: `ig-${shortcode}`,
      shortcode,
      permalink: existing?.permalink || `https://www.instagram.com/p/${shortcode}/`,
      displayUrl,
      localImage: curated?.localImage || existing?.localImage,
      caption,
      title: derived.title,
      tag: derived.tag,
      badge: derived.badge,
      aspect: curated?.aspect || existing?.aspect || 'aspect-square',
      isVideo: isVideo || existing?.isVideo || false,
      likeCount,
      viewCount,
      commentCount,
      timestamp: existing?.timestamp || 0,
      lastCheckedAt: Date.now(),
    };
  } catch {
    // Keep existing record if transient network failure occurs
  }
}

async function syncFromGraphApiIfAvailable(
  archive: SamriddhiArchive,
  token?: string,
  userId?: string
): Promise<void> {
  const cleanToken = (token || process.env.INSTAGRAM_ACCESS_TOKEN || '').trim();
  if (!cleanToken) return;

  const fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count';
  const baseUrl = userId && userId.trim()
    ? `https://graph.facebook.com/v19.0/${encodeURIComponent(userId.trim())}/media`
    : 'https://graph.instagram.com/me/media';

  try {
    const res = await fetch(`${baseUrl}?fields=${encodeURIComponent(fields)}&access_token=${encodeURIComponent(cleanToken)}&limit=50`, {
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return;
    const json = (await res.json()) as { data?: Array<Record<string, any>> };
    if (!Array.isArray(json.data)) return;

    const now = Date.now();
    for (const item of json.data) {
      const permalink = String(item.permalink || '');
      const shortcode = extractShortcodeFromPermalink(permalink);
      if (!shortcode) continue;

      const isVideo = item.media_type === 'VIDEO';
      let viewCount = Number(archive.posts[shortcode]?.viewCount || 0);

      if (isVideo && item.id) {
        try {
          const insRes = await fetch(
            `https://graph.facebook.com/v19.0/${encodeURIComponent(String(item.id))}/insights?metric=plays,video_views&access_token=${encodeURIComponent(cleanToken)}`,
            { signal: AbortSignal.timeout(4000) }
          );
          if (insRes.ok) {
            const insJson = (await insRes.json()) as { data?: Array<{ name?: string; values?: Array<{ value?: number }> }> };
            const metricVal = insJson.data?.[0]?.values?.[0]?.value;
            if (typeof metricVal === 'number') {
              viewCount = Math.max(viewCount, metricVal);
            }
          }
        } catch {
          // Insights only apply to Business/Creator tokens
        }
      }

      const caption = String(item.caption || archive.posts[shortcode]?.caption || '');
      const likeCount = typeof item.like_count === 'number'
        ? item.like_count
        : (archive.posts[shortcode]?.likeCount || 0);
      const commentCount = typeof item.comments_count === 'number'
        ? item.comments_count
        : (archive.posts[shortcode]?.commentCount || 0);
      const displayUrl = String(item.thumbnail_url || item.media_url || archive.posts[shortcode]?.displayUrl || '');
      const timestamp = item.timestamp ? Math.floor(new Date(String(item.timestamp)).getTime() / 1000) : 0;
      const curated = CURATED_METADATA[shortcode];
      const derived = deriveTitleAndTag(caption, shortcode, isVideo);

      archive.posts[shortcode] = {
        id: `ig-${shortcode}`,
        shortcode,
        permalink,
        displayUrl,
        localImage: curated?.localImage || archive.posts[shortcode]?.localImage,
        caption,
        title: derived.title,
        tag: derived.tag,
        badge: derived.badge,
        aspect: curated?.aspect || archive.posts[shortcode]?.aspect || 'aspect-square',
        isVideo,
        likeCount,
        viewCount,
        commentCount,
        timestamp,
        lastCheckedAt: now,
      };
    }
  } catch {
    // Optional Graph API enhancement failed silently
  }
}

let inMemoryArchive: SamriddhiArchive = loadArchive();
let syncInFlight: Promise<SamriddhiArchive> | null = null;

async function syncSamriddhiTopPosts(
  force = false,
  token?: string,
  userId?: string
): Promise<SamriddhiArchive> {
  const isFresh = !force && inMemoryArchive.lastSyncedAt > 0 && Date.now() - inMemoryArchive.lastSyncedAt < CACHE_TTL_MS;
  if (isFresh && !token) {
    return inMemoryArchive;
  }

  if (syncInFlight) {
    return syncInFlight;
  }

  syncInFlight = (async () => {
    try {
      const updatedFromProfile = await fetchProfileEmbedPosts(inMemoryArchive).catch(() => new Set<string>());
      await syncFromGraphApiIfAvailable(inMemoryArchive, token, userId);

      // Refresh any tracked shortcodes that weren't in the top-6 profile embed response
      const remaining = Object.keys(inMemoryArchive.posts).filter(
        (sc) => !updatedFromProfile.has(sc)
      );

      // Process in small batches of 3 to avoid throttling
      for (let i = 0; i < remaining.length; i += 3) {
        const batch = remaining.slice(i, i + 3);
        await Promise.all(batch.map((sc) => refreshSinglePostEmbed(inMemoryArchive, sc)));
      }

      inMemoryArchive.lastSyncedAt = Date.now();
      saveArchive(inMemoryArchive);
    } finally {
      syncInFlight = null;
    }
    return inMemoryArchive;
  })();

  return syncInFlight;
}

function getRankedTop10(archive: SamriddhiArchive) {
  const allPosts = Object.values(archive.posts);

  // Rank strictly by Views + Likes (most liked and most viewed first)
  const sorted = allPosts.sort((a, b) => {
    const scoreA = a.viewCount + a.likeCount;
    const scoreB = b.viewCount + b.likeCount;
    if (scoreB !== scoreA) return scoreB - scoreA;
    if (b.likeCount !== a.likeCount) return b.likeCount - a.likeCount;
    if (b.commentCount !== a.commentCount) return b.commentCount - a.commentCount;
    return b.timestamp - a.timestamp;
  });

  return sorted.slice(0, 10).map((post, idx) => {
    const imageUrl = post.localImage
      ? post.localImage
      : post.displayUrl
      ? `/api/instagram/image-proxy?url=${encodeURIComponent(post.displayUrl)}`
      : '/images/instagram_featured_post.jpg';

    return {
      ...post,
      rank: idx + 1,
      engagementScore: post.viewCount + post.likeCount,
      imageUrl,
    };
  });
}

function isAllowedInstagramCdnUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return host.endsWith('.cdninstagram.com') || host.endsWith('.fbcdn.net');
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // 1. Live Auto-Ranked Top 10 @samriddhi.photo Posts API
  app.get('/api/instagram/top-samriddhi', async (req: Request, res: Response) => {
    try {
      const forceRefresh = req.query.refresh === '1' || req.query.refresh === 'true';
      const headerToken = typeof req.headers['x-ig-token'] === 'string' ? req.headers['x-ig-token'] : undefined;
      const headerUserId = typeof req.headers['x-ig-user-id'] === 'string' ? req.headers['x-ig-user-id'] : undefined;

      const archive = await syncSamriddhiTopPosts(forceRefresh, headerToken, headerUserId);
      const top10 = getRankedTop10(archive);

      res.json({
        success: true,
        profile: archive.profile,
        lastSyncedAt: archive.lastSyncedAt,
        totalTracked: Object.keys(archive.posts).length,
        posts: top10,
      });
    } catch (err: unknown) {
      const fallbackTop10 = getRankedTop10(inMemoryArchive);
      res.json({
        success: true,
        profile: inMemoryArchive.profile,
        lastSyncedAt: inMemoryArchive.lastSyncedAt,
        totalTracked: Object.keys(inMemoryArchive.posts).length,
        posts: fallbackTop10,
        warning: err instanceof Error ? err.message : 'Serving cached top 10 archive',
      });
    }
  });

  // 2. Secure Instagram CDN Image Proxy (for dynamically discovered posts)
  app.get('/api/instagram/image-proxy', async (req: Request, res: Response) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    if (!rawUrl || !isAllowedInstagramCdnUrl(rawUrl)) {
      res.status(400).send('Invalid or disallowed image URL');
      return;
    }

    try {
      const upstream = await fetch(rawUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          Referer: 'https://www.instagram.com/',
        },
        signal: AbortSignal.timeout(10000),
      });

      if (!upstream.ok) {
        res.status(upstream.status).send('Image fetch failed');
        return;
      }

      const contentType = upstream.headers.get('content-type') || 'image/jpeg';
      if (!contentType.startsWith('image/')) {
        res.status(415).send('Unsupported content type');
        return;
      }

      const arrayBuf = await upstream.arrayBuffer();
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(Buffer.from(arrayBuf));
    } catch {
      res.status(502).send('Failed to proxy Instagram image');
    }
  });

  // 3. Vite Dev Middleware vs Static Production Build
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smriti Photo Kumbh server running on http://0.0.0.0:${PORT}`);
    // Initial background sync + automatic 30-min refresh timer
    syncSamriddhiTopPosts(true).catch(() => {});
    setInterval(() => {
      syncSamriddhiTopPosts(true).catch(() => {});
    }, CACHE_TTL_MS);
  });
}

startServer();
