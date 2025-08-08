import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { StackScreenProps } from '@react-navigation/stack';
import { Video } from '@/utils/videoModels';
import { Event } from '@/utils/eventModels';
import { DonationType } from '@/utils/paymentModels';
import { PrayerResponse } from '@/utils/prayerModels';

// Root Stack Navigation Types
export type RootStackParamList = {
  Registration: undefined;
  MainTabs: undefined;
  VideoPlayer: {
    video: Video;
    relatedVideos?: Video[];
  };
  EventDetails: {
    eventId: string;
  };
  EventRegistration: {
    event: Event;
  };
  EventRegistrationConfirmation: {
    event: Event;
    registrationId: string;
    ticketNumber: string;
  };
  DonationScreen: {
    donationType: DonationType;
    amount: number;
    currency: string;
  };
  PrayerResponse: {
    prayerResponse: PrayerResponse;
  };
};

export type RootStackScreenProps<Screen extends keyof RootStackParamList> =
  StackScreenProps<RootStackParamList, Screen>;

// Main Tab Navigation Types
export type MainTabParamList = {
  Videos: undefined;
  Events: undefined;
  Giving: undefined;
  Prayer: undefined;
  Profile: undefined;
};

export type MainTabScreenProps<Screen extends keyof MainTabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, Screen>,
    RootStackScreenProps<keyof RootStackParamList>
  >;

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace ReactNavigation {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface RootParamList extends RootStackParamList {}
  }
}
