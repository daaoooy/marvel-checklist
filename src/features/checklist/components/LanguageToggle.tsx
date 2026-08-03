import type { Language } from '../types'

type LanguageToggleProps = {
  language: Language
  onChange: (language: Language) => void
}

function LanguageToggle({ language, onChange }: LanguageToggleProps) {
  return (
    <div className="flex shrink-0 rounded-full bg-(--code-bg) p-0.5 text-xs font-medium whitespace-nowrap">
      <button
        type="button"
        onClick={() => onChange('ko')}
        className={
          language === 'ko'
            ? 'rounded-full bg-(--accent) px-2.5 py-1 text-white shadow-sm transition-colors'
            : 'rounded-full px-2.5 py-1 text-(--text) opacity-70 transition-colors hover:opacity-100'
        }
      >
        한국어
      </button>
      <button
        type="button"
        onClick={() => onChange('en')}
        className={
          language === 'en'
            ? 'rounded-full bg-(--accent) px-2.5 py-1 text-white shadow-sm transition-colors'
            : 'rounded-full px-2.5 py-1 text-(--text) opacity-70 transition-colors hover:opacity-100'
        }
      >
        English
      </button>
    </div>
  )
}

export default LanguageToggle
