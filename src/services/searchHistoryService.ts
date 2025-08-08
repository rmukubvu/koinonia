import AsyncStorage from '@react-native-async-storage/async-storage';

const SEARCH_HISTORY_KEY = '@koinonia_search_history';
const MAX_SEARCH_HISTORY = 10;

export interface SearchHistoryItem {
  id: string;
  query: string;
  timestamp: Date;
  category?: string;
}

class SearchHistoryService {
  private cache: SearchHistoryItem[] | null = null;

  async getSearchHistory(): Promise<SearchHistoryItem[]> {
    try {
      if (this.cache) {
        return this.cache;
      }

      const stored = await AsyncStorage.getItem(SEARCH_HISTORY_KEY);
      if (!stored) {
        this.cache = [];
        return [];
      }

      const parsed = JSON.parse(stored);
      const history = parsed.map((item: any) => ({
        ...item,
        timestamp: new Date(item.timestamp),
      }));

      this.cache = history;
      return history;
    } catch (error) {
      console.error('Error getting search history:', error);
      return [];
    }
  }

  async addSearchQuery(query: string, category?: string): Promise<void> {
    try {
      if (!query.trim()) return;

      const history = await this.getSearchHistory();
      
      // Remove existing entry with same query and category
      const filteredHistory = history.filter(
        item => !(item.query.toLowerCase() === query.toLowerCase() && item.category === category)
      );

      // Add new entry at the beginning
      const newItem: SearchHistoryItem = {
        id: Date.now().toString(),
        query: query.trim(),
        timestamp: new Date(),
        category,
      };

      const updatedHistory = [newItem, ...filteredHistory].slice(0, MAX_SEARCH_HISTORY);
      
      await AsyncStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updatedHistory));
      this.cache = updatedHistory;
    } catch (error) {
      console.error('Error adding search query:', error);
    }
  }

  async removeSearchQuery(id: string): Promise<void> {
    try {
      const history = await this.getSearchHistory();
      const updatedHistory = history.filter(item => item.id !== id);
      
      await AsyncStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updatedHistory));
      this.cache = updatedHistory;
    } catch (error) {
      console.error('Error removing search query:', error);
    }
  }

  async clearSearchHistory(): Promise<void> {
    try {
      await AsyncStorage.removeItem(SEARCH_HISTORY_KEY);
      this.cache = [];
    } catch (error) {
      console.error('Error clearing search history:', error);
    }
  }

  async getSearchSuggestions(query: string, category?: string): Promise<string[]> {
    try {
      const history = await this.getSearchHistory();
      const lowerQuery = query.toLowerCase();
      
      // Filter history based on query and category
      const filtered = history.filter(item => {
        const matchesQuery = item.query.toLowerCase().includes(lowerQuery);
        const matchesCategory = !category || category === 'all' || item.category === category;
        return matchesQuery && matchesCategory;
      });

      // Return unique suggestions
      const suggestions = filtered
        .map(item => item.query)
        .filter((query, index, array) => array.indexOf(query) === index)
        .slice(0, 5);

      return suggestions;
    } catch (error) {
      console.error('Error getting search suggestions:', error);
      return [];
    }
  }

  // Get popular search terms (most frequently searched)
  async getPopularSearches(category?: string): Promise<string[]> {
    try {
      const history = await this.getSearchHistory();
      
      // Filter by category if specified
      const filtered = category && category !== 'all' 
        ? history.filter(item => item.category === category)
        : history;

      // Count frequency of each query
      const queryCount: { [key: string]: number } = {};
      filtered.forEach(item => {
        const query = item.query.toLowerCase();
        queryCount[query] = (queryCount[query] || 0) + 1;
      });

      // Sort by frequency and return top 5
      const popular = Object.entries(queryCount)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([query]) => query);

      return popular;
    } catch (error) {
      console.error('Error getting popular searches:', error);
      return [];
    }
  }

  // Get recent searches (last 5)
  async getRecentSearches(category?: string): Promise<SearchHistoryItem[]> {
    try {
      const history = await this.getSearchHistory();
      
      // Filter by category if specified
      const filtered = category && category !== 'all' 
        ? history.filter(item => item.category === category)
        : history;

      return filtered.slice(0, 5);
    } catch (error) {
      console.error('Error getting recent searches:', error);
      return [];
    }
  }
}

export const searchHistoryService = new SearchHistoryService();
