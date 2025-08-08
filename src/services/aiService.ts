

// Prayer category enumeration
export enum PrayerCategory {
  HEALING = 'healing',
  GUIDANCE = 'guidance',
  THANKSGIVING = 'thanksgiving',
  PROTECTION = 'protection',
  PROVISION = 'provision',
  RELATIONSHIPS = 'relationships',
  SPIRITUAL_GROWTH = 'spiritual_growth',
  GENERAL = 'general',
}

// Prayer request interface
export interface PrayerRequest {
  id?: string;
  category: PrayerCategory;
  request: string;
  userLocation?: string;
  timestamp: string;
  isAnonymous: boolean;
  isPrivate?: boolean;
  userName?: string;
  response?: PrayerResponse;
  isAnswered?: boolean;
}

// AI prayer response interface
export interface PrayerResponse {
  id: string;
  prayerRequest: PrayerRequest;
  generatedPrayer: string;
  scriptureReferences: ScriptureReference[];
  encouragement: string;
  timestamp: string;
  aiModel: string;
}

// Scripture reference interface
export interface ScriptureReference {
  reference: string;
  book: string;
  chapter: number;
  verse: string;
  text: string;
  version: string;
}

// AI service configuration
interface AIServiceConfig {
  openaiApiKey: string;
  model: string;
  maxTokens: number;
  temperature: number;
  bibleApiKey?: string;
  enableScriptureReferences: boolean;
}

// Default configuration
const DEFAULT_CONFIG: AIServiceConfig = {
  openaiApiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY || '',
  model: 'gpt-3.5-turbo',
  maxTokens: 500,
  temperature: 0.7,
  bibleApiKey: process.env.EXPO_PUBLIC_BIBLE_API_KEY || '',
  enableScriptureReferences: true,
};

class AIService {
  private config: AIServiceConfig;
  private cache: Map<string, PrayerResponse> = new Map();

  constructor(config: AIServiceConfig = DEFAULT_CONFIG) {
    this.config = config;
  }

  /**
   * Generate a prayer response for a given prayer request
   */
  async generatePrayerResponse(prayerRequest: PrayerRequest): Promise<PrayerResponse> {
    try {
      // Check cache first
      const cacheKey = this.generateCacheKey(prayerRequest);
      const cachedResponse = this.cache.get(cacheKey);
      if (cachedResponse) {
        return cachedResponse;
      }

      // Generate prayer using AI
      const generatedPrayer = await this.generatePrayer(prayerRequest);
      
      // Get scripture references
      const scriptureReferences = this.config.enableScriptureReferences
        ? await this.getScriptureReferences(prayerRequest.category)
        : [];

      // Generate encouragement message
      const encouragement = await this.generateEncouragement(prayerRequest.category);

      const response: PrayerResponse = {
        id: this.generateResponseId(),
        prayerRequest,
        generatedPrayer,
        scriptureReferences,
        encouragement,
        timestamp: new Date().toISOString(),
        aiModel: this.config.model,
      };

      // Cache the response
      this.cache.set(cacheKey, response);

      return response;
    } catch (error) {
      console.error('Failed to generate prayer response:', error);
      throw new Error('Unable to generate prayer response. Please try again.');
    }
  }

