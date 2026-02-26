// Mock data for 10 merchant categories across channel tiers and campaign types

export const MERCHANT_CATEGORIES = [
  'Electronics', 'Fashion', 'Food & Grocery', 'Travel', 'Health & Beauty',
  'Home & Living', 'Entertainment', 'Finance', 'Education', 'Auto & Transport'
] as const;

export type MerchantCategory = typeof MERCHANT_CATEGORIES[number];

export const CHANNEL_TIERS = {
  T1: { label: 'Tier 1 — Amazon/Flipkart', channels: ['Amazon India', 'Flipkart'] },
  T2: { label: 'Tier 2 — Mid-Market', channels: ['Myntra', 'Nykaa', 'Swiggy', 'Zomato'] },
  T3: { label: 'Tier 3 — Long-Tail', channels: ['LocalBazaar', 'DealKart', 'ShopClues', 'SnapDeal'] },
} as const;

export type ChannelTier = keyof typeof CHANNEL_TIERS;

export const CAMPAIGN_TYPES = ['cashback', 'coupon', 'exclusive'] as const;
export type CampaignType = typeof CAMPAIGN_TYPES[number];

export const ALL_CHANNELS = Object.values(CHANNEL_TIERS).flatMap(t => t.channels);

export interface MerchantData {
  category: MerchantCategory;
  channel: string;
  channelTier: ChannelTier;
  campaignType: CampaignType;
  impressions: number;
  clicks: number;
  addToCarts: number;
  purchases: number;
  revenue: number;
  spend: number;
  ctr: number;
  conversionRate: number;
  roas: number;
  cpa: number;
  prevWeekConversions: number;
}

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function randInt(min: number, max: number) {
  return Math.floor(rand(min, max));
}

export function generateMockData(): MerchantData[] {
  const data: MerchantData[] = [];

  for (const category of MERCHANT_CATEGORIES) {
    for (const [tier, tierData] of Object.entries(CHANNEL_TIERS)) {
      for (const channel of tierData.channels) {
        for (const campaign of CAMPAIGN_TYPES) {
          const impressions = randInt(50000, 500000);
          const ctr = rand(0.02, 0.04);
          const clicks = Math.round(impressions * ctr);
          const addToCartRate = rand(0.08, 0.15);
          const addToCarts = Math.round(clicks * addToCartRate);
          const convRate = rand(0.15, 0.25);
          const purchases = Math.round(addToCarts * convRate);
          const avgOrderValue = rand(200, 5000);
          const revenue = Math.round(purchases * avgOrderValue);
          const spend = Math.round(revenue / rand(2, 8));
          const prevWeekConversions = Math.round(purchases * rand(0.7, 1.3));

          data.push({
            category,
            channel,
            channelTier: tier as ChannelTier,
            campaignType: campaign,
            impressions,
            clicks,
            addToCarts,
            purchases,
            revenue,
            spend,
            ctr,
            conversionRate: convRate,
            roas: revenue / spend,
            cpa: spend / (purchases || 1),
            prevWeekConversions,
          });
        }
      }
    }
  }

  return data;
}

// Event types for live stream
export interface StreamEvent {
  id: string;
  type: 'click' | 'add-to-cart' | 'purchase';
  timestamp: Date;
  category: MerchantCategory;
  channel: string;
  value?: number;
}

export function generateRandomEvent(): StreamEvent {
  const category = MERCHANT_CATEGORIES[randInt(0, MERCHANT_CATEGORIES.length)];
  const channel = ALL_CHANNELS[randInt(0, ALL_CHANNELS.length)];

  // Weighted event type: clicks most common, purchases least
  const r = Math.random();
  let type: StreamEvent['type'];
  let value: number | undefined;
  if (r < 0.65) {
    type = 'click';
  } else if (r < 0.88) {
    type = 'add-to-cart';
  } else {
    type = 'purchase';
    value = Math.round(rand(150, 8000));
  }

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    timestamp: new Date(),
    category,
    channel,
    value,
  };
}

// Anomaly detection
export interface AnomalyAlert {
  category: MerchantCategory;
  channel: string;
  dropPercent: number;
  probableCause: string;
  currentConv: number;
  prevConv: number;
}

const PROBABLE_CAUSES = [
  'Seasonal demand shift — category cooling after holiday spike',
  'Competitor flash sale detected on channel',
  'Deal expiry — top coupon expired 3 days ago',
  'Platform algorithm change — reduced organic visibility',
  'Inventory stockout on high-converting SKUs',
  'Payment gateway issues reported by users',
];

export function detectAnomalies(data: MerchantData[]): AnomalyAlert[] {
  const alerts: AnomalyAlert[] = [];

  // Aggregate by category+channel
  const grouped = new Map<string, { current: number; prev: number; category: MerchantCategory; channel: string }>();

  for (const d of data) {
    const key = `${d.category}|${d.channel}`;
    const existing = grouped.get(key) || { current: 0, prev: 0, category: d.category, channel: d.channel };
    existing.current += d.purchases;
    existing.prev += d.prevWeekConversions;
    grouped.set(key, existing);
  }

  for (const [, v] of grouped) {
    if (v.prev > 0) {
      const drop = ((v.prev - v.current) / v.prev) * 100;
      if (drop > 20) {
        alerts.push({
          category: v.category,
          channel: v.channel,
          dropPercent: Math.round(drop),
          probableCause: PROBABLE_CAUSES[randInt(0, PROBABLE_CAUSES.length)],
          currentConv: v.current,
          prevConv: v.prev,
        });
      }
    }
  }

  return alerts.sort((a, b) => b.dropPercent - a.dropPercent).slice(0, 6);
}
