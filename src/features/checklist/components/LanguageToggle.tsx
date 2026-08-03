import type { Language } from '../types'

type LanguageToggleProps = {
  language: Language
  onChange: (language: Language) => void
}

function LanguageToggle({ language, onChange }: LanguageToggleProps) {
  return (
    <div className="flex rounded-full bg-(--code-bg) p-1 text-sm font-medium">
      <button
        type="button"
        onClick={() => onChange('ko')}
        className={
          language === 'ko'
            ? 'rounded-full bg-(--accent) px-3.5 py-1.5 text-white shadow-sm transition-colors'
            : 'rounded-full px-3.5 py-1.5 text-(--text) opacity-70 transition-colors hover:opacity-100'
        }
      >
        한국어
      </button>
      <button
        type="button"
        onClick={() => onChange('en')}
        className={
          language === 'en'
            ? 'rounded-full bg-(--accent) px-3.5 py-1.5 text-white shadow-sm transition-colors'
            : 'rounded-full px-3.5 py-1.5 text-(--text) opacity-70 transition-colors hover:opacity-100'
        }
      >
        English
      </button>
    </div>
  )
}

export default LanguageToggle
