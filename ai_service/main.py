import uvicorn
from fastapi import FastAPI, HTTPException
from schemas import AnalysisRequest, AnalysisResponse
from analyzer import analyze_student_behavior

app = FastAPI(
    title="LearnLog AI Behavior Analysis Engine",
    description="Python microservice to analyze student study patterns using pandas/numpy.",
    version="1.0.0"
)

@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_behavior(request: AnalysisRequest):
    try:
        response = analyze_student_behavior(request.sessions, request.courses)
        return response
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"An error occurred during analysis: {str(e)}"
        )

@app.get("/health")
async def health_check():
    return {"status": "UP", "message": "AI Behavior Engine is online"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
