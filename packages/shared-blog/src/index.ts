export type BlogPost = {
  id: string;
  title: string;
  excerpt: string;
  author: string;
  publishedAt: string;
  readMinutes: number;
  tags: string[];
  url: string;
  source: string;
};

export type FederationHighlight = {
  id: string;
  label: string;
  title: string;
  description: string;
  metric: string;
};

export type AdSlotSpec = {
  key: 'top-banner' | 'in-feed' | 'sidebar';
  label: string;
  width: number;
  height: number;
};

export type AdSlotDynamicData = AdSlotSpec & {
  advertiser: string;
  campaign: string;
  impressions: number;
  clicks: number;
  ctrPercent: number;
  spendUsd: number;
};

export const blogSite = {
  title: 'Shared News Journal',
  subtitle:
    'Live headlines synced across Next.js, Vite + React, and SvelteKit from a shared data layer.',
  cta: 'Read latest headlines'
};

export const fallbackBlogPosts: BlogPost[] = [
  {
    id: 'design-system-stacks',
    title: 'Building One Design System for Three Frontend Stacks',
    excerpt:
      'How to keep brand consistency when React and Svelte coexist in the same product.',
    author: 'Rajan',
    publishedAt: '2026-02-19',
    readMinutes: 6,
    tags: ['design-system', 'monorepo', 'frontend'],
    url: '#',
    source: 'Shared fallback'
  },
  {
    id: 'ads-without-layout-shift',
    title: 'Ad Placements Without Breaking Blog Layout',
    excerpt:
      'Reserve stable ad containers so content does not jump when ad networks load.',
    author: 'Rajan',
    publishedAt: '2026-02-18',
    readMinutes: 4,
    tags: ['ads', 'performance', 'cls'],
    url: '#',
    source: 'Shared fallback'
  },
  {
    id: 'shared-data-contracts',
    title: 'Shared Data Contracts That Survive Framework Changes',
    excerpt:
      'Use typed content models to make app migration less risky over time.',
    author: 'Rajan',
    publishedAt: '2026-02-16',
    readMinutes: 5,
    tags: ['typescript', 'architecture'],
    url: '#',
    source: 'Shared fallback'
  }
];

export const federationHighlights: FederationHighlight[] = [
  {
    id: 'edge-cache',
    label: 'Edge Cache',
    title: '48ms median feed delivery',
    description: 'Regional caches keep headline snapshots close to every app shell.',
    metric: 'Cache hit 97%'
  },
  {
    id: 'schema-sync',
    label: 'Schema Sync',
    title: 'Shared contracts across frameworks',
    description: 'Type-safe content models travel with every micro-frontend.',
    metric: '0 breaking deploys'
  },
  {
    id: 'render-burst',
    label: 'Render Burst',
    title: 'Staggered hydration on arrival',
    description: 'Progressive mounts make the feed feel instant everywhere.',
    metric: 'CLS 0.02'
  }
];

export const adSlots: AdSlotSpec[] = [
  { key: 'top-banner', label: 'Top Banner', width: 728, height: 90 },
  { key: 'in-feed', label: 'In Feed', width: 336, height: 280 },
  { key: 'sidebar', label: 'Sidebar', width: 300, height: 250 }
];

const adCampaigns: Record<AdSlotSpec['key'], { advertiser: string; campaign: string }> = {
  'top-banner': {
    advertiser: 'Nimbus Devices',
    campaign: 'Launch Week - Smart Home Pro'
  },
  'in-feed': {
    advertiser: 'CloudKart',
    campaign: 'Weekend Tech Deals'
  },
  sidebar: {
    advertiser: 'PixelBank',
    campaign: 'Starter Credit Card Rewards'
  }
};

export function formatMeta(post: BlogPost): string {
  return `${post.author} | ${post.readMinutes} min read | ${post.publishedAt} | ${post.source}`;
}

function slotWeight(slotKey: AdSlotSpec['key']): number {
  if (slotKey === 'top-banner') return 1.45;
  if (slotKey === 'in-feed') return 1.15;
  return 1;
}

export function getDynamicAdSlotData(posts: BlogPost[], date = new Date()): AdSlotDynamicData[] {
  const safePosts = posts.length ? posts : fallbackBlogPosts;
  const daySeed = Number(date.toISOString().slice(0, 10).replace(/-/g, ''));
  const trafficBase = safePosts.length * 890;

  return adSlots.map((slot, index) => {
    const campaign = adCampaigns[slot.key];
    const weight = slotWeight(slot.key);
    const impressions = Math.round((trafficBase + ((daySeed + index * 17) % 1800)) * weight);
    const clicks = Math.max(12, Math.round(impressions * (0.011 + index * 0.003)));
    const ctrPercent = Number(((clicks / impressions) * 100).toFixed(2));
    const spendUsd = Number((impressions * (2.2 + index * 0.6) / 1000).toFixed(2));

    return {
      ...slot,
      advertiser: campaign.advertiser,
      campaign: campaign.campaign,
      impressions,
      clicks,
      ctrPercent,
      spendUsd
    };
  });
}

type NewsArticle = {
  source?: { id?: string | null; name?: string | null };
  author?: string | null;
  title?: string | null;
  description?: string | null;
  url?: string | null;
  publishedAt?: string | null;
};

type NewsResponse = {
  status?: string;
  totalResults?: number;
  articles?: NewsArticle[];
};

export const NEWS_BASE_URL = 'https://saurav.tech/NewsAPI';

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function safeDate(date?: string | null): string {
  if (!date) return 'Unknown date';
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toISOString().slice(0, 10);
}

function toBlogPost(article: NewsArticle, index: number, category: string): BlogPost {
  const title = (article.title || 'Untitled headline').trim();
  const description = (article.description || 'No summary available yet.').trim();
  const author = (article.author || 'Unknown reporter').trim();
  const sourceName = (article.source?.name || 'Unknown source').trim();
  const publishedAt = safeDate(article.publishedAt);
  const link = article.url || '#';

  return {
    id: `${toSlug(title)}-${index}`,
    title,
    excerpt: description,
    author,
    publishedAt,
    readMinutes: 3,
    tags: [category, 'news'],
    url: link,
    source: sourceName
  };
}

export async function fetchTopHeadlinePosts(options?: {
  category?: string;
  country?: string;
  limit?: number;
}): Promise<BlogPost[]> {
  const category = options?.category || 'technology';
  const country = options?.country || 'us';
  const limit = options?.limit || 8;
  const endpoint = `${NEWS_BASE_URL}/top-headlines/category/${category}/${country}.json`;

  try {
    const response = await fetch(endpoint, { cache: 'no-store' });
    if (!response.ok) {
      return fallbackBlogPosts;
    }

    const payload = (await response.json()) as NewsResponse;
    const list = payload.articles || [];
    if (!list.length) {
      return fallbackBlogPosts;
    }

    return list.slice(0, limit).map((article, index) => toBlogPost(article, index, category));
  } catch {
    return fallbackBlogPosts;
  }
}
