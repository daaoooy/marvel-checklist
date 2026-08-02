import { useState } from "react";
import { LogOut } from "lucide-react";
import "./App.css";
import TmdbTitlesPreview from "./features/checklist/components/TmdbTitlesPreview";
import Login from "@/features/auth/components/Login";
import useSession from "@/features/auth/hooks/useSession";
import { supabase } from "@/lib/supabaseClient";

function App() {
  const [showTmdbPreview, setShowTmdbPreview] = useState(false);
  const { session, loading } = useSession();

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <p className="status">불러오는 중...</p>
      </div>
    );
  }

  if (!session) {
    return <Login />;
  }

  if (showTmdbPreview) {
    return <TmdbTitlesPreview onBack={() => setShowTmdbPreview(false)} />;
  }

  return (
    <div className="relative flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <button
        onClick={() => supabase.auth.signOut()}
        className="absolute top-4 right-4 flex items-center gap-1 text-sm text-(--text)"
      >
        <LogOut size={16} />
        로그아웃
      </button>
      <h1>MCU WATCH LIST</h1>
      <p className="status">구현 중</p>
      <button
        onClick={() => setShowTmdbPreview(true)}
        className="rounded border border-(--accent) px-3 py-1.5 text-sm text-(--accent)"
      >
        TMDB 목록 미리보기
      </button>
    </div>
  );
}

export default App;
