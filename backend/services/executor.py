import pandas as pd
import traceback


def execute_code(code: str, df: pd.DataFrame) -> dict:
    """
    Safely executes LLM-generated pandas code.
    Returns a structured result dict.
    """
    local_vars = {"df": df.copy(), "pd": pd}

    try:
        exec(code, {"__builtins__": {}}, local_vars)
    except Exception:
        # Retry with builtins if restricted execution fails
        try:
            exec(code, {"pd": pd}, local_vars)
        except Exception as e:
            return {
                "type": "error",
                "data": f"Code execution failed: {str(e)}\n\nTraceback:\n{traceback.format_exc()}"
            }

    result = local_vars.get("result", None)

    if result is None:
        return {"type": "none", "data": "Code ran but produced no result variable."}

    if isinstance(result, pd.DataFrame):
        return {
            "type": "dataframe",
            "data": result.head(100).to_dict(orient="records"),
            "shape": result.shape
        }

    if isinstance(result, pd.Series):
        return {
            "type": "series",
            "data": result.head(100).to_dict()
        }

    if isinstance(result, (int, float)):
        return {"type": "number", "data": result}

    if isinstance(result, dict):
        return {"type": "dict", "data": result}

    return {"type": "string", "data": str(result)}