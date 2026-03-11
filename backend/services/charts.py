import plotly.express as px
import pandas as pd
import json
from plotly.utils import PlotlyJSONEncoder


def generate_chart(data, question: str) -> str | None:
    try:
        # Convert to DataFrame
        if isinstance(data, dict):
            # Check if values are dicts (records format) or simple values
            first_val = next(iter(data.values()), None)
            if isinstance(first_val, dict):
                df = pd.DataFrame.from_dict(data, orient="index").reset_index()
                df.columns = ["Category"] + list(df.columns[1:])
            else:
                df = pd.DataFrame(list(data.items()), columns=["Category", "Value"])
        elif isinstance(data, list) and len(data) > 0:
            df = pd.DataFrame(data)
        else:
            return None

        if df.empty or len(df.columns) < 2:
            return None

        # Identify x and y columns
        num_cols = df.select_dtypes(include="number").columns.tolist()
        non_num_cols = df.select_dtypes(exclude="number").columns.tolist()

        if not num_cols:
            return None

        y_col = num_cols[0]
        x_col = non_num_cols[0] if non_num_cols else df.columns[0]

        # Pick chart type based on question keywords
        question_lower = question.lower()
        fig = None

        if any(w in question_lower for w in ["trend", "over time", "by year", "by month", "timeline"]):
            fig = px.line(df, x=x_col, y=y_col, title=question)

        elif any(w in question_lower for w in ["distribution", "histogram", "spread"]):
            fig = px.histogram(df, x=y_col, title=question)

        elif any(w in question_lower for w in ["compare", "by", "per", "each", "top", "bottom", "highest", "lowest", "most", "least"]):
            fig = px.bar(df, x=x_col, y=y_col, title=question,
                        color=x_col, color_discrete_sequence=px.colors.qualitative.Pastel)

        else:
            # Default: bar chart
            fig = px.bar(df, x=x_col, y=y_col, title=question,
                        color=x_col, color_discrete_sequence=px.colors.qualitative.Pastel)

        if fig is None:
            return None

        fig.update_layout(
            plot_bgcolor="rgba(0,0,0,0)",
            paper_bgcolor="rgba(0,0,0,0)",
            font_color="#e2e8f0",
            showlegend=False,
            title_font_size=13
        )

        fig.update_xaxes(gridcolor="#374151")
        fig.update_yaxes(gridcolor="#374151")

        return json.dumps(fig.to_dict(), cls=PlotlyJSONEncoder)

    except Exception as e:
        print(f"Chart error: {e}")
        import traceback
        traceback.print_exc()
        return None