import { configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import { youtubeApi } from './api/youtubeApi';
import { eventsApi } from './api/eventsApi';
import { paymentApi } from './api/paymentApi';

// Import slices (will be created in subsequent tasks)
// import userSlice from './slices/userSlice';
// import videosSlice from './slices/videosSlice';
// import eventsSlice from './slices/eventsSlice';
// import donationsSlice from './slices/donationsSlice';
// import prayersSlice from './slices/prayersSlice';

export const store = configureStore({
  reducer: {
    // API slices
    [youtubeApi.reducerPath]: youtubeApi.reducer,
    [eventsApi.reducerPath]: eventsApi.reducer,
    [paymentApi.reducerPath]: paymentApi.reducer,
    
    // Feature slices
    // user: userSlice,
    // videos: videosSlice,
    // events: eventsSlice,
    // donations: donationsSlice,
    // prayers: prayersSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
        ignoredPaths: ['youtubeApi'],
      },
    }).concat(youtubeApi.middleware, eventsApi.middleware, paymentApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Typed hooks
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
