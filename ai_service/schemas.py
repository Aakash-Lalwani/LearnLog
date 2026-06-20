from pydantic import BaseModel, Field
from typing import List, Optional

class SessionData(BaseModel):
    id: str
    courseId: str
    courseName: str
    topic: str
    durationMins: int
    mood: str
    understanding: int
    sessionDate: str
    sessionTime: Optional[str] = None

class CourseData(BaseModel):
    id: str
    name: str
    status: str
    enrollmentReason: str

class AnalysisRequest(BaseModel):
    sessions: List[SessionData]
    courses: List[CourseData]

class AnalysisResponse(BaseModel):
    best_time_slot: str
    most_avoided: str
    consistency_score: int
    focus_score: int
    discipline_score: int
    burnout_risk: str
    trend_in_understanding: str
    mood_pattern_summary: str
    recommendations: List[str]
    insight_of_the_week: str
