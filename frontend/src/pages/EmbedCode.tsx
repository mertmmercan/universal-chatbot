import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Copy, Check, ExternalLink, Terminal } from "lucide-react";
import { api } from "../api";

export default function EmbedCode() {
  const { id } = useParams<{ id: string }>();
  const [bot, setBot] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [copiedFull, setCopiedFull] = useState(false);
  const [serverUrl, setServerUrl] = useState("http://localhost:8000");

  useEffect(() => {
    if (id) api.getBot(id).then(setBot).catch(() => {});
  }, [id]);

  const embedCode = `<script src="${serverUrl}/widget/chatbot.js" data-bot-id="${id}"></script>`;
  const fullEmbed = `<script\n  src="${serverUrl}/widget/chatbot.js"\n  data-bot-id="${id}"\n  data-position="bottom-right"\n></script>`;

  function handleCopy(code: string, setter: (v: boolean) => void) {
    navigator.clipboard.writeText(code);
    setter(true);
    setTimeout(() => setter(false), 2000);
  }

  if (!bot) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link to={`/bots/${id}`} className="p-2.5 hover:bg-white rounded-xl transition-colors">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </Link>
        <div>
          <h2 className="text-xl font-bold text-slate-800">Embed Kodu</h2>
          <p className="text-xs text-slate-500 mt-0.5">{bot.name} — Web sitenize entegre edin</p>
        </div>
      </div>

      <div className="space-y-5">
        {/* Server URL */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 animate-slide-up">
          <label className="block text-sm font-semibold text-slate-700 mb-2">Sunucu URL'si</label>
          <input
            type="text"
            value={serverUrl}
            onChange={(e) => setServerUrl(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
            placeholder="https://your-server.com"
          />
          <p className="text-xs text-slate-400 mt-2">Chatbot sunucunuzun dışarıdan erişilebilir adresi</p>
        </div>

        {/* Simple Embed */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 animate-slide-up" style={{ animationDelay: "50ms" }}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-indigo-600" />
              <label className="text-sm font-semibold text-slate-700">Basit Entegrasyon</label>
            </div>
            <span className="text-[10px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full uppercase tracking-wider">Önerilen</span>
          </div>
          <div className="relative group">
            <pre className="bg-slate-900 text-emerald-400 p-5 rounded-xl text-sm overflow-x-auto font-mono leading-relaxed">
              <code>{embedCode}</code>
            </pre>
            <button
              onClick={() => handleCopy(embedCode, setCopied)}
              className={`absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                copied
                  ? "bg-emerald-500 text-white"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white opacity-0 group-hover:opacity-100"
              }`}
            >
              {copied ? <><Check className="w-3 h-3" /> Kopyalandı</> : <><Copy className="w-3 h-3" /> Kopyala</>}
            </button>
          </div>
        </div>

        {/* Full Embed */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 animate-slide-up" style={{ animationDelay: "100ms" }}>
          <div className="flex items-center gap-2 mb-3">
            <Terminal className="w-4 h-4 text-purple-600" />
            <label className="text-sm font-semibold text-slate-700">Tüm Parametreler</label>
          </div>
          <div className="relative group">
            <pre className="bg-slate-900 text-purple-400 p-5 rounded-xl text-sm overflow-x-auto font-mono leading-relaxed">
              <code>{fullEmbed}</code>
            </pre>
            <button
              onClick={() => handleCopy(fullEmbed, setCopiedFull)}
              className={`absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                copiedFull
                  ? "bg-emerald-500 text-white"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white opacity-0 group-hover:opacity-100"
              }`}
            >
              {copiedFull ? <><Check className="w-3 h-3" /> Kopyalandı</> : <><Copy className="w-3 h-3" /> Kopyala</>}
            </button>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 rounded-2xl p-6 animate-slide-up" style={{ animationDelay: "150ms" }}>
          <h4 className="font-semibold text-indigo-800 mb-3 text-sm flex items-center gap-2">
            <ExternalLink className="w-4 h-4" />
            Nasıl Kullanılır?
          </h4>
          <ol className="text-sm text-indigo-700/80 space-y-2.5">
            <li className="flex gap-3">
              <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold shrink-0">1</span>
              <span>Sunucu URL'sini kendi sunucu adresinizle değiştirin</span>
            </li>
            <li className="flex gap-3">
              <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold shrink-0">2</span>
              <span>Embed kodunu kopyalayın</span>
            </li>
            <li className="flex gap-3">
              <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold shrink-0">3</span>
              <span>Web sitenizin HTML'inde <code className="bg-indigo-100 px-1.5 py-0.5 rounded text-xs font-mono">&lt;/body&gt;</code> etiketinden hemen önce yapıştırın</span>
            </li>
            <li className="flex gap-3">
              <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold shrink-0">4</span>
              <span>Sayfanızı yenileyin — sağ altta chat widget'ı görünecektir</span>
            </li>
          </ol>
        </div>

        {/* Parameters */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 animate-slide-up" style={{ animationDelay: "200ms" }}>
          <h4 className="font-semibold text-slate-700 mb-4 text-sm">Kullanılabilir Parametreler</h4>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl">
              <code className="text-xs font-mono bg-white px-2 py-1 rounded-lg border border-slate-200 text-indigo-600 shrink-0">data-bot-id</code>
              <div>
                <p className="text-sm text-slate-600">Bot'un benzersiz kimliği</p>
                <p className="text-xs text-slate-400 mt-0.5">Zorunlu parametre</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl">
              <code className="text-xs font-mono bg-white px-2 py-1 rounded-lg border border-slate-200 text-indigo-600 shrink-0">data-position</code>
              <div>
                <p className="text-sm text-slate-600">"bottom-right" (varsayılan) veya "bottom-left"</p>
                <p className="text-xs text-slate-400 mt-0.5">Widget'ın konumu</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
