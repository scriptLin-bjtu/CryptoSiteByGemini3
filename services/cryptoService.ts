import { Coin, ChartPoint } from '../types';

const COINGECKO_API_URL = 'https://api.coingecko.com/api/v3';

// Mock data for fallback when API fails
const MOCK_MARKET_DATA: Coin[] = [
  {
    id: 'bitcoin',
    symbol: 'btc',
    name: 'Bitcoin',
    image: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
    current_price: 64230.50,
    market_cap: 1200000000000,
    market_cap_rank: 1,
    total_volume: 35000000000,
    price_change_percentage_24h: 2.5,
    high_24h: 65100,
    low_24h: 63000
  },
  {
    id: 'ethereum',
    symbol: 'eth',
    name: 'Ethereum',
    image: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
    current_price: 3450.20,
    market_cap: 400000000000,
    market_cap_rank: 2,
    total_volume: 15000000000,
    price_change_percentage_24h: -1.2,
    high_24h: 3550,
    low_24h: 3400
  },
  {
    id: 'solana',
    symbol: 'sol',
    name: 'Solana',
    image: 'https://assets.coingecko.com/coins/images/4128/large/solana.png',
    current_price: 145.80,
    market_cap: 65000000000,
    market_cap_rank: 5,
    total_volume: 4000000000,
    price_change_percentage_24h: 5.8,
    high_24h: 148,
    low_24h: 135
  },
  {
    id: 'ripple',
    symbol: 'xrp',
    name: 'XRP',
    image: 'https://assets.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png',
    current_price: 0.62,
    market_cap: 34000000000,
    market_cap_rank: 6,
    total_volume: 1200000000,
    price_change_percentage_24h: 0.5,
    high_24h: 0.63,
    low_24h: 0.61
  },
  {
    id: 'dogecoin',
    symbol: 'doge',
    name: 'Dogecoin',
    image: 'https://assets.coingecko.com/coins/images/5/large/dogecoin.png',
    current_price: 0.16,
    market_cap: 23000000000,
    market_cap_rank: 8,
    total_volume: 800000000,
    price_change_percentage_24h: -2.1,
    high_24h: 0.17,
    low_24h: 0.15
  },
  {
    id: 'cardano',
    symbol: 'ada',
    name: 'Cardano',
    image: 'https://assets.coingecko.com/coins/images/975/large/cardano.png',
    current_price: 0.45,
    market_cap: 16000000000,
    market_cap_rank: 10,
    total_volume: 400000000,
    price_change_percentage_24h: 1.1,
    high_24h: 0.46,
    low_24h: 0.44
  }
];

// Helper to generate realistic looking fallback data when API limits are hit
const generateFallbackData = (basePrice: number, days: number): ChartPoint[] => {
  const points: ChartPoint[] = [];
  const now = Date.now();
  const isIntraday = days === 1;
  const pointCount = isIntraday ? 48 : 50; 
  const intervalMs = (days * 24 * 60 * 60 * 1000) / pointCount;

  // We want the chart to end at the current price (basePrice)
  // So we generate prices backwards from now
  const prices: number[] = [];
  let currentSimPrice = basePrice;
  
  // The last point is the current price
  prices.push(currentSimPrice);

  for (let i = 1; i < pointCount; i++) {
    // Volatility: Higher for longer periods
    const volatility = isIntraday ? 0.005 : 0.03;
    const change = 1 + (Math.random() * volatility * 2 - volatility);
    
    // Reverse logic: to go back in time, we divide by change if change > 1 (price went up), etc.
    // simplistic random walk reverse
    currentSimPrice = currentSimPrice / change;
    prices.unshift(currentSimPrice);
  }

  for (let i = 0; i < pointCount; i++) {
    const timestamp = now - ((pointCount - 1 - i) * intervalMs);
    const date = new Date(timestamp);
    
    // Consistent formatting
    const dateStr = isIntraday 
      ? date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit'})
      : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    points.push({
      date: dateStr,
      price: prices[i]
    });
  }
  return points;
};

export const fetchMarketData = async (): Promise<Coin[]> => {
  try {
    const response = await fetch(
      `${COINGECKO_API_URL}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=15&page=1&sparkline=false&price_change_percentage=24h`
    );
    if (!response.ok) {
      throw new Error('Failed to fetch market data');
    }
    return await response.json();
  } catch (error) {
    console.warn("CoinGecko API Error (Market Data), using fallback:", error);
    return MOCK_MARKET_DATA;
  }
};

export const fetchCoinDetails = async (coinId: string): Promise<Coin | null> => {
  try {
    const response = await fetch(
      `${COINGECKO_API_URL}/coins/markets?vs_currency=usd&ids=${coinId}&order=market_cap_desc&sparkline=false&price_change_percentage=24h`
    );
    if (!response.ok) {
        throw new Error('Failed to fetch coin details');
    }
    const data = await response.json();
    return data.length > 0 ? data[0] : null;
  } catch (error) {
    console.warn("CoinGecko Details Error, checking mocks:", error);
    // Check if it's in our mock data
    const mockCoin = MOCK_MARKET_DATA.find(c => c.id === coinId);
    return mockCoin || null;
  }
}

export const searchCoins = async (query: string): Promise<any[]> => {
  try {
    const response = await fetch(`${COINGECKO_API_URL}/search?query=${encodeURIComponent(query)}`);
    if (!response.ok) {
      throw new Error('Failed to search coins');
    }
    const data = await response.json();
    return data.coins || [];
  } catch (error) {
    console.warn("CoinGecko Search Error:", error);
    return [];
  }
};

export const fetchCoinHistory = async (coinId: string, days: string = '7', currentPrice: number = 0): Promise<ChartPoint[]> => {
  const numericDays = parseInt(days);
  // Ensure we have a valid fallback price if currentPrice is missing/zero
  const fallbackPrice = currentPrice > 0 ? currentPrice : 1000;

  try {
    const response = await fetch(
      `${COINGECKO_API_URL}/coins/${coinId}/market_chart?vs_currency=usd&days=${days}`
    );
    
    // Handle Rate Limiting (429) or other errors by returning fallback data without crashing
    if (!response.ok) {
      console.warn(`API Limit/Error for ${coinId} history (${response.status}). Using fallback data.`);
      return generateFallbackData(fallbackPrice, numericDays);
    }

    const data = await response.json();
    
    if (!data.prices || !Array.isArray(data.prices) || data.prices.length === 0) {
        return generateFallbackData(fallbackPrice, numericDays);
    }
    
    return data.prices.map((item: [number, number]) => {
      const date = new Date(item[0]);
      const dateStr = numericDays === 1 
        ? date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit'})
        : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      return {
        date: dateStr,
        price: item[1]
      };
    });
  } catch (error) {
    // Swallow the network error and show fallback
    console.warn("CoinGecko History Network Error (using fallback):", error);
    return generateFallbackData(fallbackPrice, numericDays);
  }
};