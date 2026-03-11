import { useState } from "react"
import UploadPanel from "./components/UploadPanel"
import ChatPanel from "./components/ChatPanel"
import ResultsPanel from "./components/ResultsPanel"

export default function App() {
  const [datasetInfo, setDatasetInfo] = useState(null)
  const [messages, setMessages] = useState([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const handleReset = () => {
    setDatasetInfo(null)
    setMessages([])
    setIsAnalyzing(false)
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
          AI
        </div>
        <h1 className="text-xl font-semibold">AI Data Analyst</h1>
        {datasetInfo && (
          <span className="ml-4 text-sm text-gray-400">
            📊 {datasetInfo.filename} — {datasetInfo.rows} rows × {datasetInfo.columns.length} columns
          </span>
        )}
        {/* Reset Button */}
        {(datasetInfo || messages.length > 0) && (
          <button
            onClick={handleReset}
            className="ml-auto text-xs bg-red-900 hover:bg-red-700 text-red-300 px-3 py-1.5 rounded-lg transition-colors"
          >
            🔄 Reset Session
          </button>
        )}
      </header>

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Upload + Chat */}
        <div className="w-1/3 border-r border-gray-800 flex flex-col">
          <UploadPanel datasetInfo={datasetInfo} setDatasetInfo={setDatasetInfo} />
          <ChatPanel
            datasetInfo={datasetInfo}
            messages={messages}
            setMessages={setMessages}
            isAnalyzing={isAnalyzing}
            setIsAnalyzing={setIsAnalyzing}
          />
        </div>

        {/* Right: Results */}
        <div className="flex-1 overflow-y-auto">
          <ResultsPanel messages={messages} />
        </div>
      </div>
    </div>
  )
}