import Plot from "react-plotly.js"

const exportToCSV = (data, question) => {
  if (!data || data.length === 0) return

  const headers = Object.keys(data[0]).join(",")
  const rows = data.map(row =>
    Object.values(row).map(val => `"${String(val).replace(/"/g, '""')}"`).join(",")
  )
  const csv = [headers, ...rows].join("\n")
  const blob = new Blob([csv], { type: "text/csv" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${question.slice(0, 30).replace(/[^a-z0-9]/gi, "_")}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

const exportNumberOrString = (data, question) => {
  const csv = `Question,Result\n"${question}","${data}"`
  const blob = new Blob([csv], { type: "text/csv" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${question.slice(0, 30).replace(/[^a-z0-9]/gi, "_")}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export default function ResultsPanel({ messages }) {
  const done = messages.filter(m => m.status === "done")

  if (done.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-600">
        <div className="text-center space-y-3">
          <div className="text-6xl">📊</div>
          <p className="text-lg font-medium">Your results will appear here</p>
          <p className="text-sm">Upload a dataset and ask a question</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-8">
      {done.map((msg, i) => (
        <div key={i} className="bg-gray-900 rounded-2xl p-6 space-y-4 border border-gray-800">

          {/* Question + Export Button */}
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-indigo-400">Q: {msg.question}</h3>
            {/* Export button - shown for all result types */}
            {msg.result?.type === "dataframe" && msg.result.data?.length > 0 && (
              <button
                onClick={() => exportToCSV(msg.result.data, msg.question)}
                className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded-lg transition-colors"
              >
                ⬇ Export CSV
              </button>
            )}
            {msg.result?.type === "series" && (
              <button
                onClick={() => exportToCSV(
                  Object.entries(msg.result.data).map(([k, v]) => ({ Key: k, Value: v })),
                  msg.question
                )}
                className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded-lg transition-colors"
              >
                ⬇ Export CSV
              </button>
            )}
            {msg.result?.type === "number" && (
              <button
                onClick={() => exportNumberOrString(msg.result.data, msg.question)}
                className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded-lg transition-colors"
              >
                ⬇ Export CSV
              </button>
            )}
            {msg.result?.type === "string" && (
              <button
                onClick={() => exportNumberOrString(msg.result.data, msg.question)}
                className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded-lg transition-colors"
              >
                ⬇ Export CSV
              </button>
            )}
          </div>

          {/* Chart */}
          {msg.chart && (
            <div className="rounded-xl overflow-hidden">
              <Plot
                data={JSON.parse(msg.chart).data}
                layout={{
                  ...JSON.parse(msg.chart).layout,
                  paper_bgcolor: "rgba(0,0,0,0)",
                  plot_bgcolor: "rgba(0,0,0,0)",
                  font: { color: "#e2e8f0" },
                  margin: { t: 40, r: 20, b: 40, l: 50 }
                }}
                style={{ width: "100%", height: "350px" }}
                config={{ responsive: true, displayModeBar: false }}
              />
            </div>
          )}

          {/* Table for dataframe results */}
          {msg.result?.type === "dataframe" && msg.result.data?.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-gray-700">
                    {Object.keys(msg.result.data[0]).map(col => (
                      <th key={col} className="px-3 py-2 text-gray-400 font-medium">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {msg.result.data.slice(0, 20).map((row, ri) => (
                    <tr key={ri} className="border-b border-gray-800 hover:bg-gray-800 transition-colors">
                      {Object.values(row).map((val, vi) => (
                        <td key={vi} className="px-3 py-2 text-gray-300">{String(val)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Series result */}
          {msg.result?.type === "series" && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="px-3 py-2 text-gray-400 font-medium">Key</th>
                    <th className="px-3 py-2 text-gray-400 font-medium">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(msg.result.data).slice(0, 20).map(([k, v], i) => (
                    <tr key={i} className="border-b border-gray-800 hover:bg-gray-800 transition-colors">
                      <td className="px-3 py-2 text-gray-300">{String(k)}</td>
                      <td className="px-3 py-2 text-gray-300">{String(v)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Number result */}
          {msg.result?.type === "number" && (
            <div className="text-3xl font-bold text-emerald-400">
              {msg.result.data}
            </div>
          )}

          {/* Matplotlib image result */}
          {msg.result?.type === "matplotlib" && (
            <div className="rounded-xl overflow-hidden">
              <img
                src={`data:image/png;base64,${msg.result.data}`}
                alt="matplotlib chart"
                className="w-full rounded-xl"
              />
            </div>
          )}

          {/* String result */}
          {msg.result?.type === "string" && (
            <div className="text-sm text-gray-300 bg-gray-800 rounded-lg p-3">
              {msg.result.data}
            </div>
          )}

          {/* Generated code toggle */}
          {msg.code && (
            <details className="group">
              <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-300 transition-colors select-none">
                🔍 View generated code
              </summary>
              <pre className="mt-2 text-xs bg-gray-800 text-green-400 rounded-lg p-4 overflow-x-auto whitespace-pre-wrap">
                {msg.code}
              </pre>
            </details>
          )}

        </div>
      ))}
    </div>
  )
}