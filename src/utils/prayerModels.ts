import { PrayerCategory, PrayerRequest, PrayerResponse, ScriptureReference } from '@/services/aiService';

// Re-export types from aiService for convenience
export { PrayerCategory, PrayerRequest, PrayerResponse, ScriptureReference };

// Prayer history interface
export interface PrayerHistory {
  id: string;
  prayerRequest: PrayerRequest;
  prayerResponse: PrayerResponse;
  isFavorite: boolean;
  isShared: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Prayer statistics interface
export interface PrayerStats {
  totalPrayers: number;
  favoriteCategory: PrayerCategory;
  prayersThisWeek: number;
  prayersThisMonth: number;
  longestStreak: number;
  currentStreak: number;
  lastPrayerDate?: Date;
}

// Prayer sharing options
export interface PrayerSharingOptions {
  includeRequest: boolean;
  includePrayer: boolean;
  includeScripture: boolean;
  includeEncouragement: boolean;
  shareAnonymously: boolean;
}

// Prayer category display information
export interface PrayerCategoryInfo {
  category: PrayerCategory;
  displayName: string;
  description: string;
  icon: string;
  color: string;
  examples: string[];
}

// Default prayer categories with display information
export const PRAYER_CATEGORIES: PrayerCategoryInfo[] = [
  {
    category: PrayerCategory.HEALING,
    displayName: 'Healing',
    description: 'Physical, emotional, or spiritual healing',
    icon: '🙏',
    color: '#4CAF50',
    examples: [
      'Recovery from illness',
      'Emotional healing from trauma',
      'Spiritual restoration',
      'Healing for loved ones',
    ],
  },
  {
    category: PrayerCategory.GUIDANCE,
    displayName: 'Guidance',
    description: 'Divine wisdom for important decisions',
    icon: '🧭',
    color: '#2196F3',
    examples: [
      'Career decisions',
      'Relationship choices',
      'Life direction',
      'Financial decisions',
    ],
  },
  {
    category: PrayerCategory.THANKSGIVING,
    displayName: 'Thanksgiving',
    description: 'Gratitude and praise to God',
    icon: '🙌',
    color: '#FF9800',
    examples: [
      'Blessings received',
      'Answered prayers',
      'God\'s faithfulness',
      'Life milestones',
    ],
  },
  {
    category: PrayerCategory.PROTECTION,
    displayName: 'Protection',
    description: 'Safety and divine protection',
    icon: '🛡️',
    color: '#9C27B0',
    examples: [
      'Travel safety',
      'Family protection',
      'Spiritual warfare',
      'Safety from harm',
    ],
  },
  {
    category: PrayerCategory.PROVISION,
    displayName: 'Provision',
    description: 'God\'s provision for needs',
    icon: '🍞',
    color: '#795548',
    examples: [
      'Financial needs',
      'Job opportunities',
      'Daily necessities',
      'Housing needs',
    ],
  },
  {
    category: PrayerCategory.RELATIONSHIPS,
    displayName: 'Relationships',
    description: 'Healing and blessing in relationships',
    icon: '💕',
    color: '#E91E63',
    examples: [
      'Marriage restoration',
      'Family reconciliation',
      'Friendship healing',
      'Finding love',
    ],
  },
  {
    category: PrayerCategory.SPIRITUAL_GROWTH,
    displayName: 'Spiritual Growth',
    description: 'Growing closer to God',
    icon: '🌱',
    color: '#8BC34A',
    examples: [
      'Deeper faith',
      'Understanding scripture',
      'Overcoming sin',
      'Spiritual maturity',
    ],
  },
  {
    category: PrayerCategory.GENERAL,
    displayName: 'General',
    description: 'General prayers and requests',
    icon: '✨',
    color: '#607D8B',
    examples: [
      'Life challenges',
      'Peace and comfort',
      'Strength and courage',
      'General blessings',
    ],
  },
];

// Utility functions for prayer models
export const getPrayerCategoryInfo = (category: PrayerCategory): PrayerCategoryInfo => {
  return PRAYER_CATEGORIES.find(cat => cat.category === category) || PRAYER_CATEGORIES[PRAYER_CATEGORIES.length - 1];
};

export const getPrayerCategoryDisplayName = (category: PrayerCategory): string => {
  return getPrayerCategoryInfo(category).displayName;
};

export const getPrayerCategoryIcon = (category: PrayerCategory): string => {
  return getPrayerCategoryInfo(category).icon;
};

export const getPrayerCategoryColor = (category: PrayerCategory): string => {
  return getPrayerCategoryInfo(category).color;
};

export const getPrayerCategoryDescription = (category: PrayerCategory): string => {
  return getPrayerCategoryInfo(category).description;
};

export const getPrayerCategoryExamples = (category: PrayerCategory): string[] => {
  return getPrayerCategoryInfo(category).examples;
};

// Format scripture reference for display
export const formatScriptureReference = (scripture: ScriptureReference): string => {
  return `${scripture.book} ${scripture.chapter}:${scripture.verse}`;
};

// Format scripture with text for sharing
export const formatScriptureForSharing = (scripture: ScriptureReference): string => {
  return `"${scripture.text}" - ${formatScriptureReference(scripture)} (${scripture.version})`;
};

// Generate prayer sharing text
export const generatePrayerSharingText = (
  prayerResponse: PrayerResponse,
  options: PrayerSharingOptions
): string => {
  let sharingText = '';

  if (options.includeRequest && !options.shareAnonymously) {
    sharingText += `Prayer Request:\n${prayerResponse.prayerRequest.request}\n\n`;
  }

  if (options.includePrayer) {
    sharingText += `Prayer:\n${prayerResponse.generatedPrayer}\n\n`;
  }

  if (options.includeScripture && prayerResponse.scriptureReferences.length > 0) {
    sharingText += 'Scripture References:\n';
    prayerResponse.scriptureReferences.forEach(scripture => {
      sharingText += `${formatScriptureForSharing(scripture)}\n`;
    });
    sharingText += '\n';
  }

  if (options.includeEncouragement) {
    sharingText += `Encouragement:\n${prayerResponse.encouragement}\n\n`;
  }

  sharingText += 'Shared from Koinonia Global App 🙏';

  return sharingText.trim();
};

// Validate prayer request input
export const validatePrayerRequestInput = (
  request: string,
  category: PrayerCategory | null
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!request || request.trim().length === 0) {
    errors.push('Please enter your prayer request');
  }

