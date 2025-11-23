import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Activity, BarChart2, TrendingUp, TrendingDown, Radio, AlertTriangle, Zap, DollarSign, Search, ExternalLink } from 'lucide-react';
import Layout from './components/Layout';
import CyberCard from './components/CyberCard';
import Chart from './components/Chart';
import { fetchMarketData, fetchCoinHistory, searchCoins, fetchCoinDetails } from './services/cryptoService';
import { analyzeMarket, generateNewsFeed } from './services/geminiService';
import { Coin, ChartPoint, MarketSentiment, NewsItem, TimeRange } from './types';

const App: React.FC = () => {
  const [coins, setCoins] = useState<Coin[]>([]);
  const [selectedCoin, setSelectedCoin] = useState<Coin | null>(null);
  const [historyData, setHistoryData] = useState<ChartPoint[]>([]);
  const [sentiment, setSentiment] = useState<MarketSentiment | null>(null);
  const [news, setNews] = useState<NewsItem[]>([]);
  
  const [loadingCoins, setLoadingCoins] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const [timeRange, setTimeRange] = useState<TimeRange>('7');

  // Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize Data
  useEffect(() => {
    const init = async () => {
      const marketData = await fetchMarketData();
      setCoins(marketData);
      setLoadingCoins(false);

      if (marketData.length > 0) {
        setSelectedCoin(marketData[0]);
        // Trigger AI analysis on initial load
        setLoadingAI(true);
        try {
            // Run parallel AI tasks
            const [sentimentResult, newsResult] = await Promise.all([
                analyzeMarket(marketData),
                generateNewsFeed(marketData)
            ]);
            setSentiment(sentimentResult);
            setNews(newsResult);
        } catch(e) {
            console.error(e);
        } finally {
            setLoadingAI(false);
        }
      }
    };
    init();
  }, []);

  // Fetch chart when selected coin or time range changes
  useEffect(() => {
    if (selectedCoin) {
      setLoadingHistory(true);
      // Pass the current price so fallback data can be generated relative to it if API fails
      const currentPrice = selectedCoin.current_price || 0;
      
      fetchCoinHistory(selectedCoin.id, timeRange, currentPrice).then(data => {
        setHistoryData(data);
        setLoadingHistory(false);
      });
    }
  }, [selectedCoin, timeRange]);

  // Handle Search
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (query.length > 1) {
      setIsSearching(true);
      searchTimeoutRef.current = setTimeout(async () => {
        const results = await searchCoins(query);
        setSearchResults(results);
        setIsSearching(false);
      }, 500);
    } else {
      setSearchResults([]);
      setIsSearching(false);
    }
  };

  const handleSelectSearchResult = async (coinId: string) => {
    setSearchQuery('');
    setSearchResults([]);
    setLoadingHistory(true); // Show loading on chart immediately
    
    // check if already in list
    const existing = coins.find(c => c.id === coinId);
    if (existing) {
        setSelectedCoin(existing);
    } else {
        // Fetch full details
        const details = await fetchCoinDetails(coinId);
        if (details) {
            setSelectedCoin(details);
            // Optionally add to list or just view it
            // Let's add it to the top of the list for this session
            setCoins(prev => [details, ...prev.filter(c => c.id !== details.id)]);
        }
    }
  };

  const getPriceChangeColor = (val: number) => val >= 0 ? 'text-cyber-neonGreen' : 'text-cyber-neonRed';
  const getPriceChangeIcon = (val: number) => val >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />;

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Market List (3 cols) */}
        <div className="lg:col-span-3 space-y-6">
          <CyberCard title="Market Watch" icon={<BarChart2 className="w-4 h-4" />} className="h-[600px] flex flex-col">
            
            {/* Search Input */}
            <div className="mb-4 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-gray-500" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-10 pr-3 py-2 border border-cyber-gray bg-cyber-black text-white text-sm focus:outline-none focus:border-cyber-neonBlue focus:ring-1 focus:ring-cyber-neonBlue placeholder-gray-600 font-mono transition-colors"
                  placeholder="SEARCH_ASSET..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                />
                {/* Search Results Dropdown */}
                {searchQuery.length > 1 && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-cyber-dark border border-cyber-neonBlue/50 z-50 max-h-60 overflow-y-auto cyber-scrollbar shadow-[0_0_20px_rgba(0,243,255,0.2)]">
                        {isSearching ? (
                            <div className="p-3 text-xs text-cyber-neonBlue animate-pulse font-mono">SCANNING_DATABASE...</div>
                        ) : searchResults.length > 0 ? (
                            searchResults.map(res => (
                                <div 
                                    key={res.id} 
                                    className="p-2 hover:bg-cyber-neonBlue/20 cursor-pointer flex items-center gap-2 border-b border-white/5 last:border-0"
                                    onClick={() => handleSelectSearchResult(res.id)}
                                >
                                    <img src={res.thumb} alt="" className="w-4 h-4" />
                                    <span className="text-sm text-white font-bold">{res.symbol}</span>
                                    <span className="text-xs text-gray-400 truncate">{res.name}</span>
                                </div>
                            ))
                        ) : (
                            <div className="p-3 text-xs text-gray-500 font-mono">NO_MATCH_FOUND</div>
                        )}
                    </div>
                )}
            </div>

            <div className="overflow-y-auto cyber-scrollbar flex-1 pr-2 space-y-2">
              {loadingCoins ? (
                [...Array(8)].map((_, i) => (
                  <div key={i} className="h-16 bg-white/5 animate-pulse rounded"></div>
                ))
              ) : (
                coins.map(coin => (
                  <div 
                    key={coin.id}
                    onClick={() => setSelectedCoin(coin)}
                    className={`
                      p-3 rounded border cursor-pointer transition-all hover:bg-white/5 flex items-center justify-between
                      ${selectedCoin?.id === coin.id ? 'border-cyber-neonBlue bg-cyber-neonBlue/10' : 'border-transparent hover:border-white/10'}
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <img src={coin.image} alt={coin.name} className="w-8 h-8 rounded-full" />
                      <div>
                        <div className="font-bold text-sm text-white">{coin.symbol.toUpperCase()}</div>
                        <div className="text-xs text-gray-400">{coin.name}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-sm">${coin.current_price.toLocaleString()}</div>
                      <div className={`flex items-center justify-end gap-1 text-xs font-mono ${getPriceChangeColor(coin.price_change_percentage_24h)}`}>
                        {Math.abs(coin.price_change_percentage_24h).toFixed(2)}%
                        {getPriceChangeIcon(coin.price_change_percentage_24h)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CyberCard>
        </div>

        {/* Center Column: Chart & AI Analysis (6 cols) */}
        <div className="lg:col-span-6 space-y-6">
          <CyberCard 
            title={selectedCoin ? `${selectedCoin.name} / USD ANALYSIS` : 'CHART'} 
            icon={<Activity className="w-4 h-4" />} 
            className="h-[500px] flex flex-col"
            borderColor="blue"
          >
             <div className="flex items-center justify-end gap-2 mb-2 px-4">
                 {(['1', '7', '30', '365'] as TimeRange[]).map((range) => (
                     <button
                        key={range}
                        onClick={() => setTimeRange(range)}
                        className={`
                            px-2 py-1 text-[10px] font-mono border transition-all
                            ${timeRange === range 
                                ? 'border-cyber-neonBlue bg-cyber-neonBlue/20 text-cyber-neonBlue shadow-[0_0_10px_rgba(0,243,255,0.3)]' 
                                : 'border-gray-700 text-gray-500 hover:border-gray-500 hover:text-gray-300'}
                        `}
                     >
                        {range === '1' ? '24H' : range === '365' ? '1Y' : `${range}D`}
                     </button>
                 ))}
             </div>
             <div className="flex-1 w-full pb-4">
               <Chart 
                  data={historyData} 
                  loading={loadingHistory} 
                  color={selectedCoin?.price_change_percentage_24h && selectedCoin.price_change_percentage_24h < 0 ? '#ff2a2a' : '#00f3ff'}
                />
             </div>
          </CyberCard>

          <CyberCard title="AI SENTIMENT ANALYSIS" icon={<Zap className="w-4 h-4" />} className="min-h-[200px]" borderColor="pink">
             {loadingAI ? (
               <div className="flex flex-col items-center justify-center h-40 gap-4">
                 <div className="w-full max-w-xs h-1 bg-gray-800 rounded overflow-hidden">
                   <div className="h-full bg-cyber-neonPink animate-[width_2s_ease-in-out_infinite] w-1/2"></div>
                 </div>
                 <p className="font-mono text-xs text-cyber-neonPink animate-pulse">ESTABLISHING NEURAL LINK...</p>
               </div>
             ) : sentiment ? (
               <div className="space-y-4">
                 <div className="flex items-center justify-between">
                   <div className="flex items-center gap-4">
                     <div className={`
                       w-16 h-16 rounded-full border-4 flex items-center justify-center font-bold text-xl font-display shadow-[0_0_15px_currentColor]
                       ${sentiment.score > 60 ? 'border-cyber-neonGreen text-cyber-neonGreen' : sentiment.score < 40 ? 'border-cyber-neonRed text-cyber-neonRed' : 'border-cyber-neonYellow text-cyber-neonYellow'}
                     `}>
                       {sentiment.score}
                     </div>
                     <div>
                        <div className="text-xs text-gray-400 uppercase tracking-widest">Market Mood</div>
                        <div className={`text-2xl font-display font-bold ${sentiment.score > 60 ? 'text-cyber-neonGreen' : sentiment.score < 40 ? 'text-cyber-neonRed' : 'text-cyber-neonYellow'}`}>
                          {sentiment.label.toUpperCase()}
                        </div>
                     </div>
                   </div>
                   <div className="text-right hidden sm:block">
                     <div className="text-xs text-gray-500 font-mono">MODEL: GEMINI-2.5-FLASH</div>
                     <div className="text-xs text-gray-500 font-mono">STATUS: ONLINE</div>
                   </div>
                 </div>

                 <div className="bg-black/40 p-3 border-l-2 border-cyber-neonPink text-sm text-gray-300 font-mono leading-relaxed">
                   <span className="text-cyber-neonPink mr-2">{'>'}</span>
                   {sentiment.summary}
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <div className="text-xs text-cyber-neonGreen font-bold uppercase mb-1">Bullish Vectors</div>
                      {sentiment.bullish_factors.map((factor, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-gray-400">
                          <span className="text-cyber-neonGreen mt-0.5">+</span> {factor}
                        </div>
                      ))}
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs text-cyber-neonRed font-bold uppercase mb-1">Bearish Vectors</div>
                      {sentiment.bearish_factors.map((factor, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-gray-400">
                          <span className="text-cyber-neonRed mt-0.5">-</span> {factor}
                        </div>
                      ))}
                    </div>
                 </div>
               </div>
             ) : (
               <div className="text-center text-gray-500 py-8">UNABLE TO CONNECT TO AI CORE</div>
             )}
          </CyberCard>
        </div>

        {/* Right Column: Details & News (3 cols) */}
        <div className="lg:col-span-3 space-y-6">
          {/* Coin Details */}
          <CyberCard title="Asset Details" icon={<DollarSign className="w-4 h-4" />} borderColor="green">
             {selectedCoin ? (
               <div className="space-y-4">
                 <div className="flex justify-between items-center pb-2 border-b border-white/5">
                   <span className="text-gray-400 text-sm">Market Cap Rank</span>
                   <span className="font-mono text-cyber-neonBlue">#{selectedCoin.market_cap_rank}</span>
                 </div>
                 <div className="flex justify-between items-center pb-2 border-b border-white/5">
                    <span className="text-gray-400 text-sm">Market Cap</span>
                    <span className="font-mono text-white text-sm">${(selectedCoin.market_cap / 1e9).toFixed(2)}B</span>
                 </div>
                 <div className="flex justify-between items-center pb-2 border-b border-white/5">
                    <span className="text-gray-400 text-sm">24h High</span>
                    <span className="font-mono text-cyber-neonGreen text-sm">${selectedCoin.high_24h.toLocaleString()}</span>
                 </div>
                 <div className="flex justify-between items-center pb-2 border-b border-white/5">
                    <span className="text-gray-400 text-sm">24h Low</span>
                    <span className="font-mono text-cyber-neonRed text-sm">${selectedCoin.low_24h.toLocaleString()}</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">Volume</span>
                    <span className="font-mono text-white text-sm">${(selectedCoin.total_volume / 1e6).toFixed(2)}M</span>
                 </div>
               </div>
             ) : <div className="text-gray-500 text-sm text-center">NO ASSET SELECTED</div>}
          </CyberCard>

          {/* News Feed */}
          <CyberCard title="Global Intel Feed" icon={<Radio className="w-4 h-4" />} className="flex-1 min-h-[400px]" borderColor="red">
             <div className="space-y-4 h-full">
               {loadingAI ? (
                  <div className="space-y-3">
                    {[1,2,3].map(i => (
                      <div key={i} className="flex gap-2">
                         <div className="w-1 h-full bg-cyber-neonRed/20"></div>
                         <div className="flex-1 space-y-1">
                           <div className="h-3 bg-gray-800 rounded w-3/4 animate-pulse"></div>
                           <div className="h-2 bg-gray-800 rounded w-1/2 animate-pulse"></div>
                         </div>
                      </div>
                    ))}
                  </div>
               ) : news.length > 0 ? (
                 <div className="flex flex-col gap-4">
                   {news.map((item) => (
                     <a 
                        key={item.id} 
                        href={item.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="relative pl-3 border-l-2 border-gray-800 hover:border-cyber-neonRed transition-colors group block"
                     >
                       <div className="flex justify-between items-start mb-1">
                         <span className="text-[10px] text-cyber-neonBlue font-mono uppercase border border-cyber-neonBlue/20 px-1 rounded">{item.source}</span>
                         <span className="text-[10px] text-gray-500 font-mono">{item.timestamp}</span>
                       </div>
                       <h4 className="text-sm font-bold text-gray-200 group-hover:text-cyber-neonRed transition-colors leading-tight mb-1 flex gap-2 items-start">
                           {item.title}
                           {item.url && <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />}
                       </h4>
                       <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{item.snippet}</p>
                       <div className="mt-2 flex gap-2">
                          <span className={`text-[10px] px-1 rounded ${item.sentiment === 'Positive' ? 'bg-cyber-neonGreen/10 text-cyber-neonGreen' : item.sentiment === 'Negative' ? 'bg-cyber-neonRed/10 text-cyber-neonRed' : 'bg-gray-800 text-gray-400'}`}>
                            {item.sentiment}
                          </span>
                          {item.impact === 'High' && (
                             <span className="text-[10px] px-1 rounded bg-cyber-neonYellow/10 text-cyber-neonYellow flex items-center gap-1">
                               <AlertTriangle className="w-3 h-3" /> HIGH IMPACT
                             </span>
                          )}
                       </div>
                     </a>
                   ))}
                 </div>
               ) : (
                 <div className="text-center text-gray-600 text-xs py-10">NO INTEL DETECTED</div>
               )}
             </div>
          </CyberCard>
        </div>
      </div>
    </Layout>
  );
};

export default App;