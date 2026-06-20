import pandas as pd
import numpy as np
from datetime import datetime, date
from typing import List
from schemas import SessionData, CourseData, AnalysisResponse

def analyze_student_behavior(sessions: List[SessionData], courses: List[CourseData]) -> AnalysisResponse:
    # 1. Handle Empty States Gracefully
    if not sessions:
        return AnalysisResponse(
            best_time_slot="Not enough data",
            most_avoided="Not enough data",
            consistency_score=0,
            focus_score=0,
            discipline_score=0,
            burnout_risk="Low",
            trend_in_understanding="Stable",
            mood_pattern_summary="No sessions logged yet.",
            recommendations=["Log your first study session to start collecting analytics."],
            insight_of_the_week="Welcome to LearnLog! Complete daily logs to unlock behavioral insights."
        )

    # 2. Parse into Pandas DataFrames
    df_sessions = pd.DataFrame([s.model_dump() for s in sessions])
    df_courses = pd.DataFrame([c.model_dump() for c in courses])

    # Convert session dates
    df_sessions['sessionDate'] = pd.to_datetime(df_sessions['sessionDate'])
    
    # Extract Hour for time slot classification
    def get_time_slot(time_str):
        if not time_str:
            return 'AFTERNOON' # Default fallback
        try:
            h = int(time_str.split(':')[0])
            if 6 <= h < 12:
                return 'MORNING'
            elif 12 <= h < 18:
                return 'AFTERNOON'
            elif 18 <= h < 24:
                return 'EVENING'
            else:
                return 'NIGHT'
        except:
            return 'AFTERNOON'

    df_sessions['time_slot'] = df_sessions['sessionTime'].apply(get_time_slot)

    # A. Best Study Time Slot (Slot with highest average understanding score)
    slot_stats = df_sessions.groupby('time_slot')['understanding'].mean()
    if not slot_stats.empty:
        best_time_slot = slot_stats.idxmax()
    else:
        best_time_slot = "AFTERNOON"

    # B. Most Avoided Subject
    # Look for active courses with the lowest relative study counts
    active_courses = df_courses[df_courses['status'] == 'ACTIVE']
    if active_courses.empty:
        most_avoided = "None"
    else:
        # Count study sessions per course
        session_counts = df_sessions['courseId'].value_counts()
        
        # Merge counts back to active courses
        active_courses = active_courses.copy()
        active_courses['session_count'] = active_courses['id'].map(session_counts).fillna(0)
        
        # Course with absolute lowest study sessions
        min_session_course = active_courses.loc[active_courses['session_count'].idxmin()]
        
        # Only classify as avoided if they have other active courses they actually study, 
        # or if it has 0 logs.
        if min_session_course['session_count'] == 0:
            most_avoided = min_session_course['name']
        elif active_courses['session_count'].nunique() > 1:
            most_avoided = min_session_course['name']
        else:
            most_avoided = "None"

    # C. Consistency Score (based on distinct study days in last 30 days)
    today = pd.Timestamp(date.today())
    thirty_days_ago = today - pd.Timedelta(days=29)
    recent_sessions = df_sessions[df_sessions['sessionDate'] >= thirty_days_ago]
    distinct_days = recent_sessions['sessionDate'].dt.date.nunique()
    
    # Calculate consistency percentage (min denominator is 1 to avoid /0)
    days_span = min(30, (today - df_sessions['sessionDate'].min()).days + 1)
    consistency_score = int(round((distinct_days / max(1, days_span)) * 100))
    consistency_score = min(100, max(0, consistency_score))

    # D. Discipline Score (Consistency + duration volume)
    # Target: 300 minutes studied in the last 30 days
    recent_minutes = recent_sessions['durationMins'].sum()
    volume_factor = min(recent_minutes / 300, 1.0)
    discipline_score = int(round((consistency_score * 0.6) + (volume_factor * 40)))
    discipline_score = min(100, max(0, discipline_score))

    # E. Focus Score
    # Average understanding + focused mood percentage
    avg_understanding = df_sessions['understanding'].mean()
    focused_moods = df_sessions['mood'].isin(['FOCUSED', 'MOTIVATED']).mean()
    focus_score = int(round((avg_understanding * 6) + (focused_moods * 40)))
    focus_score = min(100, max(0, focus_score))

    # F. Burnout Risk
    # Checks: consecutive heavy study days, negative mood streak, falling understanding
    burnout_risk = "Low"
    
    # 1. Heavy days (>180 mins)
    daily_minutes = df_sessions.groupby('sessionDate')['durationMins'].sum()
    heavy_days = (daily_minutes > 180).sum()
    
    # 2. Decline in understanding (latest 3 vs previous)
    df_chronological = df_sessions.sort_values('sessionDate')
    understanding_decline = False
    if len(df_chronological) >= 5:
        latest_avg = df_chronological['understanding'].tail(3).mean()
        prev_avg = df_chronological['understanding'].iloc[:-3].mean()
        if latest_avg - prev_avg < -1.5:
            understanding_decline = True

    # 3. High Burnt Out mood count
    burnt_out_ratio = (df_sessions['mood'] == 'BURNT_OUT').mean()

    # Risk evaluation rules
    if (burnt_out_ratio > 0.3) or (heavy_days >= 3 and understanding_decline):
        burnout_risk = "High"
    elif (burnt_out_ratio > 0.1) or heavy_days >= 1 or understanding_decline:
        burnout_risk = "Medium"

    # G. Trend in Understanding
    # Compute regression slope on chronological understanding scores
    trend_in_understanding = "Stable"
    if len(df_chronological) >= 3:
        x = np.arange(len(df_chronological))
        y = df_chronological['understanding'].values
        slope = np.polyfit(x, y, 1)[0]
        if slope > 0.05:
            trend_in_understanding = "Upward"
        elif slope < -0.05:
            trend_in_understanding = "Downward"

    # H. Mood Pattern Summary
    dominant_mood = df_sessions['mood'].mode().iloc[0]
    focused_ratio = (df_sessions['mood'] == 'FOCUSED').mean()
    
    if focused_ratio > 0.5:
        mood_pattern_summary = f"You maintain strong mental absorption. {focused_ratio:.0%} of study blocks are highly focused."
    elif dominant_mood == 'BURNT_OUT':
        mood_pattern_summary = "Fatigue is dominant. You are regularly logging sessions under mental exhaustion."
    elif dominant_mood == 'DISTRACTED':
        mood_pattern_summary = "Flow state is fragmented. Frequent notifications or task-switching are affecting your sessions."
    elif dominant_mood == 'MOTIVATED':
        mood_pattern_summary = "High motivation levels. You choose to study with positive, goal-oriented drive."
    else:
        mood_pattern_summary = "Variable study mood. Focus levels alternate depending on subject matter."

    # I. Recommendations Bullet points generator
    recommendations = []
    
    # Time slot recommendation
    if best_time_slot == 'MORNING':
        recommendations.append("Peak Comprehension: Schedule your hardest analytical topics (e.g. proof derivation) before noon.")
    elif best_time_slot == 'NIGHT':
        recommendations.append("Late Peak: You show strong understanding at night, but protect your sleep schedules.")
    
    # Avoided course recommendation
    if most_avoided != "None":
        recommendations.append(f"Friction Reduction: Break down '{most_avoided}' into micro 10-minute tasks to overcome initial study resistance.")

    # Burnout recommendation
    if burnout_risk in ['High', 'Medium']:
        recommendations.append("Strategic Pauses: Shift to 25-minute Pomodoro sprints. Force yourself to take 5-minute active breaks.")
        recommendations.append("Cognitive Reset: Avoid consecutive 3+ hour heavy study days to restore mental stamina.")
    
    # General positive reinforcement
    if consistency_score > 70:
        recommendations.append("Consistency Lock: You show high habit formation. Maintain current schedules.")
    else:
        recommendations.append("Micro-Logs: Build habits by committing to study just 15 minutes a day, regardless of outcome.")

    # Ensure at least one recommendation is present
    if not recommendations:
        recommendations.append("Steady Study: Continue logging study blocks at consistent times to unlock additional coaching advice.")

    # J. Insight of the week
    if most_avoided != "None":
        insight_of_the_week = f"Behavioral Gap: You are maintaining good habits, but you're actively avoiding '{most_avoided}'. Address this blocker first."
    elif burnout_risk == "High":
        insight_of_the_week = "Cognitive Exhaustion Alert: Study durations are high, but comprehension is declining. Progress requires active recovery."
    elif consistency_score > 80:
        insight_of_the_week = "Habit Loop Success: Exceptional daily consistency. Your academic behavior indicates highly disciplined focus patterns."
    else:
        insight_of_the_week = "Habit Lock In-Progress: Focus on study frequency (distinct days logged) rather than long, fatiguing single sessions."

    return AnalysisResponse(
        best_time_slot=best_time_slot,
        most_avoided=most_avoided,
        consistency_score=consistency_score,
        focus_score=focus_score,
        discipline_score=discipline_score,
        burnout_risk=burnout_risk,
        trend_in_understanding=trend_in_understanding,
        mood_pattern_summary=mood_pattern_summary,
        recommendations=recommendations,
        insight_of_the_week=insight_of_the_week
    )
