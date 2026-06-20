-- Table definition for users
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'STUDENT',
    year INT,
    stream VARCHAR(100),
    college VARCHAR(200),
    is_verified BOOLEAN DEFAULT FALSE,
    otp_code VARCHAR(6),
    otp_expiry TIMESTAMP,
    plan VARCHAR(20) DEFAULT 'FREE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index on email to speed up authentication queries
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Table definition for courses
CREATE TABLE IF NOT EXISTS courses (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    platform VARCHAR(100),
    enrollment_reason VARCHAR(50) NOT NULL,
    reason_note TEXT,
    initial_confidence INT CHECK (initial_confidence >= 1 AND initial_confidence <= 10),
    expected_outcome TEXT,
    status VARCHAR(20) DEFAULT 'ACTIVE',
    semester INT,
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for courses to support user-scoped reads
CREATE INDEX IF NOT EXISTS idx_courses_user ON courses(user_id);

-- Table definition for study_sessions
CREATE TABLE IF NOT EXISTS study_sessions (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    topic VARCHAR(300) NOT NULL,
    duration_mins INT NOT NULL CHECK (duration_mins > 0),
    mood VARCHAR(30) NOT NULL,
    understanding INT CHECK (understanding >= 1 AND understanding <= 10),
    notes TEXT,
    session_date DATE NOT NULL,
    session_time TIME,
    logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for study sessions to optimize history queries
CREATE INDEX IF NOT EXISTS idx_sessions_user ON study_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_course ON study_sessions(course_id);
CREATE INDEX IF NOT EXISTS idx_sessions_date ON study_sessions(session_date);

-- Table definition for ai_reports
CREATE TABLE IF NOT EXISTS ai_reports (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    report_type VARCHAR(30) NOT NULL,
    week_start DATE NOT NULL,
    focus_score INT NOT NULL,
    discipline_score INT NOT NULL,
    burnout_risk VARCHAR(20) NOT NULL,
    best_time_slot VARCHAR(50) NOT NULL,
    most_avoided VARCHAR(200) NOT NULL,
    insights_json JSONB NOT NULL,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for user AI reports to speed up queries
CREATE INDEX IF NOT EXISTS idx_reports_user ON ai_reports(user_id);

-- Table definition for goals
CREATE TABLE IF NOT EXISTS goals (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    target_type VARCHAR(30) NOT NULL,
    target_value INT NOT NULL CHECK (target_value > 0),
    week_start DATE NOT NULL,
    is_achieved BOOLEAN DEFAULT FALSE,
    streak_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_goals_user ON goals(user_id);
CREATE INDEX IF NOT EXISTS idx_goals_week ON goals(week_start);

-- Table definition for notifications
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);

-- Table definition for mentor_students (Phase 6)
CREATE TABLE IF NOT EXISTS mentor_students (
    mentor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    linked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (mentor_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_mentor_students_mentor ON mentor_students(mentor_id);
CREATE INDEX IF NOT EXISTS idx_mentor_students_student ON mentor_students(student_id);

-- Table definition for mentor_comments (Phase 6)
CREATE TABLE IF NOT EXISTS mentor_comments (
    id UUID PRIMARY KEY,
    mentor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_mentor_comments_student ON mentor_comments(student_id);
CREATE INDEX IF NOT EXISTS idx_mentor_comments_mentor ON mentor_comments(mentor_id);

