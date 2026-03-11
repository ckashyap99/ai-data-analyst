# 🤖 AI Data Analyst

An intelligent data analysis web app that lets you upload CSV/Excel files and ask questions about your data in plain English. Powered by **Groq (Llama 3.3 70B)**, built with **FastAPI + React**.

---

## 🎥 Demo

> Upload a CSV → Ask a question → Get instant analysis, charts, and summaries

![App Screenshot](screenshot.png)
![alt text](<Screenshot (355).png>)
---

## ✨ Features

- 📂 **Upload CSV or Excel files** — drag and drop or click to upload
- 💬 **Natural language queries** — ask anything about your data in plain English
- 🐍 **Auto-generated Python code** — see exactly what pandas code was executed
- 📊 **Interactive charts** — bar, line, and histogram charts via Plotly
- 📋 **Data tables** — clean tabular results for dataframe/series outputs
- ⬇️ **Export to CSV** — download any result with one click
- 🔄 **Conversation memory** — follow-up questions are context-aware
- 🗑️ **Reset button** — clear dataset and conversation instantly

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| LLM | Groq API (Llama 3.3 70B) — Free |
| Backend | FastAPI + Uvicorn |
| Data Processing | Pandas |
| Charts | Plotly |
| Frontend | React + Vite + Tailwind CSS |
| HTTP Client | Axios |
| Environment | Anaconda (Python 3.11) |

---

## 📁 Project Structure

```
ai-data-analyst/
├── backend/
│   ├── main.py                  # FastAPI entry point
│   ├── routes/
│   │   ├── upload.py            # CSV/Excel upload endpoint
│   │   └── analyze.py           # Analysis endpoint
│   ├── services/
│   │   ├── groq_service.py      # Groq API integration
│   │   ├── executor.py          # Safe Python code execution
│   │   └── charts.py            # Plotly chart generation
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── UploadPanel.jsx  # File upload UI
│   │   │   ├── ChatPanel.jsx    # Chat interface
│   │   │   └── ResultsPanel.jsx # Results + charts display
│   │   └── App.jsx
│   └── package.json
└── .env                         # API keys (not committed)
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+
- Anaconda
- Groq API key (free at [console.groq.com](https://console.groq.com))

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/ai-data-analyst.git
cd ai-data-analyst
```

### 2. Set Up Python Environment

```bash
conda create --prefix ./env python=3.11 -y
conda activate ./env
cd backend
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile
```

### 4. Start the Backend

```bash
cd backend
uvicorn main:app --reload --port 8000
```

Backend runs at: `http://localhost:8000`
API docs at: `http://localhost:8000/docs`

### 5. Start the Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## 💡 Example Questions

Once you upload a CSV, try asking:

- *"What are the summary statistics?"*
- *"Show the top 5 highest paid employees"*
- *"What is the average salary by department?"*
- *"Which city has the highest average salary?"*
- *"Show salary distribution"*
- *"How many employees are in each department?"*
- *"What is the total salary cost?"*
- *"Which column has the most missing values?"*

---

## 🏗️ Architecture

```
User
 │
 ▼
React Frontend (Port 5173)
 │  - Upload CSV/Excel
 │  - Send natural language question
 │
 ▼
FastAPI Backend (Port 8000)
 │
 ├── Upload Route
 │    └── Parse CSV/Excel with Pandas
 │        Store in memory
 │
 └── Analyze Route
      ├── 1. groq_service.py
      │    └── Send df schema + question to Groq
      │        Receive generated pandas code
      │
      ├── 2. executor.py
      │    └── Safely execute generated code
      │        Return structured result
      │
      ├── 3. charts.py
      │    └── Auto-generate Plotly chart
      │        Based on result type + question keywords
      │
      └── 4. groq_service.py
           └── Summarize result in plain English
               Return to frontend
```

---

## 🔒 Security Notes

- Code execution uses a restricted `__builtins__` sandbox
- Only CSV and Excel file types are accepted
- API keys are stored in `.env` (never committed to git)
- Dataset is stored in memory only (cleared on server restart)

---

## 🔮 Future Improvements

- [ ] Persistent conversation history (database)
- [ ] Support for multiple datasets
- [ ] PDF export of full analysis report
- [ ] Authentication & user sessions
- [ ] SQL database connectivity
- [ ] Deploy to cloud (Railway/Render)

---

## 📄 License

MIT License — free to use and modify.

---

## 🙏 Acknowledgements

- [Groq](https://groq.com) for the blazing fast free LLM API
- [Plotly](https://plotly.com) for interactive charts
- [FastAPI](https://fastapi.tiangolo.com) for the elegant backend framework
- [Vite](https://vitejs.dev) + [React](https://react.dev) for the frontend