  if (request && request.trim().length < 10) {
    errors.push('Prayer request must be at least 10 characters long');
  }

  if (request && request.length > 1000) {
    errors.push('Prayer request must be less than 1000 characters');
  }

  if (!category) {
    errors.push('Please select a prayer category');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Create prayer request object
export const createPrayerRequest = (
  category: PrayerCategory,
  request: string,
  isAnonymous: boolean = false,
  userName?: string,
  userLocation?: string
): PrayerRequest => {
  return {
    category,
    request: request.trim(),
    isAnonymous,
    userName: isAnonymous ? undefined : userName,
    userLocation,
    timestamp: new Date().toISOString(),
  };
};

// Calculate prayer statistics
export const calculatePrayerStats = (prayerHistory: PrayerHistory[]): PrayerStats => {
  if (prayerHistory.length === 0) {
    return {
      totalPrayers: 0,
      favoriteCategory: PrayerCategory.GENERAL,
      prayersThisWeek: 0,
      prayersThisMonth: 0,
      longestStreak: 0,
      currentStreak: 0,
    };
  }

  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Count prayers this week and month
  const prayersThisWeek = prayerHistory.filter(
    prayer => new Date(prayer.createdAt) >= oneWeekAgo
  ).length;

  const prayersThisMonth = prayerHistory.filter(
    prayer => new Date(prayer.createdAt) >= oneMonthAgo
  ).length;

  // Find favorite category
  const categoryCount: Record<string, number> = {};
  prayerHistory.forEach(prayer => {
    const category = prayer.prayerRequest.category;
    categoryCount[category] = (categoryCount[category] || 0) + 1;
  });

  const favoriteCategory = Object.keys(categoryCount).reduce((a, b) =>
    categoryCount[a] > categoryCount[b] ? a : b
  ) as PrayerCategory;

  // Calculate streaks (simplified - consecutive days with prayers)
  const sortedPrayers = prayerHistory
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  let lastDate: Date | null = null;

  sortedPrayers.forEach(prayer => {
    const prayerDate = new Date(prayer.createdAt);
    prayerDate.setHours(0, 0, 0, 0);

    if (!lastDate) {
      tempStreak = 1;
      if (prayerDate.toDateString() === now.toDateString()) {
        currentStreak = 1;
      }
    } else {
      const dayDiff = Math.floor((lastDate.getTime() - prayerDate.getTime()) / (24 * 60 * 60 * 1000));
      
      if (dayDiff === 1) {
        tempStreak++;
        if (currentStreak > 0 || prayerDate.toDateString() === now.toDateString()) {
          currentStreak = tempStreak;
        }
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
        if (currentStreak === 0 && prayerDate.toDateString() === now.toDateString()) {
          currentStreak = 1;
        }
      }
    }

    lastDate = prayerDate;
  });

  longestStreak = Math.max(longestStreak, tempStreak);

  return {
    totalPrayers: prayerHistory.length,
    favoriteCategory,
    prayersThisWeek,
    prayersThisMonth,
    longestStreak,
    currentStreak,
    lastPrayerDate: prayerHistory.length > 0 ? sortedPrayers[0].createdAt : undefined,
  };
};

// Format prayer date for display
export const formatPrayerDate = (date: Date | string): string => {
  const prayerDate = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffInMs = now.getTime() - prayerDate.getTime();
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInMinutes < 1) {
    return 'Just now';
  } else if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes === 1 ? '' : 's'} ago`;
  } else if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours === 1 ? '' : 's'} ago`;
  } else if (diffInDays < 7) {
    return `${diffInDays} day${diffInDays === 1 ? '' : 's'} ago`;
  } else {
    return prayerDate.toLocaleDateString();
  }
};

// Generate unique prayer ID
export const generatePrayerId = (): string => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2);
  return `prayer_${timestamp}_${random}`;
};
