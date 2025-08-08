-- Koinonia Global App Database Setup
-- Run this SQL in your Supabase SQL Editor

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  city TEXT,
  country TEXT,
  expo_push_token TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create events table
CREATE TABLE IF NOT EXISTS public.events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE NOT NULL,
  location TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  max_attendees INTEGER,
  current_attendees INTEGER DEFAULT 0,
  image_url TEXT,
  is_free BOOLEAN DEFAULT true,
  price DECIMAL(10,2),
  currency TEXT DEFAULT 'USD',
  status TEXT DEFAULT 'published' CHECK (status IN ('draft', 'published', 'cancelled', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create event_registrations table
CREATE TABLE IF NOT EXISTS public.event_registrations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  event_id UUID REFERENCES public.events(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  attendee_name TEXT NOT NULL,
  attendee_email TEXT NOT NULL,
  attendee_phone TEXT,
  additional_info TEXT,
  status TEXT DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled', 'waitlist')),
  ticket_number TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(event_id, user_id, status) -- Prevent duplicate active registrations
);

-- Create prayer_requests table
CREATE TABLE IF NOT EXISTS public.prayer_requests (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  request TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general' CHECK (category IN ('healing', 'guidance', 'thanksgiving', 'general')),
  response TEXT,
  scripture_references TEXT[],
  is_private BOOLEAN DEFAULT false,
  is_answered BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create donations table
CREATE TABLE IF NOT EXISTS public.donations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  type TEXT NOT NULL DEFAULT 'general' CHECK (type IN ('tithe', 'offering', 'building', 'conference', 'general')),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('paystack', 'stripe')),
  transaction_id TEXT NOT NULL UNIQUE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  donor_info JSONB NOT NULL,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  data JSONB,
  type TEXT NOT NULL DEFAULT 'general' CHECK (type IN ('prayer_reminder', 'event_reminder', 'donation_receipt', 'general')),
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create feedback table
CREATE TABLE IF NOT EXISTS public.feedback (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL DEFAULT 'general' CHECK (type IN ('bug', 'feature', 'general')),
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  message TEXT NOT NULL,
  email TEXT,
  context JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_events_start_date ON public.events(start_date);
CREATE INDEX IF NOT EXISTS idx_events_category ON public.events(category);
CREATE INDEX IF NOT EXISTS idx_events_status ON public.events(status);
CREATE INDEX IF NOT EXISTS idx_event_registrations_user_id ON public.event_registrations(user_id);
CREATE INDEX IF NOT EXISTS idx_event_registrations_event_id ON public.event_registrations(event_id);
CREATE INDEX IF NOT EXISTS idx_prayer_requests_user_id ON public.prayer_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_prayer_requests_category ON public.prayer_requests(category);
CREATE INDEX IF NOT EXISTS idx_donations_user_id ON public.donations(user_id);
CREATE INDEX IF NOT EXISTS idx_donations_status ON public.donations(status);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read_at ON public.notifications(read_at);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_event_registrations_updated_at BEFORE UPDATE ON public.event_registrations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_prayer_requests_updated_at BEFORE UPDATE ON public.prayer_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_donations_updated_at BEFORE UPDATE ON public.donations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) Policies
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prayer_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

-- Users can only see and edit their own profile
CREATE POLICY "Users can view own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.users FOR INSERT WITH CHECK (auth.uid() = id);

-- Events are publicly readable, but only admins can modify (for now, allow all authenticated users to read)
CREATE POLICY "Anyone can view published events" ON public.events FOR SELECT USING (status = 'published');

-- Event registrations - users can only see their own
CREATE POLICY "Users can view own registrations" ON public.event_registrations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own registrations" ON public.event_registrations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own registrations" ON public.event_registrations FOR UPDATE USING (auth.uid() = user_id);

-- Prayer requests - users can only see their own
CREATE POLICY "Users can view own prayers" ON public.prayer_requests FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own prayers" ON public.prayer_requests FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own prayers" ON public.prayer_requests FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own prayers" ON public.prayer_requests FOR DELETE USING (auth.uid() = user_id);

-- Donations - users can only see their own
CREATE POLICY "Users can view own donations" ON public.donations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own donations" ON public.donations FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Notifications - users can only see their own
CREATE POLICY "Users can view own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);

-- Feedback - users can create feedback, optionally anonymous
CREATE POLICY "Anyone can create feedback" ON public.feedback FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can view own feedback" ON public.feedback FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

-- Insert sample events data
INSERT INTO public.events (title, description, start_date, end_date, location, category, max_attendees, image_url) VALUES
('Sunday Service', 'Join us for our weekly Sunday worship service with inspiring messages and uplifting music.', '2024-02-11 10:00:00+00', '2024-02-11 12:00:00+00', 'Main Sanctuary', 'service', 500, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800'),
('Youth Conference 2024', 'A transformative conference for young people featuring dynamic speakers and interactive workshops.', '2024-02-15 09:00:00+00', '2024-02-17 18:00:00+00', 'Conference Center', 'conference', 200, 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800'),
('Prayer & Fasting Week', 'Join us for a week of intensive prayer and fasting as we seek God''s direction for the new year.', '2024-02-20 06:00:00+00', '2024-02-27 21:00:00+00', 'Prayer Hall', 'prayer', 100, 'https://images.unsplash.com/photo-1507692049790-de58290a4334?w=800'),
('Community Outreach', 'Serve our local community by distributing food and sharing God''s love with those in need.', '2024-02-24 08:00:00+00', '2024-02-24 16:00:00+00', 'Downtown Community Center', 'fellowship', 50, 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800'),
('Marriage Enrichment Workshop', 'Strengthen your marriage with biblical principles and practical tools for lasting relationships.', '2024-03-02 14:00:00+00', '2024-03-02 18:00:00+00', 'Fellowship Hall', 'workshop', 30, 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=800'),
('Children''s Easter Celebration', 'A fun-filled Easter celebration for children with games, crafts, and the Easter story.', '2024-03-31 15:00:00+00', '2024-03-31 17:00:00+00', 'Children''s Ministry Area', 'children', 80, 'https://images.unsplash.com/photo-1516627145497-ae4099d4e6ed?w=800')
ON CONFLICT DO NOTHING;

-- Create a function to handle user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- Insert sample events based on real Koinonia Global events
INSERT INTO events (
  id, title, description, short_description, category, location, start_date, end_date, 
  registration_deadline, max_attendees, current_attendees, is_free, registration_required, 
  status, image_url, organizer, tags, scripture_reference, is_public
) VALUES 
(
  'usa-sound-of-revival-2025',
  'The Sound of Revival - USA Conference',
  'Join us for a powerful apostolic conference featuring renowned speakers Pastor Nathaniel Bassey, Pastor Joshua Selman, and Pastor Dunsin Oyekan. Experience the sound of revival as we gather for worship, teaching, and spiritual breakthrough.',
  'USA Apostolic Conference with Pastor Nathaniel Bassey, Joshua Selman, and Dunsin Oyekan',
  'conference',
  '{"name": "Nassau Veterans Memorial Coliseum", "address": "1255 Hempstead Turnpike, Uniondale", "city": "Long Island", "state": "New York", "country": "USA", "zipCode": "11553", "isVirtual": false, "capacity": 15000}',
  '2025-08-14 17:00:00+00',
  '2025-08-15 21:00:00+00',
  '2025-08-10 23:59:59+00',
  15000,
  0,
  true,
  true,
  'published',
  '/images/events/usa-sound-of-revival-2025.jpg',
  '{"name": "Koinonia Global", "email": "events@koinoniaglobal.org", "phone": "+1-555-KOINONIA"}',
  ARRAY['revival', 'conference', 'apostolic', 'usa', 'worship', 'breakthrough'],
  'Ezekiel 37:10',
  true
),
(
  'canada-sound-of-revival-2025',
  'The Sound of Revival - Canada Conference',
  'Experience the sound of revival in Canada! Join Pastor Nathaniel Bassey, Pastor Joshua Selman, and Pastor Dunsin Oyekan for an unforgettable apostolic conference filled with worship, teaching, and divine encounters.',
  'Canada Apostolic Conference with Pastor Nathaniel Bassey, Joshua Selman, and Dunsin Oyekan',
  'conference',
  '{"name": "BMO Convention Centre", "address": "1912 Flores Ladue Parade SE", "city": "Calgary", "state": "Alberta", "country": "Canada", "zipCode": "T2G 5W4", "isVirtual": false, "capacity": 8000}',
  '2025-08-21 17:00:00+00',
  '2025-08-22 21:00:00+00',
  '2025-08-17 23:59:59+00',
  8000,
  0,
  true,
  true,
  'published',
  '/images/events/canada-sound-of-revival-2025.jpg',
  '{"name": "Koinonia Global Canada", "email": "canada@koinoniaglobal.org", "phone": "+1-403-KOINONIA"}',
  ARRAY['revival', 'conference', 'apostolic', 'canada', 'worship', 'breakthrough'],
  'Ezekiel 37:10',
  true
),
(
  'sunday-worship-service',
  'Sunday Worship Service',
  'Join us every Sunday for our weekly worship service filled with praise, worship, and the Word of God. Experience the presence of God as we gather together in unity.',
  'Weekly Sunday worship service with praise and teaching',
  'worship',
  '{"name": "Koinonia Global Sanctuary", "address": "123 Church Street", "city": "Lagos", "state": "Lagos", "country": "Nigeria", "isVirtual": false, "capacity": 2000}',
  '2024-12-15 10:00:00+00',
  '2024-12-15 13:00:00+00',
  NULL,
  2000,
  0,
  true,
  false,
  'published',
  '/images/events/sunday-worship.jpg',
  '{"name": "Koinonia Global", "email": "worship@koinoniaglobal.org", "phone": "+234-KOINONIA"}',
  ARRAY['worship', 'sunday', 'service', 'weekly'],
  NULL,
  true
),
(
  'prayer-and-fasting-2025',
  '21 Days Prayer and Fasting',
  'Join us for 21 days of intensive prayer and fasting as we seek God''s face for breakthrough, revival, and transformation in our lives and communities.',
  '21 days of prayer and fasting for breakthrough and revival',
  'prayer',
  '{"name": "Koinonia Global Sanctuary", "address": "123 Church Street", "city": "Lagos", "state": "Lagos", "country": "Nigeria", "isVirtual": true, "virtualLink": "https://live.koinoniaglobal.org/prayer-fasting"}',
  '2025-01-01 06:00:00+00',
  '2025-01-21 18:00:00+00',
  NULL,
  NULL,
  0,
  true,
  true,
  'published',
  '/images/events/prayer-fasting-2025.jpg',
  '{"name": "Koinonia Global Prayer Ministry", "email": "prayer@koinoniaglobal.org", "phone": "+234-KOINONIA"}',
  ARRAY['prayer', 'fasting', 'breakthrough', 'revival', 'spiritual-discipline'],
  NULL,
  true
),
(
  'youth-conference-2025',
  'Koinonia Youth Conference 2025',
  'A dynamic conference designed specifically for young people. Experience powerful worship, relevant teaching, and connect with other young believers from around the world.',
  'Dynamic youth conference with worship and relevant teaching',
  'youth',
  '{"name": "Youth Center Auditorium", "address": "456 Youth Street", "city": "Abuja", "state": "FCT", "country": "Nigeria", "isVirtual": false, "capacity": 1500}',
  '2025-07-15 10:00:00+00',
  '2025-07-17 20:00:00+00',
  '2025-07-10 23:59:59+00',
  1500,
  0,
  false,
  true,
  'published',
  '/images/events/youth-conference-2025.jpg',
  '{"name": "Koinonia Youth Ministry", "email": "youth@koinoniaglobal.org", "phone": "+234-YOUTH-KG"}',
  ARRAY['youth', 'conference', 'worship', 'teaching', 'fellowship'],
  NULL,
  true
);

-- Success message
SELECT 'Koinonia Global database setup completed successfully!' as message;