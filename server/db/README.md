Schema overview

This folder contains the SQLite schema and seed data used by the Gym Class Booker backend.

Files:
- schema.sql — Full CREATE TABLE statements, CHECK constraints, foreign keys and helpful indexes.
- seed.sql — INSERT statements providing sample users, trainer profiles, class types, membership plans, example sessions and bookings to exercise common flows (booked, waitlist, cancelled).

Key tables and relations:
- users: all users (members, trainers, admins). Role is validated via a CHECK constraint. Password hash is nullable (for social auth scenarios).
- trainer_profiles: 1:1 extension for users with role='trainer' (user_id is UNIQUE and cascades on user delete).
- class_types: catalog of class kinds (duration, default capacity, level).
- class_sessions: scheduled instances of class_types with a trainer (trainer_id references users). capacity can override class_types.default_capacity. Deleting a class_type is restricted while sessions exist.
- bookings: links users to class_sessions. status supports 'booked', 'cancelled', and 'waitlist'. waitlist_position stores ordering when on the waitlist. A UNIQUE(session_id, user_id) constraint prevents duplicate bookings.
- membership_plans and memberships: plans and per-user subscriptions. memberships reference users and plans.

Indexes optimize common queries: sessions by start_time, class_type and trainer; bookings by session and status; memberships by user.

Runtime notes
- Ensure SQLite foreign keys are enforced at runtime. The DB client must enable PRAGMA foreign_keys = ON (the top of schema.sql includes the same directive but it must also be set on the connection that opens the DB).
- Timestamps use SQLite CURRENT_TIMESTAMP and ISO-like formats. Backend code should treat dates consistently (UTC recommended).
- The seed data uses explicit ids to make examples easier to reference from tests. When importing into an existing DB, be aware of id collisions.

Suggested enforcement for booking flows
- Enforce business rules in application code: when creating a booking check how many 'booked' entries exist for a session and compare to capacity (fall back to class_types.default_capacity when session.capacity IS NULL). If full, insert booking with status='waitlist' and an appropriate waitlist_position (MAX+1).
- On cancellation of a 'booked' entry, promote the earliest waitlist entry (status->'booked', waitlist_position->NULL). Do promotions inside a transaction to avoid race conditions.

Files in this directory are read by the backend at boot. Keep seed.sql separate from schema.sql so you can control whether to populate demo data in different environments.
