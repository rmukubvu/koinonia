import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { EventCategory, EVENT_CATEGORIES } from '@/utils/eventModels';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';

interface CategoryFilterProps {
  selectedCategory: string;
  onCategorySelect: (categoryId: string) => void;
  showAll?: boolean;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  selectedCategory,
  onCategorySelect,
  showAll = true,
}) => {
  const categories = showAll 
    ? [{ id: 'all', name: 'All', description: '', color: COLORS.primary, icon: '📅' }, ...EVENT_CATEGORIES]
    : EVENT_CATEGORIES;

  const renderCategory = (category: EventCategory | { id: string; name: string; description: string; color: string; icon: string }) => {
    const isSelected = selectedCategory === category.id;
    
    return (
      <TouchableOpacity
        key={category.id}
        style={[
          styles.categoryButton,
          isSelected && styles.selectedCategoryButton,
          { borderColor: category.color },
          isSelected && { backgroundColor: category.color + '20' },
        ]}
        onPress={() => onCategorySelect(category.id)}
        activeOpacity={0.7}
      >
        <Text style={styles.categoryIcon}>{category.icon}</Text>
        <Text
          style={[
            styles.categoryText,
            isSelected && styles.selectedCategoryText,
            isSelected && { color: category.color },
          ]}
        >
          {category.name}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}
      >
        {categories.map(renderCategory)}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  scrollView: {
    flexGrow: 0,
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginRight: SPACING.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    minHeight: 40,
  },
  selectedCategoryButton: {
    borderWidth: 2,
  },
  categoryIcon: {
    fontSize: 16,
    marginRight: SPACING.xs,
  },
  categoryText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    fontWeight: '500',
    fontSize: 14,
  },
  selectedCategoryText: {
    fontWeight: '600',
  },
});
