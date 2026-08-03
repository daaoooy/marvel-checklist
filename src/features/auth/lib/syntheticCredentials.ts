// Supabase Auth는 이메일/비밀번호 기준으로만 계정을 구분한다. 이름+생년월일만으로 로그인하기 위해,
// 둘을 합쳐 해시한 값으로 실제 발송되지 않는 가짜 이메일/비밀번호를 결정론적으로 만들어서
// 그 위에서 이메일/비밀번호 인증을 그대로 사용한다 (매번 같은 이름+생년월일이면 같은 계정으로 로그인됨).
// 이름이 같고 생년월일도 같은 두 사람은 이 방식에서 서로 구분할 수 없다 — 보안보다 단순함을 우선한 선택.
async function sha256Hex(input: string) {
  const data = new TextEncoder().encode(input)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

function normalizeName(name: string) {
  return name.trim().replace(/\s+/g, '').normalize('NFC')
}

export async function getSyntheticCredentials(name: string, birthdateDigits: string) {
  const hash = await sha256Hex(`${normalizeName(name)}:${birthdateDigits}`)
  return {
    email: `u${hash.slice(0, 24)}@mcu-watch-list.dev`,
    password: hash,
  }
}

// "홍길동 19900101"/"홍길동19900101"처럼 이름과 생년월일(YYYYMMDD, 8자리)을
// 띄어쓰기 있어도 없어도 한 줄에서 분리한다.
export function parseNameAndBirthdate(input: string): { name: string; birthdateDigits: string } | null {
  const match = input.trim().match(/^(.+?)\s*(\d{8})$/)
  if (!match) return null
  return { name: match[1], birthdateDigits: match[2] }
}

export function birthdateToDigits(birthdateInput: string) {
  return birthdateInput.replaceAll('-', '')
}
