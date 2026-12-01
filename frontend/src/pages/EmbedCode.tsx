import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Copy, Check } from "lucide-react";
import { api } from "../api";

export default function EmbedCode() {
  const { id } = useParams<{ id: string }>();
  const [bot, setBot] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [serverUrl, setServerUrl] = useState("http://localhost:8000");

  useEffect(() => {
    if (id) api.getBot(id).then(setBot).catch(() => {});
  }, [id]);

  const embedCode = `<script src="${serverUrl}/widget/chatbot.js" data-bot-id="${id}"></script>`;

  function handleCopy() {
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (!bot) return <div className="text-slate-500">Yükleniyor...</div>;

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-4 mb-8">
        <Link to={`/bots/${id}`} className="p-2 hover:bg-slate-100 rounded-lg"><ArrowLeft className="w-5 h-5" /></Link>
        <h2 className="text-3xl font-bold text-slate-800">Embed Kodu</h2>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Sunucu URL'si</label>
          <input type="text" value={serverUrl} onChange={(e) => setServerUrl(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="https://your-server.com" />
          <p className="text-sm text-slate-500 mt-1">Chatbot sunucunuzun erişilebilir adresi</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Embed Kodu</label>
          <div className="relative">
            <pre className="bg-slate-900 text-green-400 p-4 rounded-lg text-sm overflow-x-auto">
              <code>{embedCode}</code>
            </pre>
            <button onClick={handleCopy}
              className="absolute top-3 right-3 p-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors">
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-semibold text-blue-800 mb-2">Nasıl Kullanılır?</h4>
          <ol className="text-sm text-blue-700 space-y-2 list-decimal list-inside">
            <li>Yukarıdaki sunucu URL'sini kendi sunucu adresinizle değiştirin</li>
            <li>Embed kodunu kopyalayın</li>
            <li>Web sitenizin HTML'inde <code className="bg-blue-100 px-1 rounded">&lt;/body&gt;</code> etiketinden hemen önce yapıştırın</li>
            <li>Sayfanızı yenileyin — sağ altta chat widget'ı görünecektir</li>
          </ol>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <h4 className="font-semibold text-amber-800 mb-2">Opsiyonel Ayarlar</h4>
          <p className="text-sm text-amber-700 mb-2">Script etiketine ekleyebileceğiniz opsiyonel parametreler:</p>
          <pre className="bg-white border border-amber-200 p-3 rounded text-xs text-slate-700 overflow-x-auto">{`<script
  src="${serverUrl}/widget/chatbot.js"
  data-bot-id="${id}"
  data-position="bottom-left"
></script>`}</pre>
          <ul className="text-sm text-amber-700 mt-2 space-y-1">
            <li><code className="bg-amber-100 px-1 rounded">data-position</code>: "bottom-right" (varsayılan) veya "bottom-left"</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
