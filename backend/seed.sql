-- ====================================================================
-- LEARNLOG SEED DATA SCRIPT
-- ====================================================================
-- Use this script to populate your PostgreSQL database with test data.
-- This will light up all dashboard graphs, streaks, slots, and stats.

-- 1. Insert Verified Test User (password is 'Password123')
INSERT INTO users (id, name, email, password_hash, role, year, stream, college, is_verified, plan, created_at, updated_at)
VALUES (
    'c8a2b5e2-45df-41a4-9721-39c2beea2189',
    'Alex Mercer',
    'test.student@university.edu',
    '$2a$10$Uo2F3L20vPqG.d3Q3hGgMug272oK.6c76u92B8/2W9E1WqH9L/G2O',
    'STUDENT',
    3,
    'Computer Science',
    'Silicon Valley Tech',
    true,
    'FREE',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
) ON CONFLICT (email) DO NOTHING;

-- 2. Insert Courses for Alex
INSERT INTO courses (id, user_id, name, platform, enrollment_reason, reason_note, initial_confidence, expected_outcome, status, semester, start_date, end_date, created_at)
VALUES 
(
    'b387e025-fbbf-4cf4-9276-8051a81cc23a',
    'c8a2b5e2-45df-41a4-9721-39c2beea2189',
    'Design and Analysis of Algorithms',
    'University Classroom',
    'PLACEMENT',
    'Crucial for technical interviews.',
    4,
    'Pass interviews, master dynamic programming.',
    'ACTIVE',
    5,
    '2026-06-01',
    '2026-09-30',
    CURRENT_TIMESTAMP - INTERVAL '10 days'
),
(
    '1b6f00db-8c70-4e58-8b77-cfc8133efb25',
    'c8a2b5e2-45df-41a4-9721-39c2beea2189',
    'Deep Learning Specialization',
    'Coursera',
    'PASSION',
    'Extremely interested in artificial neural networks.',
    7,
    'Build and deploy computer vision algorithms.',
    'ACTIVE',
    5,
    '2026-06-05',
    '2026-08-30',
    CURRENT_TIMESTAMP - INTERVAL '8 days'
),
(
    'df630713-3efd-4e97-9e7b-c99df3d27409',
    'c8a2b5e2-45df-41a4-9721-39c2beea2189',
    'Database Systems Foundation',
    'University Classroom',
    'FORCED',
    'Mandatory core requirement.',
    5,
    'Learn SQL and transaction isolation internals.',
    'COMPLETED',
    4,
    '2026-01-10',
    '2026-05-20',
    CURRENT_TIMESTAMP - INTERVAL '150 days'
) ON CONFLICT DO NOTHING;

-- 3. Insert Study Sessions (to create a 3-day streak ending today)
INSERT INTO study_sessions (id, user_id, course_id, topic, duration_mins, mood, understanding, notes, session_date, session_time, logged_at)
VALUES
-- Session today: Morning slot
(
    '7ea89ef8-028c-4f76-96cb-8418f77e20d2',
    'c8a2b5e2-45df-41a4-9721-39c2beea2189',
    'b387e025-fbbf-4cf4-9276-8051a81cc23a',
    'Dynamic Programming: Knapsack Optimizations',
    90,
    'FOCUSED',
    8,
    'Mastered the item optimization state equations. Feeling great.',
    CURRENT_DATE,
    '10:30:00',
    CURRENT_TIMESTAMP
),
-- Session yesterday: Afternoon slot
(
    'e77e92b8-f028-447a-bca9-598d5c7ee001',
    'c8a2b5e2-45df-41a4-9721-39c2beea2189',
    'b387e025-fbbf-4cf4-9276-8051a81cc23a',
    'Graph Traversals: DFS & BFS Practice',
    60,
    'FOCUSED',
    9,
    'Implemented iterative stack and queue algorithms. Zero bugs.',
    CURRENT_DATE - INTERVAL '1 day',
    '14:15:00',
    CURRENT_TIMESTAMP - INTERVAL '1 day'
),
-- Session 2 days ago: Evening slot
(
    'a9cbcfd3-fcd3-4e4b-a9b0-9cb5eeea9002',
    'c8a2b5e2-45df-41a4-9721-39c2beea2189',
    '1b6f00db-8c70-4e58-8b77-cfc8133efb25',
    'Neural Networks Backpropagation Derivation',
    120,
    'DISTRACTED',
    5,
    'The vector calculus got complex. Checked notifications too often.',
    CURRENT_DATE - INTERVAL '2 days',
    '19:30:00',
    CURRENT_TIMESTAMP - INTERVAL '2 days'
),
-- Session 4 days ago: Morning slot
(
    'c9b8ae02-f011-4776-bb09-5a8b7c7d0d04',
    'c8a2b5e2-45df-41a4-9721-39c2beea2189',
    'df630713-3efd-4e97-9e7b-c99df3d27409',
    'B-Trees Indexing & Disk Storage Blocks',
    45,
    'MOTIVATED',
    8,
    'Learned how nodes divide. Dynamic balancing is awesome.',
    CURRENT_DATE - INTERVAL '4 days',
    '08:45:00',
    CURRENT_TIMESTAMP - INTERVAL '4 days'
),
-- Session 5 days ago: Night slot
(
    'a88cb7f2-e222-4876-bca0-c9a8b7e28905',
    'c8a2b5e2-45df-41a4-9721-39c2beea2189',
    '1b6f00db-8c70-4e58-8b77-cfc8133efb25',
    'Convolutional Architectures: ResNet Blocks',
    110,
    'BURNT_OUT',
    4,
    'Studied too late. Brain felt completely foggy by the end.',
    CURRENT_DATE - INTERVAL '5 days',
    '23:15:00',
    CURRENT_TIMESTAMP - INTERVAL '5 days'
) ON CONFLICT DO NOTHING;

-- 4. Insert Test Mentor User (password is 'Password123')
INSERT INTO users (id, name, email, password_hash, role, year, stream, college, is_verified, plan, created_at, updated_at)
VALUES (
    'd8a2b5e2-45df-41a4-9721-39c2beea2190',
    'Test Mentor',
    'test.mentor@university.edu',
    '$2a$10$Uo2F3L20vPqG.d3Q3hGgMug272oK.6c76u92B8/2W9E1WqH9L/G2O',
    'MENTOR',
    NULL,
    NULL,
    'University Mentor Board',
    true,
    'FREE',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
) ON CONFLICT (email) DO NOTHING;

-- 5. Insert mentor-student link
INSERT INTO mentor_students (mentor_id, student_id, linked_at)
VALUES (
    'd8a2b5e2-45df-41a4-9721-39c2beea2190',
    'c8a2b5e2-45df-41a4-9721-39c2beea2189',
    CURRENT_TIMESTAMP
) ON CONFLICT DO NOTHING;

