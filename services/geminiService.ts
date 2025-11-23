import { GoogleGenAI, Type } from "@google/genai";
import { Coin, MarketSentiment, NewsItem } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeMarket = async (coins: Coin[]): Promise<MarketSentiment | null> => {
  if (!coins || coins.length === 0) return null;

  const topCoins = coins.slice(0, 5).map(c => 
    `${c.name} ($${c.current_price}, 24h: ${c.price_change_percentage_24h.toFixed(2)}%)`
  ).join(', ');

  const prompt = `
    Analyze the current crypto market status based on these top coins: ${topCoins}.
    Act as a cyberpunk market analyst AI named "NEXUS-7".
    Determine the overall market sentiment score (0-100) and label.
    0-20: Extreme Fear, 21-40: Fear, 41-60: Neutral, 61-80: Greed, 81-100: Extreme Greed.
    Provide a concise, edgy, cyberpunk-style summary of the market.
    List 2 bullish factors and 2 bearish factors based on the price action.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER },
            label: { type: Type.STRING },
            summary: { type: Type.STRING },
            bullish_factors: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            bearish_factors: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            }
          },
          required: ["score", "label", "summary", "bullish_factors", "bearish_factors"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as MarketSentiment;
    }
    return null;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return null;
  }
};

export const generateNewsFeed = async (coins: Coin[]): Promise<NewsItem[]> => {
  // Use googleSearch tool to get real news
  const searchQueries = coins.slice(0, 3).map(c => c.name).join(' and ');
  
  const prompt = `
    Search for the latest, breaking news stories specifically about ${searchQueries} or the general crypto market from the last 24 hours.
    
    Return a list of 4 news items in valid JSON format (do not use markdown code blocks, just raw JSON).
    Each item must have:
    - id (unique string)
    - title (headline)
    - source (news outlet name)
    - timestamp (e.g. "2h ago")
    - snippet (short summary)
    - url (the direct link to the article found in search)
    - impact ("High", "Medium", or "Low")
    - sentiment ("Positive", "Negative", or "Neutral")
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        // googleSearch is used to find real URLs. 
        // responseSchema is NOT used here because it is incompatible with tools in some contexts, 
        // and we want the model to flexibly extract URLs from the search tool into the JSON.
        tools: [{googleSearch: {}}], 
      }
    });

    let jsonString = response.text || "[]";
    
    // Clean up if the model wraps it in markdown
    jsonString = jsonString.replace(/```json/g, '').replace(/```/g, '').trim();

    try {
        const items = JSON.parse(jsonString);
        // Sometimes groundingChunks has better URLs, but we trust the model to extract them into the JSON 
        // as requested. If the array is empty or malformed, we return empty.
        if (Array.isArray(items)) {
            return items as NewsItem[];
        }
    } catch (e) {
        console.error("Failed to parse news JSON", e);
    }

    return [];

  } catch (error) {
    console.error("Gemini News Error:", error);
    return [];
  }
}