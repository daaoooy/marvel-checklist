import { useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabaseClient";

type PasswordMode = "login" | "signup";
type View = "password" | "magicLinkRequest" | "magicLinkSent";

// Supabase Auth는 이메일/전화번호 기준으로만 계정을 구분해서, 순수 아이디 로그인을 지원하지 않는다.
// 아이디를 내부적으로 실제 발송되지 않는 가짜 이메일로 변환해 그 위에서 이메일/비밀번호 인증을 그대로 사용한다.
// .internal/.test 같은 예약 TLD는 Supabase가 "유효하지 않은 이메일"로 거부해서, 일반적인 TLD(.dev)를 사용한다.
function toSyntheticEmail(username: string) {
  return `${username.trim().toLowerCase()}@mcu-watch-list.dev`;
}

function Login() {
  const [view, setView] = useState<View>("password");
  const [passwordMode, setPasswordMode] = useState<PasswordMode>("login");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handlePasswordSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage("");

    const syntheticEmail = toSyntheticEmail(username);
    const { error } =
      passwordMode === "signup"
        ? await supabase.auth.signUp({
            email: syntheticEmail,
            password,
            options: { data: { name, username } },
          })
        : await supabase.auth.signInWithPassword({
            email: syntheticEmail,
            password,
          });

    setSubmitting(false);
    if (error) {
      setErrorMessage(error.message);
    }
    // 성공하면 useSession이 세션 변화를 감지해서 자동으로 화면이 전환된다.
  }

  async function handleSendMagicLink(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage("");

    const { error } = await supabase.auth.signInWithOtp({ email });

    setSubmitting(false);
    if (error) {
      setErrorMessage(error.message);
      return;
    }
    setView("magicLinkSent");
    // 메일함에서 링크를 클릭하면, 같은 브라우저에서 자동으로 로그인 처리된다 (코드 입력 불필요).
  }

  function switchView(next: View) {
    setView(next);
    setErrorMessage("");
  }

  if (view === "magicLinkSent") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
        <h2 className="text-4xl">MCU WATCH LIST</h2>
        <p className="status">{email}로 로그인 링크를 보냈어요</p>
        <p className="text-sm opacity-70">
          메일함에서 링크를 클릭하면 로그인 됩니다
        </p>
        <button
          type="button"
          onClick={() => switchView("magicLinkRequest")}
          className="text-sm opacity-70"
        >
          이메일 다시 입력하기
        </button>
      </div>
    );
  }

  if (view === "magicLinkRequest") {
    return (
      <form
        onSubmit={handleSendMagicLink}
        className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center"
      >
        <h2 className="text-4xl">MCU WATCH LIST</h2>
        <p className="status">이메일로 로그인</p>
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="w-full max-w-xs rounded border border-(--border) px-3 py-2 text-center"
        />
        <button
          type="submit"
          disabled={submitting}
          className="w-full max-w-xs rounded bg-(--accent) px-3 py-2 text-sm text-white disabled:opacity-50"
        >
          {submitting ? "보내는 중..." : "로그인 링크 받기"}
        </button>
        <button
          type="button"
          onClick={() => switchView("password")}
          className="text-sm opacity-70"
        >
          아이디로 로그인
        </button>
        {errorMessage && <p className="text-sm text-red-500">{errorMessage}</p>}
      </form>
    );
  }

  return (
    <form
      onSubmit={handlePasswordSubmit}
      className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center"
    >
      <h2 className="text-4xl">MCU WATCH LIST</h2>
      <p className="status">
        {passwordMode === "signup" ? "회원가입" : "로그인"}
      </p>

      {passwordMode === "signup" && (
        <input
          type="text"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="이름"
          className="w-full max-w-xs rounded border border-(--border) px-3 py-2 text-center"
        />
      )}
      <input
        type="text"
        required
        pattern="[a-zA-Z0-9_]+"
        title="영문, 숫자, 밑줄(_)만 사용할 수 있어요"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
        placeholder="아이디"
        className="w-full max-w-xs rounded border border-(--border) px-3 py-2 text-center"
      />
      <input
        type="password"
        required
        minLength={6}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        placeholder="비밀번호"
        className="w-full max-w-xs rounded border border-(--border) px-3 py-2 text-center"
      />

      <button
        type="submit"
        disabled={submitting}
        className="w-full max-w-xs rounded bg-(--accent) px-3 py-2 text-sm text-white disabled:opacity-50"
      >
        {submitting
          ? "처리하는 중..."
          : passwordMode === "signup"
            ? "가입하기"
            : "로그인"}
      </button>

      <button
        type="button"
        onClick={() => {
          setPasswordMode(passwordMode === "signup" ? "login" : "signup");
          setErrorMessage("");
        }}
        className="text-sm opacity-70"
      >
        {passwordMode === "signup"
          ? "이미 계정이 있어요"
          : "계정이 없어요, 회원가입 할게요"}
      </button>

      {errorMessage && <p className="text-sm text-red-500">{errorMessage}</p>}

      <div className="flex w-full max-w-xs items-center gap-2 text-xs opacity-50">
        <span className="h-px flex-1 bg-(--border)" />
        또는
        <span className="h-px flex-1 bg-(--border)" />
      </div>

      <button
        type="button"
        onClick={() => switchView("magicLinkRequest")}
        className="w-full max-w-xs rounded border border-(--border) px-3 py-2 text-sm"
      >
        이메일 로그인 링크 받기
      </button>
    </form>
  );
}

export default Login;
