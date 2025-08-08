import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  FlatList,
  Modal,
  Pressable,
  Animated,
} from 'react-native';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';
import { searchHistoryService, SearchHistoryItem } from '@/services/searchHistoryService';

interface VideoSearchBarProps {
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  onSearch?: (query: string) => void;
  onClear?: () => void;
  autoFocus?: boolean;
  editable?: boolean;
  category?: string;
}

export const VideoSearchBar: React.FC<VideoSearchBarProps> = ({
  placeholder = 'Search videos...',
  value: controlledValue,
  onChangeText,
  onSearch,
  onClear,
  autoFocus = false,
  editable = true,
  category,
}) => {
  const [internalValue, setInternalValue] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<SearchHistoryItem[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  
  const inputRef = useRef<TextInput>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  
  const value = controlledValue !== undefined ? controlledValue : internalValue;

  // Load recent searches when component mounts or category changes
  useEffect(() => {
    loadRecentSearches();
  }, [category]);

  // Update suggestions when search text changes
  useEffect(() => {
    if (value.length > 0) {
      loadSuggestions(value);
    } else {
      setSuggestions([]);
      loadRecentSearches();
    }
  }, [value, category]);

  // Animate suggestions panel
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: showSuggestions ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [showSuggestions, fadeAnim]);

  const loadSuggestions = useCallback(async (query: string) => {
    try {
      const suggestions = await searchHistoryService.getSearchSuggestions(query, category);
      setSuggestions(suggestions);
    } catch (error) {
      console.error('Error loading suggestions:', error);
      setSuggestions([]);
    }
  }, [category]);

  const loadRecentSearches = useCallback(async () => {
    try {
      const recent = await searchHistoryService.getRecentSearches(category);
      setRecentSearches(recent);
    } catch (error) {
      console.error('Error loading recent searches:', error);
      setRecentSearches([]);
    }
  }, [category]);

  const handleChangeText = (text: string) => {
    if (controlledValue === undefined) {
      setInternalValue(text);
    }
    onChangeText?.(text);
  };

  const handleSearch = async (query?: string) => {
    const searchQuery = query || value;
    if (!searchQuery.trim()) return;

    // Add to search history
    await searchHistoryService.addSearchQuery(searchQuery.trim(), category);
    
    // Hide suggestions
    setShowSuggestions(false);
    inputRef.current?.blur();
    
    // Trigger search
    onSearch?.(searchQuery.trim());
    
    // Reload recent searches
    loadRecentSearches();
  };

  const handleClear = () => {
    if (controlledValue === undefined) {
      setInternalValue('');
    }
    onClear?.();
    onChangeText?.('');
    setSuggestions([]);
    loadRecentSearches();
    inputRef.current?.focus();
  };

  const handleFocus = () => {
    setIsFocused(true);
    setShowSuggestions(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
    // Delay hiding suggestions to allow for suggestion tap
    setTimeout(() => setShowSuggestions(false), 150);
  };

  const handleSuggestionPress = (suggestion: string) => {
    handleChangeText(suggestion);
    handleSearch(suggestion);
  };

  const handleRemoveRecentSearch = async (id: string) => {
    await searchHistoryService.removeSearchQuery(id);
    loadRecentSearches();
  };

  const renderSuggestionItem = ({ item }: { item: string }) => (
    <TouchableOpacity
      style={styles.suggestionItem}
      onPress={() => handleSuggestionPress(item)}
    >
      <Text style={styles.suggestionIcon}>🔍</Text>
      <Text style={styles.suggestionText}>{item}</Text>
    </TouchableOpacity>
  );

  const renderRecentItem = ({ item }: { item: SearchHistoryItem }) => (
    <View style={styles.recentItem}>
      <TouchableOpacity
        style={styles.recentItemContent}
        onPress={() => handleSuggestionPress(item.query)}
      >
        <Text style={styles.recentIcon}>🕒</Text>
        <View style={styles.recentTextContainer}>
          <Text style={styles.recentText}>{item.query}</Text>
          {item.category && item.category !== 'all' && (
            <Text style={styles.recentCategory}>{item.category}</Text>
          )}
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => handleRemoveRecentSearch(item.id)}
      >
        <Text style={styles.removeIcon}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  const renderSuggestionsContent = () => {
    if (value.length > 0 && suggestions.length > 0) {
      return (
        <View>
          <Text style={styles.sectionTitle}>Suggestions</Text>
          <FlatList
            data={suggestions}
            renderItem={renderSuggestionItem}
            keyExtractor={(item, index) => `suggestion-${index}`}
            scrollEnabled={false}
          />
        </View>
      );
    }

    if (value.length === 0 && recentSearches.length > 0) {
      return (
        <View>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Searches</Text>
            <TouchableOpacity
              onPress={async () => {
                await searchHistoryService.clearSearchHistory();
                loadRecentSearches();
              }}
            >
              <Text style={styles.clearAllText}>Clear All</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={recentSearches}
            renderItem={renderRecentItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        </View>
      );
    }

    return null;
  };

  return (
    <View style={styles.container}>
      <View style={[styles.searchContainer, isFocused && styles.searchContainerFocused]}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          ref={inputRef}
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textSecondary}
          value={value}
          onChangeText={handleChangeText}
          onSubmitEditing={() => handleSearch()}
          onFocus={handleFocus}
          onBlur={handleBlur}
          autoFocus={autoFocus}
          editable={editable}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
        />
        {value.length > 0 && (
          <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
            <Text style={styles.clearIcon}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      <Modal
        visible={showSuggestions}
        transparent
        animationType="none"
        onRequestClose={() => setShowSuggestions(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowSuggestions(false)}
        >
          <Animated.View
            style={[
              styles.suggestionsContainer,
              {
                opacity: fadeAnim,
                transform: [
                  {
                    translateY: fadeAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-10, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            {renderSuggestionsContent()}
          </Animated.View>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    zIndex: 1000,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchContainerFocused: {
    borderColor: COLORS.primary,
    shadowOpacity: 0.2,
  },
  searchIcon: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginRight: SPACING.sm,
  },
  input: {
    flex: 1,
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
    paddingVertical: 0,
  },
  clearButton: {
    padding: SPACING.xs,
    marginLeft: SPACING.sm,
  },
  clearIcon: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  suggestionsContainer: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.md,
    marginTop: 80, // Adjust based on search bar position
    borderRadius: 12,
    maxHeight: 300,
    elevation: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  clearAllText: {
    ...TYPOGRAPHY.body,
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  suggestionIcon: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginRight: SPACING.sm,
  },
  suggestionText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
    flex: 1,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  recentItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  recentIcon: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginRight: SPACING.sm,
  },
  recentTextContainer: {
    flex: 1,
  },
  recentText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
  },
  recentCategory: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  removeButton: {
    padding: SPACING.xs,
    marginLeft: SPACING.sm,
  },
  removeIcon: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
});
