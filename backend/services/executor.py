import pandas as pd
import matplotlib
matplotlib.use("Agg")  # Non-interactive backend (no GUI popup)
import matplotlib.pyplot as plt
import traceback
import io
import base64


def execute_code(code: str, df: pd.DataFrame) -> dict:
    """
    Safely executes LLM-generated pandas code.
    Returns a structured result dict.
    """
    local_vars = {
        "df": df.copy(),
        "pd": pd,
        "plt": plt,
    }

    try:
        exec(code, {"pd": pd, "plt": plt}, local_vars)
    except Exception as e:
        return {
            "type": "error",
            "data": f"Code execution failed: {str(e)}\n\nTraceback:\n{traceback.format_exc()}"
        }

    # Check if matplotlib figure was created
    if plt.get_fignums():
        buf = io.BytesIO()
        plt.savefig(buf, format="png", bbox_inches="tight",
                    facecolor="#111827", edgecolor="none")
        plt.close("all")
        buf.seek(0)
        img_base64 = base64.b64encode(buf.read()).decode("utf-8")
        return {
            "type": "matplotlib",
            "data": img_base64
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