import { useState } from "react";
import { KeyRound, Loader2, Sparkles } from "lucide-react";
import { api, auth } from "../api";

export default function Login({ onLogin }: { onLogin: () => void }) {
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (await api.verifyToken(token.trim())) {
        auth.setToken(token.trim());
        onLogin();
      } else {
        setError("Geçersiz erişim anahtarı");
      }
    } catch {
      setError("Sunucuya ulaşılamıyor");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-6">
      <form onSubmit={handleSubmit} className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-8 animate-slide-up">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mb-5 shadow-lg shadow-indigo-500/25">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-xl font-bold text-slate-800">Chatbot Panel</h1>
        <p className="text-sm text-slate-500 mt-1 mb-6">Devam etmek için admin erişim anahtarını girin.</p>

        <label className="block text-sm font-semibold text-slate-700 mb-2">Erişim Anahtarı</label>
        <div className="relative">
          <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="password"
            autoFocus
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
            placeholder="ADMIN_TOKEN"
          />
        </div>
        {error && <p className="text-sm text-red-600 mt-2">{error}</p>}

        <button
          type="submit"
          disabled={loading || !token.trim()}
          className="w-full mt-5 flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white py-3 rounded-xl font-medium text-sm hover:shadow-lg hover:shadow-indigo-500/25 disabled:opacity-50 transition-all"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          Giriş Yap
        </button>

        <p className="text-xs text-slate-400 mt-5 leading-relaxed">
          Anahtar <code className="bg-slate-100 px-1 rounded">.env</code> dosyasındaki <code className="bg-slate-100 px-1 rounded">ADMIN_TOKEN</code> değeridir.
          Ayarlanmadıysa <code className="bg-slate-100 px-1 rounded">backend/database/admin_token.txt</code> dosyasında bulunur.
        </p>
      </form>
    </div>
  );
}
