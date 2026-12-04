import "./App.css";
import Footer from "@/shared/components/Footer";
import Checklist from "@/features/checklist/components/Checklist";
import Login from "@/features/auth/components/Login";
import useSession from "@/features/auth/hooks/useSession";
import { supabase } from "@/lib/supabaseClient";

function App() {
  const { session, loading } = useSession();

  return (
    <>
      {loading ? (
        <div className="flex flex-1 items-center justify-center p-6">
          <p className="status">불러오는 중...</p>
        </div>
      ) : session ? (
        <Checklist onLogout={() => supabase.auth.signOut()} />
      ) : (
        <Login />
      )}
      <Footer />
    </>
  );
}

export default App;
