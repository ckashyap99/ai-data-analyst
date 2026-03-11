import { useState, useRef, useEffect } from "react"
import axios from "axios"

const SUGGESTIONS = [
  "Show me the first 10 rows",
  "What are the summary statistics?",
  "Which column has the most missing values?",
  "Show the top 5 most frequent values in each column",
]

export default function ChatPanel({ datasetInfo, messages, setMessages, isAnalyzing, setIsAnalyzing }) {
  const [input, setInput] = useState("")
  const bottomRef = useRef()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const buildHistory = () => {
    return messages.flatMap(m => [
      { role: "user", content: m.question },
      { role: "assistant", content: m.summary || "" }
    ])
  }

  const sendMessage = async (question) => {
    if (!question.trim() || !datasetInfo || isAnalyzing) return

    setIsAnalyzing(true)
    setInput("")

    const userMsg = { question, status: "loading" }
    setMessages(prev => [...prev, userMsg])

    try {
      const res = await axios.post("http://localhost:8000/api/analyze", {
        question,
        conversation_history: buildHistory()
      })

      setMessages(prev =>
        prev.map((m, i) =>
          i === prev.length - 1 ? { ...res.data, status: "done" } : m
        )
      )
    } catch (err) {
      setMessages(prev =>
        prev.map((m, i) =>
          i === prev.length - 1
            ? { question, status: "error", error: err.response?.data?.detail || "Something went wrong" }
            : m
        )
      )
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Message history */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && datasetInfo && (
          <div className="space-y-2">
            <p className="text-xs text-gray-500">Try asking:</p>
            {SUGGESTIONS.map(s => (
              <button
                key={s}
                onClick={() => sendMessage(s)}
                className="block w-full text-left text-xs bg-gray-900 hover:bg-gray-800 text-gray-300 px-3 py-2 rounded-lg transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {messages.length === 0 && !datasetInfo && (
          <div className="text-center text-gray-600 text-xs mt-8">
            <div className="text-4xl mb-2">💬</div>
            <p>Upload a dataset to start chatting</p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className="space-y-1">
            <div className="text-xs font-medium text-indigo-400">You</div>
            <div className="text-sm text-gray-200 bg-gray-900 rounded-lg px-3 py-2">
              {msg.question}
            </div>
            {msg.status === "loading" && (
              <div className="text-xs text-gray-500 animate-pulse pl-1">
                ⏳ Analyzing...
              </div>
            )}
            {msg.status === "error" && (
              <div className="text-xs text-red-400 pl-1">❌ {msg.error}</div>
            )}
            {msg.status === "done" && msg.summary && (
              <>
                <div className="text-xs font-medium text-emerald-400 mt-1">AI</div>
                <div className="text-sm text-gray-300 bg-gray-900 rounded-lg px-3 py-2">
                  {msg.summary}
                </div>
              </>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-800">
        {!datasetInfo && (
          <p className="text-xs text-gray-500 mb-2 text-center">Upload a dataset first</p>
        )}
        <div className="flex gap-2">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && sendMessage(input)}
            placeholder={datasetInfo ? "Ask anything about your data..." : "No dataset loaded"}
            disabled={!datasetInfo || isAnalyzing}
            className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-600 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!datasetInfo || isAnalyzing || !input.trim()}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            {isAnalyzing ? "..." : "Ask"}
          </button>
        </div>
      </div>
    </div>
  )
}