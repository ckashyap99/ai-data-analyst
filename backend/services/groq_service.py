import os
from groq import Groq
from dotenv import load_dotenv
import json

load_dotenv(dotenv_path="D:/conda_envs/ai-data-analyst/.env")

client = Groq(api_key=os.getenv("GROQ_API_KEY"))
MODEL = os.getenv("GROQ_MODEL", "llama-3.1-70b-versatile")


def generate_code(question: str, df_info: dict, conversation_history: list) -> str:
    system_prompt = f"""You are an expert Python data analyst.
You are given a pandas DataFrame called `df` with the following structure:
- Columns: {df_info['columns']}
- Data types: {df_info['dtypes']}
- Shape: {df_info['shape']} (rows, columns)
- Sample data: {json.dumps(df_info['sample'], default=str)}

Your job is to write Python code to answer the user's question.

STRICT RULES:
1. ONLY output raw Python code — no markdown, no backticks, no explanation
2. The DataFrame is already loaded as `df`
3. Store your final result in a variable called `result`
4. `result` must be one of: a DataFrame, a Series, a dict, a number, or a string
5. Do NOT use plt.show() or any display functions
6. Do NOT import pandas (already imported as pd)
7. Keep code concise and correct
8. If result is a DataFrame with a named index (like df.describe()), always call .reset_index() on it
9. Always round float values to 2 decimal places where appropriate
10. For summary statistics, use: result = df.describe().round(2).reset_index()
"""

    messages = [{"role": "system", "content": system_prompt}]

    # Add conversation history for follow-up awareness
    for msg in conversation_history[-6:]:  # last 3 exchanges
        messages.append(msg)

    messages.append({"role": "user", "content": question})

    response = client.chat.completions.create(
        model=MODEL,
        messages=messages,
        temperature=0.1,  # low temp = more deterministic code
        max_tokens=1024
    )

    code = response.choices[0].message.content.strip()

    # Strip accidental markdown code fences
    if code.startswith("```"):
        code = code.split("```")[1]
        if code.startswith("python"):
            code = code[6:]
    code = code.strip()

    return code


def summarize_result(question: str, result: dict, conversation_history: list) -> str:
    system_prompt = """You are a precise data analyst assistant.
Your job is to summarize the result of a Python pandas analysis.

STRICT RULES:
1. Only use numbers and facts that are EXPLICITLY present in the Result provided
2. NEVER invent, estimate, or assume any values not in the Result
3. If a value is not in the Result, do not mention it
4. Be concise — 2-4 sentences maximum
5. Be specific with the exact numbers from the Result"""

    result_str = json.dumps(result.get("data"), default=str)[:2000]

    messages = [{"role": "system", "content": system_prompt}]
    for msg in conversation_history[-4:]:
        messages.append(msg)

    messages.append({
        "role": "user",
        "content": f"Question: {question}\n\nResult (use ONLY these values): {result_str}"
    })

    response = client.chat.completions.create(
        model=MODEL,
        messages=messages,
        temperature=0.0,  # zero temp = no creativity, facts only
        max_tokens=512
    )

    return response.choices[0].message.content.strip()