PRAGMA foreign_keys = ON;
BEGIN TRANSACTION;

-- Users
INSERT INTO users (id, email, password_hash, name, role, photo_url, created_at) VALUES
  (1, 'admin@gym.example', 'pbkdf2$admin$placeholderhash', 'Studio Admin', 'admin', NULL, '2026-01-01 08:00:00'),
  (2, 'alice.trainer@example.com', 'pbkdf2$alice$placeholder', 'Alice Park', 'trainer', 'https://example.com/photos/alice.jpg', '2026-02-10 09:00:00'),
  (3, 'bob.trainer@example.com', 'pbkdf2$bob$placeholder', 'Bob Chen', 'trainer', 'https://example.com/photos/bob.jpg', '2026-03-15 10:30:00'),
  (4, 'john.doe@example.com', 'pbkdf2$john$placeholder', 'John Doe', 'member', NULL, '2026-04-05 11:00:00'),
  (5, 'jane.smith@example.com', 'pbkdf2$jane$placeholder', 'Jane Smith', 'member', NULL, '2026-04-12 12:00:00'),
  (6, 'emily.roe@example.com', 'pbkdf2$emily$placeholder', 'Emily Roe', 'member', NULL, '2026-05-01 14:00:00'),
  (7, 'mark.joy@example.com', 'pbkdf2$mark$placeholder', 'Mark Joy', 'member', NULL, '2026-06-02 08:30:00'),
  (8, 'lucy.gray@example.com', 'pbkdf2$lucy$placeholder', 'Lucy Gray', 'member', NULL, '2026-06-20 09:45:00');

-- Trainer profiles
INSERT INTO trainer_profiles (user_id, title, specialties, short_bio, full_bio) VALUES
  (2, 'Lead Yoga Instructor', 'vinyasa,flexibility,mindfulness', '10+ years teaching Vinyasa and restorative classes.', 'Alice is a certified E-RYT 200 instructor specializing in Vinyasa flow and mindful movement.'),
  (3, 'Strength & Conditioning Coach', 'HIIT,strength,bootcamp', 'Former collegiate athlete, now coaching high-intensity group classes.', 'Bob blends strength training and cardio to produce efficient, scalable workouts.');

-- Class types
INSERT INTO class_types (id, name, description, duration_minutes, default_capacity, level) VALUES
  (1, 'Vinyasa Yoga', 'Dynamic flowing yoga sequence linking breath and movement.', 60, 16, 'intermediate'),
  (2, 'Spin', 'High-energy indoor cycling with interval training.', 45, 18, 'all'),
  (3, 'HIIT', 'High-intensity interval training focusing on cardio and strength.', 45, 20, 'advanced'),
  (4, 'Pilates', 'Core-focused mat work to improve posture and stability.', 50, 12, 'beginner'),
  (5, 'Barre', 'Ballet-inspired low-impact strength and flexibility class.', 50, 14, 'all'),
  (6, 'Strength Fundamentals', 'Barbell and bodyweight foundational strength class.', 60, 20, 'intermediate');

-- Membership plans
INSERT INTO membership_plans (id, name, price_cents, billing_cycle, benefits, active) VALUES
  (1, 'Drop-in', 2000, 'one-time', 'Single class access - pay per visit', 1),
  (2, 'Unlimited Monthly', 8000, 'monthly', 'Unlimited classes per month + priority booking', 1),
  (3, 'Basic Monthly', 4000, 'monthly', '4 classes per month', 1);

-- Memberships
INSERT INTO memberships (id, user_id, plan_id, starts_at, expires_at, active) VALUES
  (1, 4, 2, '2026-07-01 00:00:00', '2027-07-01 00:00:00', 1),
  (2, 5, 3, '2026-07-15 00:00:00', NULL, 1),
  (3, 6, 1, '2026-08-01 00:00:00', NULL, 1);

-- Class sessions (future schedule sample)
-- We'll set a couple of sessions with different capacities to demonstrate waitlist behavior.
INSERT INTO class_sessions (id, class_type_id, trainer_id, start_time, end_time, capacity, location, status) VALUES
  (1, 1, 2, '2026-08-12 09:00:00', '2026-08-12 10:00:00', 3, 'Studio A', 'scheduled'),
  (2, 2, 3, '2026-08-12 18:00:00', '2026-08-12 18:45:00', 18, 'Studio B', 'scheduled'),
  (3, 3, 3, '2026-08-13 07:00:00', '2026-08-13 07:45:00', 10, 'Studio C', 'scheduled'),
  (4, 4, 2, '2026-08-14 12:00:00', '2026-08-14 12:50:00', NULL, 'Studio A', 'scheduled'),
  (5, 1, 2, '2026-08-15 17:30:00', '2026-08-15 18:30:00', 16, 'Studio A', 'scheduled'),
  (6, 6, 3, '2026-08-16 19:00:00', '2026-08-16 20:00:00', 12, 'Studio B', 'scheduled'),
  (7, 5, 2, '2026-08-17 08:30:00', '2026-08-17 09:20:00', 14, 'Studio A', 'scheduled');

-- Bookings: session 1 has capacity 3 and will be filled, with extra users on waitlist
INSERT INTO bookings (session_id, user_id, status, waitlist_position, created_at) VALUES
  (1, 4, 'booked', NULL, '2026-08-01 09:00:00'),
  (1, 5, 'booked', NULL, '2026-08-02 10:15:00'),
  (1, 6, 'booked', NULL, '2026-08-03 11:30:00'),
  (1, 7, 'waitlist', 1, '2026-08-04 12:00:00'),
  (1, 8, 'waitlist', 2, '2026-08-05 13:00:00');

-- Session 2 (spin) with a few booked
INSERT INTO bookings (session_id, user_id, status, waitlist_position, created_at) VALUES
  (2, 4, 'booked', NULL, '2026-08-06 09:00:00'),
  (2, 5, 'booked', NULL, '2026-08-06 09:05:00');

-- Session 3 (HIIT) with cancellations and a promoted spot scenario
INSERT INTO bookings (session_id, user_id, status, waitlist_position, created_at) VALUES
  (3, 6, 'booked', NULL, '2026-08-07 08:00:00'),
  (3, 7, 'waitlist', 1, '2026-08-07 08:05:00');

-- Session 4 (Pilates) open; some members booked
INSERT INTO bookings (session_id, user_id, status, waitlist_position, created_at) VALUES
  (4, 5, 'booked', NULL, '2026-08-08 14:00:00');

-- Session 5 (Vinyasa evening) few bookings
INSERT INTO bookings (session_id, user_id, status, waitlist_position, created_at) VALUES
  (5, 4, 'booked', NULL, '2026-08-09 15:00:00'),
  (5, 8, 'booked', NULL, '2026-08-09 16:00:00');

COMMIT;
