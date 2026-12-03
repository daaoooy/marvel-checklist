import { useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { Moon, Sun, Monitor, X } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { applyTheme, getStoredTheme, type ThemePreference } from "@/lib/theme";
import AboutModal from "./AboutModal";

type SettingsModalProps = {
  session: Session;
  onClose: () => void;
  onLogout: () => void;
};

const THEME_OPTIONS: {
  value: ThemePreference;
  label: string;
  Icon: typeof Sun;
}[] = [
  { value: "system", label: "시스템", Icon: Monitor },
  { value: "light", label: "라이트", Icon: Sun },
  { value: "dark", label: "다크", Icon: Moon },
];

function SettingsModal({ session, onClose, onLogout }: SettingsModalProps) {
  const [theme, setTheme] = useState<ThemePreference>(getStoredTheme);
  const [name, setName] = useState(
    (session.user.user_metadata.name as string) ?? "",
  );
  const [nameStatus, setNameStatus] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [resetConfirming, setResetConfirming] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [deleteConfirming, setDeleteConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [aboutOpen, setAboutOpen] = useState(false);

  function handleThemeChange(next: ThemePreference) {
    setTheme(next);
    applyTheme(next);
  }

  async function handleSaveName(event: FormEvent) {
    event.preventDefault();
    setSavingName(true);
    setNameStatus("");
    const { error } = await supabase.auth.updateUser({
      data: { name: name.trim() },
    });
    setSavingName(false);
    setNameStatus(error ? error.message : "저장했어요");
  }

  async function handleResetData() {
    setResetting(true);
    setErrorMessage("");
    const userId = session.user.id;
    const { error } = await Promise.all([
      supabase.from("movie_watch_log").delete().eq("user_id", userId),
      supabase.from("episode_watch_log").delete().eq("user_id", userId),
      supabase.from("movie_watch_status").delete().eq("user_id", userId),
      supabase.from("episode_watch_status").delete().eq("user_id", userId),
    ]).then((results) => ({
      error: results.find((r) => r.error)?.error ?? null,
    }));
    setResetting(false);
    if (error) {
      setErrorMessage(error.message);
      return;
    }
    window.location.reload();
  }

  async function handleDeleteAccount() {
    setDeleting(true);
    setErrorMessage("");
    const { error } = await supabase.rpc("delete_user_account");
    if (error) {
      setDeleting(false);
      setErrorMessage(error.message);
      return;
    }
    await supabase.auth.signOut();
    window.location.reload();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-sm flex-col gap-5 overflow-y-auto rounded-lg bg-(--bg) p-6 shadow-sm"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg">설정</h2>
          <button type="button" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </div>

        <div className="flex gap-2 flex-col">
          <p className="text-sm opacity-70">테마</p>
          <div className="flex gap-1.5">
            {THEME_OPTIONS.map(({ value, label, Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => handleThemeChange(value)}
                className={
                  theme === value
                    ? "flex flex-1 flex-col items-center gap-1 rounded border border-(--accent) bg-(--accent-bg) py-2 text-xs text-(--accent)"
                    : "flex flex-1 flex-col items-center gap-1 rounded border border-(--border) py-2 text-xs opacity-70"
                }
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSaveName} className="flex flex-col gap-2">
          <p className="text-sm opacity-70">이름</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full flex-1 rounded border border-(--border) px-3 py-1.5 text-sm"
            />
            <button
              type="submit"
              disabled={savingName || name.trim() === ""}
              className="shrink-0 rounded bg-(--accent) px-3 py-1.5 text-sm text-white disabled:opacity-50"
            >
              {savingName ? "저장 중..." : "저장"}
            </button>
          </div>
          {nameStatus && <p className="text-xs opacity-70">{nameStatus}</p>}
        </form>

        <button
          type="button"
          onClick={onLogout}
          className="rounded border border-(--border) px-3 py-2 text-sm"
        >
          로그아웃
        </button>

        <div className="flex flex-col gap-2 border-t border-(--border) pt-4">
          <p className="text-xs opacity-50">아래 작업은 되돌릴 수 없어요.</p>

          {resetConfirming ? (
            <div className="flex flex-col gap-2 rounded border border-(--accent-border) bg-(--accent-bg) p-3 text-sm">
              <p>정말로 모든 시청 기록을 초기화할까요? 되돌릴 수 없어요.</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setResetConfirming(false)}
                  className="rounded px-3 py-1.5 text-xs opacity-70"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={handleResetData}
                  disabled={resetting}
                  className="rounded bg-(--accent) px-3 py-1.5 text-xs text-white disabled:opacity-50"
                >
                  {resetting ? "초기화 중..." : "초기화할게요"}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setResetConfirming(true)}
              className="rounded border border-(--border) px-3 py-2 text-left text-sm text-(--accent)"
            >
              데이터 초기화
            </button>
          )}

          {deleteConfirming ? (
            <div className="flex flex-col gap-2 rounded border border-(--accent-border) bg-(--accent-bg) p-3 text-sm">
              <p>
                정말로 회원 탈퇴할까요? 계정과 모든 데이터가 삭제되고 되돌릴 수
                없어요.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteConfirming(false)}
                  className="rounded px-3 py-1.5 text-xs opacity-70"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={deleting}
                  className="rounded bg-(--accent) px-3 py-1.5 text-xs text-white disabled:opacity-50"
                >
                  {deleting ? "탈퇴 중..." : "탈퇴할게요"}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setDeleteConfirming(true)}
              className="rounded border border-(--border) px-3 py-2 text-left text-sm text-(--accent)"
            >
              회원 탈퇴
            </button>
          )}

          {errorMessage && (
            <p className="text-xs text-red-500">{errorMessage}</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setAboutOpen(true)}
          className="border-t border-(--border) pt-4 text-left text-sm opacity-70"
        >
          저작권/라이선스
        </button>
      </div>

      {aboutOpen && <AboutModal onClose={() => setAboutOpen(false)} />}
    </div>
  );
}

export default SettingsModal;
