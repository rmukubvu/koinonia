import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { storageService } from './storage';

export interface OfflineServiceInterface {
  isOnline(): Promise<boolean>;
  subscribeToNetworkChanges(callback: (isOnline: boolean) => void): () => void;
  getLastOnlineTime(): Promise<Date | null>;
  setLastOnlineTime(date: Date): Promise<void>;
  getOfflineActions(): Promise<OfflineAction[]>;
  addOfflineAction(action: OfflineAction): Promise<void>;
  removeOfflineAction(actionId: string): Promise<void>;
  clearOfflineActions(): Promise<void>;
  syncOfflineActions(): Promise<void>;
}

export interface OfflineAction {
  id: string;
  type: 'prayer_request' | 'donation' | 'event_registration' | 'user_update';
  data: any;
  timestamp: Date;
  retryCount: number;
  maxRetries: number;
}

class OfflineService implements OfflineServiceInterface {
  private networkListeners: ((isOnline: boolean) => void)[] = [];
  private currentNetworkState: boolean = true;

  constructor() {
    this.initializeNetworkListener();
  }

  private async initializeNetworkListener() {
    // Get initial network state
    const state = await NetInfo.fetch();
    this.currentNetworkState = this.isConnected(state);

    // Subscribe to network state changes
    NetInfo.addEventListener((state: NetInfoState) => {
      const isOnline = this.isConnected(state);
      
      if (isOnline !== this.currentNetworkState) {
        this.currentNetworkState = isOnline;
        this.notifyListeners(isOnline);
        
        if (isOnline) {
          this.setLastOnlineTime(new Date());
          this.syncOfflineActions();
        }
      }
    });
  }

  private isConnected(state: NetInfoState): boolean {
    return state.isConnected === true && state.isInternetReachable === true;
  }

  private notifyListeners(isOnline: boolean) {
    this.networkListeners.forEach(callback => {
      try {
        callback(isOnline);
      } catch (error) {
        console.error('Error in network listener callback:', error);
      }
    });
  }

  async isOnline(): Promise<boolean> {
    try {
      const state = await NetInfo.fetch();
      return this.isConnected(state);
    } catch (error) {
      console.error('Error checking network state:', error);
      return false;
    }
  }

  subscribeToNetworkChanges(callback: (isOnline: boolean) => void): () => void {
    this.networkListeners.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.networkListeners.indexOf(callback);
      if (index > -1) {
        this.networkListeners.splice(index, 1);
      }
    };
  }

  async getLastOnlineTime(): Promise<Date | null> {
    try {
      const timestamp = await storageService.getItem<string>('@offline_last_online');
      return timestamp ? new Date(timestamp) : null;
    } catch (error) {
      console.error('Error getting last online time:', error);
      return null;
    }
  }

  async setLastOnlineTime(date: Date): Promise<void> {
    try {
      await storageService.setItem('@offline_last_online', date.toISOString());
    } catch (error) {
      console.error('Error setting last online time:', error);
    }
  }

  async getOfflineActions(): Promise<OfflineAction[]> {
    try {
      const actions = await storageService.getItem<OfflineAction[]>('@offline_actions');
      return actions || [];
    } catch (error) {
      console.error('Error getting offline actions:', error);
      return [];
    }
  }

  async addOfflineAction(action: OfflineAction): Promise<void> {
    try {
      const actions = await this.getOfflineActions();
      actions.push(action);
      await storageService.setItem('@offline_actions', actions);
    } catch (error) {
      console.error('Error adding offline action:', error);
      throw error;
    }
  }

  async removeOfflineAction(actionId: string): Promise<void> {
    try {
      const actions = await this.getOfflineActions();
      const filteredActions = actions.filter(action => action.id !== actionId);
      await storageService.setItem('@offline_actions', filteredActions);
    } catch (error) {
      console.error('Error removing offline action:', error);
      throw error;
    }
  }

  async clearOfflineActions(): Promise<void> {
    try {
      await storageService.removeItem('@offline_actions');
    } catch (error) {
      console.error('Error clearing offline actions:', error);
      throw error;
    }
  }

  async syncOfflineActions(): Promise<void> {
    try {
      const actions = await this.getOfflineActions();
      
      if (actions.length === 0) {
        return;
      }

      console.log(`Syncing ${actions.length} offline actions...`);

      for (const action of actions) {
        try {
          await this.processOfflineAction(action);
          await this.removeOfflineAction(action.id);
          console.log(`Successfully synced action: ${action.type}`);
        } catch (error) {
          console.error(`Failed to sync action ${action.id}:`, error);
          
          // Increment retry count
          action.retryCount++;
          
          if (action.retryCount >= action.maxRetries) {
            console.warn(`Max retries reached for action ${action.id}, removing...`);
            await this.removeOfflineAction(action.id);
          } else {
            // Update the action with new retry count
            const allActions = await this.getOfflineActions();
            const actionIndex = allActions.findIndex(a => a.id === action.id);
            if (actionIndex > -1) {
              allActions[actionIndex] = action;
              await storageService.setItem('@offline_actions', allActions);
            }
          }
        }
      }
    } catch (error) {
      console.error('Error syncing offline actions:', error);
    }
  }

  private async processOfflineAction(action: OfflineAction): Promise<void> {
    switch (action.type) {
      case 'prayer_request':
        // Process prayer request
        // This would integrate with your prayer service
        console.log('Processing offline prayer request:', action.data);
        break;
        
      case 'donation':
        // Process donation
        // This would integrate with your payment service
        console.log('Processing offline donation:', action.data);
        break;
        
      case 'event_registration':
        // Process event registration
        // This would integrate with your events service
        console.log('Processing offline event registration:', action.data);
        break;
        
      case 'user_update':
        // Process user update
        // This would integrate with your user service
        console.log('Processing offline user update:', action.data);
        break;
        
      default:
        throw new Error(`Unknown offline action type: ${action.type}`);
    }
  }

  // Helper method to create offline actions
  createOfflineAction(
    type: OfflineAction['type'],
    data: any,
    maxRetries: number = 3
  ): OfflineAction {
    return {
      id: `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      data,
      timestamp: new Date(),
      retryCount: 0,
      maxRetries,
    };
  }

  // Helper method to get network status info
  async getNetworkInfo(): Promise<{
    isOnline: boolean;
    connectionType: string;
    lastOnlineTime: Date | null;
    pendingActions: number;
  }> {
    const isOnline = await this.isOnline();
    const lastOnlineTime = await this.getLastOnlineTime();
    const offlineActions = await this.getOfflineActions();
    
    const state = await NetInfo.fetch();
    const connectionType = state.type || 'unknown';

    return {
      isOnline,
      connectionType,
      lastOnlineTime,
      pendingActions: offlineActions.length,
    };
  }
}

// Export singleton instance
export const offlineService = new OfflineService();