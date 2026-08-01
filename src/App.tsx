import { useState } from 'react'
import './App.css'
import TmdbTitlesPreview from './features/checklist/components/TmdbTitlesPreview'

function App() {
  const [showTmdbPreview, setShowTmdbPreview] = useState(false)

  if (showTmdbPreview) {
    return <TmdbTitlesPreview onBack={() => setShowTmdbPreview(false)} />
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <h1>마블 체크리스트</h1>
      <p className="status">구현 중</p>
      <button
        onClick={() => setShowTmdbPreview(true)}
        className="rounded border border-(--accent) px-3 py-1.5 text-sm text-(--accent)"
      >
        TMDB 목록 미리보기
      </button>
    </div>
  )
}

export default App
