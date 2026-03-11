from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from routes.upload import uploaded_data
from services import groq_service, executor, charts

router = APIRouter()

class AnalyzeRequest(BaseModel):
    question: str
    conversation_history: list = []

@router.post("/analyze")
async def analyze(request: AnalyzeRequest):
    if "df" not in uploaded_data:
        raise HTTPException(status_code=404, detail="No dataset uploaded yet")

    df = uploaded_data["df"]

    try:
        # Step 1: Ask Groq to generate Python code for the question
        code = groq_service.generate_code(
            question=request.question,
            df_info=get_df_info(df),
            conversation_history=request.conversation_history
        )

        # Step 2: Execute the generated code safely
        result = executor.execute_code(code, df)

        # Step 3: Generate chart if result is a dataframe or series
        chart_json = None
        if result.get("type") in ["dataframe", "series", "dict"]:
            chart_json = charts.generate_chart(result["data"], request.question)
            print(f"Chart generated: {chart_json is not None}")
            print(f"Result type: {result.get('type')}")
            print(f"Result data: {result.get('data')}")

        # Step 4: Ask Groq to summarize the result in plain English
        summary = groq_service.summarize_result(
            question=request.question,
            result=result,
            conversation_history=request.conversation_history
        )

        return {
            "question": request.question,
            "code": code,
            "result": result,
            "chart": chart_json,
            "summary": summary
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


def get_df_info(df):
    return {
        "columns": list(df.columns),
        "dtypes": {col: str(dtype) for col, dtype in df.dtypes.items()},
        "shape": df.shape,
        "sample": df.head(3).to_dict(orient="records")
    }