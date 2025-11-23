export interface Coin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  price_change_percentage_24h: number;
  high_24h: number;
  low_24h: number;
}

export interface ChartPoint {
  date: string;
  price: number;
}

export interface MarketSentiment {
  score: number; // 0-100
  label: 'Extreme Fear' | 'Fear' | 'Neutral' | 'Greed' | 'Extreme Greed';
  summary: string;
  bullish_factors: string[];
  bearish_factors: string[];
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  timestamp: string;
  snippet: string;
  impact: 'High' | 'Medium' | 'Low';
  sentiment: 'Positive' | 'Negative' | 'Neutral';
  url?: string;
}

export type TimeRange = '1' | '7' | '30' | '365';