import { useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabaseClient";
import {
  birthdateToDigits,
  getSyntheticCredentials,
  parseNameAndBirthdate,
} from "../lib/syntheticCredentials";

type CredentialMode = "login" | "signup";
type View = "credential" | "magicLinkRequest" | "magicLinkSent";

function friendlyErrorMessage(message: string) {
  if (message.includes("already registered")) {
    return "이미 같은 이름 + 생년월일로 가입되어 있어요";
  }
  if (message.includes("Invalid login credentials")) {
    return "이름 또는 생년월일이 일치하지 않아요";
  }
  return message;
}

function Login() {
  const [view, setView] = useState<View>("credential");
  const [credentialMode, setCredentialMode] = useState<CredentialMode>("login");
  const [name, setName] = useState("");
  const [birthdate, setBirthdate] = useState("");
  const [loginInput, setLoginInput] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleCredentialSubmit(event: FormEvent) {
    event.preventDefault();
    setErrorMessage("");

    if (credentialMode === "signup") {
      const birthdateDigits = birthdateToDigits(birthdate);
      setSubmitting(true);
      const { email: syntheticEmail, password } = await getSyntheticCredentials(name, birthdateDigits);
      const { error } = await supabase.auth.signUp({
        email: syntheticEmail,
        password,
        options: { data: { name, birthdate: birthdateDigits } },
      });
      setSubmitting(false);
      if (error) setErrorMessage(friendlyErrorMessage(error.message));
      return;
    }

    const parsed = parseNameAndBirthdate(loginInput);
    if (!parsed) {
      setErrorMessage("이름 뒤에 생년월일 8자리를 입력해주세요 (예: 홍길동 19990101 또는 홍길동19990101)");
      return;
    }
    setSubmitting(true);
    const { email: syntheticEmail, password } = await getSyntheticCredentials(
      parsed.name,
      parsed.birthdateDigits,
    );
    const { error } = await supabase.auth.signInWithPassword({ email: syntheticEmail, password });
    setSubmitting(false);
    if (error) setErrorMessage(friendlyErrorMessage(error.message));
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
        <h2 className="brand-title text-4xl">MCU WATCH LIST</h2>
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
        <h2 className="brand-title text-4xl">MCU WATCH LIST</h2>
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
          onClick={() => switchView("credential")}
          className="text-sm opacity-70"
        >
          이름 + 생년월일로 로그인
        </button>
        {errorMessage && <p className="text-sm text-red-500">{errorMessage}</p>}
      </form>
    );
  }

  return (
    <form
      onSubmit={handleCredentialSubmit}
      className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center"
    >
      <h2 className="brand-title text-4xl">MCU WATCH LIST</h2>
      <p className="status">
        {credentialMode === "signup" ? "회원가입" : "로그인"}
      </p>

      {credentialMode === "signup" ? (
        <>
          <input
            type="text"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="이름"
            className="w-full max-w-xs rounded border border-(--border) px-3 py-2 text-center"
          />
          <input
            type="text"
            required
            inputMode="numeric"
            pattern="\d{8}"
            title="생년월일 8자리 (예: 19990101)"
            maxLength={8}
            value={birthdate}
            onChange={(event) => setBirthdate(event.target.value)}
            placeholder="생년월일 (19990101)"
            className="w-full max-w-xs rounded border border-(--border) px-3 py-2 text-center"
          />
        </>
      ) : (
        <input
          type="text"
          required
          value={loginInput}
          onChange={(event) => setLoginInput(event.target.value)}
          placeholder="예: 홍길동 19990101"
          className="w-full max-w-xs rounded border border-(--border) px-3 py-2 text-center"
        />
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full max-w-xs rounded bg-(--accent) px-3 py-2 text-sm text-white disabled:opacity-50"
      >
        {submitting
          ? "처리하는 중..."
          : credentialMode === "signup"
            ? "가입하기"
            : "로그인"}
      </button>

      <button
        type="button"
        onClick={() => {
          setCredentialMode(credentialMode === "signup" ? "login" : "signup");
          setErrorMessage("");
        }}
        className="text-sm opacity-70"
      >
        {credentialMode === "signup"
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
