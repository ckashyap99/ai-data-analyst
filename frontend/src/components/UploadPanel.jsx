import { useRef, useState } from "react"
import axios from "axios"

export default function UploadPanel({ datasetInfo, setDatasetInfo }) {
  const fileRef = useRef()
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)

  const handleUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setUploading(true)
    setError(null)

    const formData = new FormData()
    formData.append("file", file)

    try {
      const res = await axios.post("http://localhost:8000/api/upload", formData)
      setDatasetInfo(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || "Upload failed")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="p-4 border-b border-gray-800">
      <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
        Dataset
      </h2>

      {!datasetInfo ? (
        <div
          onClick={() => fileRef.current.click()}
          className="border-2 border-dashed border-gray-700 rounded-xl p-6 text-center cursor-pointer hover:border-indigo-500 transition-colors"
        >
          <div className="text-3xl mb-2">📂</div>
          <p className="text-sm text-gray-400">Click to upload CSV or Excel</p>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={handleUpload}
          />
        </div>
      ) : (
        <div className="bg-gray-900 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-indigo-400">✅ {datasetInfo.filename}</span>
            <button
              onClick={() => { setDatasetInfo(null) }}
              className="text-xs text-gray-500 hover:text-red-400 transition-colors"
            >
              Remove
            </button>
          </div>
          <div className="text-xs text-gray-400">
            {datasetInfo.rows} rows × {datasetInfo.columns.length} columns
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {datasetInfo.columns.map(col => (
              <span key={col} className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded-full">
                {col}
              </span>
            ))}
          </div>
        </div>
      )}

      {uploading && <p className="text-xs text-indigo-400 mt-2">Uploading...</p>}
      {error && <p className="text-xs text-red-400 mt-2">{error}</p>}
    </div>
  )
}