# Supabase Setup Guide for Koinonia Global App

## 🚀 Quick Setup

### 1. Database Setup
1. Go to your Supabase project: https://fsoyojhpaouneisimeiu.supabase.co
2. Navigate to the SQL Editor
3. Copy and paste the contents of `supabase-setup.sql`
4. Run the SQL script to create all necessary tables and policies

### 2. Environment Configuration
The environment variables are already configured in `.env.example`:
```bash
EXPO_PUBLIC_SUPABASE_URL=https://fsoyojhpaouneisimeiu.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3. Authentication Setup
The app uses Supabase Auth with the following features:
- Email/password authentication
- Automatic user profile creation
- Row Level Security (RLS) policies
- Real-time user state management

## 📊 Database Schema

### Tables Created:
- **users** - User profiles (extends auth.users)
- **events** - Church events and activities
- **event_registrations** - Event registration records
- **prayer_requests** - Prayer requests and responses
- **donations** - Donation transactions
- **notifications** - Push notifications log
- **feedback** - User feedback and bug reports

### Key Features:
- **Row Level Security (RLS)** - Users can only access their own data
- **Real-time subscriptions** - Live updates for prayers, events, donations
- **Automatic timestamps** - created_at and updated_at fields
- **UUID primary keys** - Secure, non-sequential identifiers

## 🔧 Services Integration

### Available Services:
- `supabaseUserService` - User authentication and profile management
- `supabaseEventsService` - Event management and registration
- `supabasePrayerService` - Prayer requests and responses
- `supabaseDonationService` - Donation processing and history
- `supabaseFeedbackService` - User feedback collection

### Usage Example:
```typescript
import { supabaseUserService } from './src/services/supabaseUserService';

// Sign in user
const user = await supabaseUserService.signInUser('user@example.com', 'password');

// Register for event
const registration = await supabaseEventsService.registerForEvent({
  eventId: 'event-uuid',
  attendeeName: 'John Doe',
  attendeeEmail: 'john@example.com',
});

// Submit prayer request
const response = await supabasePrayerService.submitPrayerRequest({
  request: 'Please pray for healing',
  category: 'healing',
});
```

## 🔄 Real-time Features

The app includes real-time subscriptions for:
- **Prayer Updates** - Notifications when prayers are answered
- **Event Changes** - New events and updates
- **Donation Status** - Payment confirmations
- **Push Notifications** - Real-time notification delivery

## 🛡️ Security Features

### Row Level Security Policies:
- Users can only access their own data
- Events are publicly readable
- Feedback can be anonymous
- Admin functions are protected

### Data Privacy:
- Prayer requests can be marked as private
- Personal information is encrypted
- Payment data follows PCI compliance
- User data deletion is supported

## 📱 Push Notifications

### Setup:
1. Expo push tokens are automatically collected
2. Stored in users.expo_push_token field
3. Used for sending targeted notifications
4. Integrated with notification scheduler

### Notification Types:
- Prayer reminders (daily/weekly)
- Event reminders (24h/1h before)
- Donation receipts (instant)
- General announcements

## 🧪 Testing

### Sample Data:
The setup script includes sample events to test with.

### Test User Flow:
1. Register a new user
2. Browse and register for events
3. Submit prayer requests
4. Make test donations
5. Provide feedback

## 🚨 Troubleshooting

### Common Issues:

**Connection Errors:**
- Check internet connection
- Verify Supabase URL and API key
- Check RLS policies

**Authentication Issues:**
- Ensure email confirmation is disabled for testing
- Check user creation trigger
- Verify auth policies

**Real-time Not Working:**
- Check WebSocket connection
- Verify subscription setup
- Check browser/device compatibility

### Debug Commands:
```typescript
// Check connection status
const status = supabaseIntegration.getConnectionStatus();

// Health check
const health = await supabaseIntegration.healthCheck();

// Reconnect if needed
await supabaseIntegration.reconnect();
```

## 🎯 Next Steps

1. **Run the SQL setup script** in your Supabase project
2. **Test user registration** and authentication
3. **Create sample events** for testing
4. **Test real-time features** with multiple devices
5. **Configure push notifications** for production

## 📞 Support

If you encounter any issues:
1. Check the browser console for errors
2. Verify your Supabase project settings
3. Test with the Supabase dashboard
4. Check the app logs for detailed error messages

The app is now fully integrated with Supabase and ready for production use! 🎉