  /**
   * Generate a prayer using OpenAI API
   */
  private async generatePrayer(prayerRequest: PrayerRequest): Promise<string> {
    if (!this.config.openaiApiKey) {
      // Return a fallback prayer if no API key is configured
      return this.getFallbackPrayer(prayerRequest);
    }

    try {
      const prompt = this.buildPrayerPrompt(prayerRequest);
      
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.openaiApiKey}`,
        },
        body: JSON.stringify({
          model: this.config.model,
          messages: [
            {
              role: 'system',
              content: 'You are a compassionate Christian prayer assistant. Generate heartfelt, biblical prayers that offer comfort, hope, and align with Christian faith. Keep prayers personal, encouraging, and appropriate for the request.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          max_tokens: this.config.maxTokens,
          temperature: this.config.temperature,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`);
      }

      const data = await response.json();
      const generatedPrayer = data.choices[0]?.message?.content?.trim();

      if (!generatedPrayer) {
        throw new Error('No prayer generated from AI response');
      }

      return generatedPrayer;
    } catch (error) {
      console.error('OpenAI API error:', error);
      // Return fallback prayer on API failure
      return this.getFallbackPrayer(prayerRequest);
    }
  }

  /**
   * Build a prayer prompt based on the request
   */
  private buildPrayerPrompt(prayerRequest: PrayerRequest): string {
    const categoryContext = this.getCategoryContext(prayerRequest.category);
    
    return `Please generate a heartfelt Christian prayer for someone who is seeking ${categoryContext}. 

Their prayer request: "${prayerRequest.request}"

Please create a prayer that:
- Is personal and compassionate
- Offers hope and comfort
- Aligns with Christian biblical principles
- Is appropriate for the specific request
- Includes gratitude to God
- Asks for God's blessing and guidance
- Is between 100-200 words

Format the prayer in a warm, conversational tone as if speaking directly to God on behalf of this person.`;
  }

  /**
   * Get context description for prayer categories
   */
  private getCategoryContext(category: PrayerCategory): string {
    const contexts: Record<PrayerCategory, string> = {
      [PrayerCategory.HEALING]: 'physical, emotional, or spiritual healing',
      [PrayerCategory.GUIDANCE]: 'divine guidance and wisdom for important decisions',
      [PrayerCategory.THANKSGIVING]: 'to express gratitude and thanksgiving to God',
      [PrayerCategory.PROTECTION]: 'God\'s protection and safety',
      [PrayerCategory.PROVISION]: 'God\'s provision and meeting of needs',
      [PrayerCategory.RELATIONSHIPS]: 'healing and blessing in relationships',
      [PrayerCategory.SPIRITUAL_GROWTH]: 'spiritual growth and deeper faith',
      [PrayerCategory.GENERAL]: 'general prayer and spiritual support',
    };
    return contexts[category];
  }

  /**
   * Generate encouragement message based on category
   */
  private async generateEncouragement(category: PrayerCategory): Promise<string> {
    const encouragements: Record<PrayerCategory, string[]> = {
      [PrayerCategory.HEALING]: [
        "Remember that God is the ultimate healer. Trust in His perfect timing and plan for your restoration.",
        "Your faith in seeking prayer shows great strength. God sees your heart and hears every prayer.",
        "Healing comes in many forms - physical, emotional, and spiritual. Trust that God knows what you need most.",
      ],
      [PrayerCategory.GUIDANCE]: [
        "God promises to direct your paths when you trust in Him. His guidance is always perfect and loving.",
        "In times of uncertainty, remember that God's wisdom surpasses all understanding. He will show you the way.",
        "Trust in the Lord with all your heart, and He will make your paths straight. His guidance is sure.",
      ],
      [PrayerCategory.THANKSGIVING]: [
        "A grateful heart is a magnet for miracles. Your thanksgiving brings joy to God's heart.",
        "Gratitude transforms ordinary moments into blessings. Thank you for recognizing God's goodness.",
        "Your heart of thanksgiving is beautiful to God. Continue to count your blessings, both big and small.",
      ],
      [PrayerCategory.PROTECTION]: [
        "God is your refuge and strength, a very present help in trouble. You are safe in His care.",
        "The Lord will keep you from all harm and watch over your life. Trust in His protective love.",
        "God's angels are encamped around those who fear Him. You are surrounded by His protection.",
      ],
      [PrayerCategory.PROVISION]: [
        "God knows your needs before you ask. Trust that He will provide according to His riches in glory.",
        "The Lord is your shepherd; you shall not want. He provides for all your needs in His perfect timing.",
        "God's provision often comes in unexpected ways. Keep your heart open to His blessings.",
      ],
      [PrayerCategory.RELATIONSHIPS]: [
        "God is the author of love and relationships. Trust Him to heal, restore, and bless your connections with others.",
        "Love is patient and kind. Pray for God's love to flow through you in all your relationships.",
        "God can mend what seems broken and restore what seems lost. Have faith in His power to heal relationships.",
      ],
      [PrayerCategory.SPIRITUAL_GROWTH]: [
        "Your desire to grow spiritually pleases God. He will nurture your faith and draw you closer to Him.",
        "Spiritual growth is a journey, not a destination. Trust God to develop your faith one step at a time.",
        "God is faithful to complete the good work He has begun in you. Keep seeking Him with all your heart.",
      ],
      [PrayerCategory.GENERAL]: [
        "God hears every prayer and cares about every detail of your life. Nothing is too small or too big for Him.",
        "Your faith in reaching out for prayer shows a heart that trusts in God. He will honor that faith.",
        "Remember that God's love for you is unconditional and His plans for you are good. Trust in His goodness.",
      ],
    };

    const categoryEncouragements = encouragements[category];
    const randomIndex = Math.floor(Math.random() * categoryEncouragements.length);
    return categoryEncouragements[randomIndex];
  }

  /**
   * Get relevant scripture references for a prayer category
   */
  private async getScriptureReferences(category: PrayerCategory): Promise<ScriptureReference[]> {
    // Predefined scripture references for each category
    const scriptureMap: Record<PrayerCategory, ScriptureReference[]> = {
      [PrayerCategory.HEALING]: [
        {
          reference: 'Jeremiah 30:17',
          book: 'Jeremiah',
          chapter: 30,
          verse: '17',
          text: 'But I will restore you to health and heal your wounds, declares the Lord.',
          version: 'NIV',
        },
        {
          reference: '1 Peter 2:24',
          book: '1 Peter',
          chapter: 2,
          verse: '24',
          text: 'He himself bore our sins in his body on the cross, so that we might die to sins and live for righteousness; by his wounds you have been healed.',
          version: 'NIV',
        },
      ],
      [PrayerCategory.GUIDANCE]: [
        {
          reference: 'Proverbs 3:5-6',
          book: 'Proverbs',
          chapter: 3,
          verse: '5-6',
          text: 'Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.',
          version: 'NIV',
        },
        {
          reference: 'Isaiah 30:21',
          book: 'Isaiah',
          chapter: 30,
          verse: '21',
          text: 'Whether you turn to the right or to the left, your ears will hear a voice behind you, saying, "This is the way; walk in it."',
          version: 'NIV',
        },
      ],
      [PrayerCategory.THANKSGIVING]: [
        {
          reference: '1 Thessalonians 5:18',
          book: '1 Thessalonians',
          chapter: 5,
          verse: '18',
          text: 'Give thanks in all circumstances; for this is God\'s will for you in Christ Jesus.',
          version: 'NIV',
        },
        {
          reference: 'Psalm 100:4',
          book: 'Psalm',
          chapter: 100,
          verse: '4',
          text: 'Enter his gates with thanksgiving and his courts with praise; give thanks to him and praise his name.',
          version: 'NIV',
        },
      ],
      [PrayerCategory.PROTECTION]: [
        {
          reference: 'Psalm 91:11',
          book: 'Psalm',
          chapter: 91,
          verse: '11',
          text: 'For he will command his angels concerning you to guard you in all your ways.',
          version: 'NIV',
        },
        {
          reference: 'Psalm 121:7-8',
          book: 'Psalm',
          chapter: 121,
          verse: '7-8',
          text: 'The Lord will keep you from all harm—he will watch over your life; the Lord will watch over your coming and going both now and forevermore.',
          version: 'NIV',
        },
      ],
      [PrayerCategory.PROVISION]: [
        {
          reference: 'Philippians 4:19',
          book: 'Philippians',
          chapter: 4,
          verse: '19',
          text: 'And my God will meet all your needs according to the riches of his glory in Christ Jesus.',
          version: 'NIV',
        },
        {
          reference: 'Matthew 6:26',
          book: 'Matthew',
          chapter: 6,
          verse: '26',
          text: 'Look at the birds of the air; they do not sow or reap or store away in barns, and yet your heavenly Father feeds them. Are you not much more valuable than they?',
          version: 'NIV',
        },
      ],
      [PrayerCategory.RELATIONSHIPS]: [
        {
          reference: '1 Corinthians 13:4-5',
          book: '1 Corinthians',
          chapter: 13,
          verse: '4-5',
          text: 'Love is patient, love is kind. It does not envy, it does not boast, it is not proud. It does not dishonor others, it is not self-seeking, it is not easily angered, it keeps no record of wrongs.',
          version: 'NIV',
        },
        {
          reference: 'Ephesians 4:32',
          book: 'Ephesians',
          chapter: 4,
          verse: '32',
          text: 'Be kind and compassionate to one another, forgiving each other, just as in Christ God forgave you.',
          version: 'NIV',
        },
      ],
      [PrayerCategory.SPIRITUAL_GROWTH]: [
        {
          reference: '2 Peter 3:18',
          book: '2 Peter',
          chapter: 3,
          verse: '18',
          text: 'But grow in the grace and knowledge of our Lord and Savior Jesus Christ. To him be glory both now and forever! Amen.',
          version: 'NIV',
        },
        {
          reference: 'Philippians 1:6',
          book: 'Philippians',
          chapter: 1,
          verse: '6',
          text: 'Being confident of this, that he who began a good work in you will carry it on to completion until the day of Christ Jesus.',
          version: 'NIV',
        },
      ],
      [PrayerCategory.GENERAL]: [
        {
          reference: 'Jeremiah 29:11',
          book: 'Jeremiah',
          chapter: 29,
          verse: '11',
          text: 'For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, to give you hope and a future.',
          version: 'NIV',
        },
        {
          reference: 'Romans 8:28',
          book: 'Romans',
          chapter: 8,
          verse: '28',
          text: 'And we know that in all things God works for the good of those who love him, who have been called according to his purpose.',
          version: 'NIV',
        },
      ],
    };

    return scriptureMap[category] || scriptureMap[PrayerCategory.GENERAL];
  }

  /**
   * Get fallback prayer when AI is not available
   */
  private getFallbackPrayer(prayerRequest: PrayerRequest): string {
    const fallbackPrayers: Record<PrayerCategory, string> = {
      [PrayerCategory.HEALING]: `Heavenly Father, we come before You seeking Your healing touch. You are the Great Physician, and we trust in Your power to heal and restore. We lift up this prayer request to You, knowing that You care deeply about every aspect of our lives. Please bring comfort, strength, and healing according to Your perfect will. Help us to trust in Your timing and Your ways. We thank You for Your love and faithfulness. In Jesus' name, Amen.`,
      
      [PrayerCategory.GUIDANCE]: `Lord God, we seek Your wisdom and guidance in this situation. Your Word promises that if we lack wisdom, we should ask You, and You will give it generously. Please illuminate the path forward and help us to discern Your will. Give us peace in our hearts as we trust in Your perfect plan. Help us to be patient and to listen for Your voice. We surrender our desires to You and ask for Your direction. In Jesus' name, Amen.`,
      
      [PrayerCategory.THANKSGIVING]: `Gracious God, we come before You with hearts full of gratitude. Thank You for Your countless blessings, both seen and unseen. We acknowledge that every good gift comes from You. Help us to maintain a spirit of thanksgiving in all circumstances. May our gratitude be a testimony of Your goodness to others. We praise You for Your faithfulness and love. In Jesus' name, Amen.`,
      
      [PrayerCategory.PROTECTION]: `Almighty God, You are our refuge and strength. We ask for Your protection over this situation and those involved. Surround us with Your angels and keep us safe from harm. Help us to trust in Your protective care and not be afraid. Give us wisdom to make safe choices and courage to face challenges. We place our trust in You, knowing that You are always with us. In Jesus' name, Amen.`,
      
      [PrayerCategory.PROVISION]: `Jehovah Jireh, our Provider, we bring our needs before You. You know what we need before we ask, and You promise to supply all our needs according to Your riches in glory. Help us to trust in Your provision and not worry about tomorrow. Give us grateful hearts for what we have and faith for what we need. May we be good stewards of Your blessings. In Jesus' name, Amen.`,
      
      [PrayerCategory.RELATIONSHIPS]: `God of love, You created us for relationship with You and with others. We lift up our relationships to You, asking for Your healing, restoration, and blessing. Help us to love as You love - with patience, kindness, and forgiveness. Mend what is broken and strengthen what is good. Give us wisdom in our interactions and help us to be peacemakers. In Jesus' name, Amen.`,
      
      [PrayerCategory.SPIRITUAL_GROWTH]: `Father, we desire to grow closer to You and to become more like Jesus. Help us to hunger and thirst for righteousness. Open our hearts to Your Word and help us to apply it to our lives. Remove any obstacles that hinder our spiritual growth. Fill us with Your Holy Spirit and transform us from the inside out. We surrender our lives to You completely. In Jesus' name, Amen.`,
      
      [PrayerCategory.GENERAL]: `Loving Father, we come to You in prayer, knowing that You care about every detail of our lives. We lift up this request to You, trusting in Your goodness and faithfulness. Please work in this situation according to Your perfect will. Give us peace, strength, and hope as we wait on You. Help us to trust in Your timing and Your ways. We thank You for hearing our prayers. In Jesus' name, Amen.`,
    };

    return fallbackPrayers[prayerRequest.category] || fallbackPrayers[PrayerCategory.GENERAL];
  }

  /**
   * Generate a unique cache key for a prayer request
   */
  private generateCacheKey(prayerRequest: PrayerRequest): string {
    const requestHash = btoa(prayerRequest.request.toLowerCase().trim()).substring(0, 10);
    return `${prayerRequest.category}_${requestHash}`;
  }

  /**
   * Generate a unique response ID
   */
  private generateResponseId(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2);
    return `prayer_${timestamp}_${random}`;
  }

  /**
   * Clear the prayer response cache
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get cache size
   */
  getCacheSize(): number {
    return this.cache.size;
  }

  /**
   * Update AI service configuration
   */
  updateConfig(newConfig: Partial<AIServiceConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * Get current configuration
   */
  getConfig(): AIServiceConfig {
    return { ...this.config };
  }

  /**
   * Validate prayer request
   */
  validatePrayerRequest(request: Partial<PrayerRequest>): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!request.request || request.request.trim().length === 0) {
      errors.push('Prayer request cannot be empty');
    }

    if (request.request && request.request.length > 1000) {
      errors.push('Prayer request must be less than 1000 characters');
    }

    if (!request.category || !Object.values(PrayerCategory).includes(request.category)) {
      errors.push('Please select a valid prayer category');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

// Export singleton instance
export const aiService = new AIService();
export default aiService;
