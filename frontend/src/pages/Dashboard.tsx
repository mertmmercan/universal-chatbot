import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bot, Database, MessageSquare, Zap, Plus } from "lucide-react";
import { api } from "../api";

export default function Dashboard() {
  const [bots, setBots] = useState<any[]>([]);
  const [ollamaStatus, setOllamaStatus] = useState<string>("checking");

  useEffect(() => {
    api.listBots().then(setBots).catch(() => {});
    api.ollamaHealth().then((d: any) => setOllamaStatus(d.status)).catch(() => setOllamaStatus("offline"));
  }, []);

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Dashboard</h2>
          <p className="text-slate-500 mt-1">Chatbot platformunuza genel bakış</p>
        </div>
        <Link
          to="/bots/create"
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-5 h-5" /> Yeni Bot
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-indigo-100 rounded-lg"><Bot className="w-5 h-5 text-indigo-600" /></div>
            <span className="text-slate-500 text-sm">Toplam Bot</span>
          </div>
          <p className="text-3xl font-bold text-slate-800">{bots.length}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 rounded-lg"><Zap className="w-5 h-5 text-green-600" /></div>
            <span className="text-slate-500 text-sm">Ollama Durumu</span>
          </div>
          <p className={`text-lg font-semibold ${ollamaStatus === "online" ? "text-green-600" : "text-red-500"}`}>
            {ollamaStatus === "online" ? "Çalışıyor" : ollamaStatus === "checking" ? "Kontrol ediliyor..." : "Çevrimdışı"}
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-100 rounded-lg"><MessageSquare className="w-5 h-5 text-purple-600" /></div>
            <span className="text-slate-500 text-sm">Aktif Sektörler</span>
          </div>
          <p className="text-3xl font-bold text-slate-800">
            {new Set(bots.map((b: any) => b.sector)).size}
          </p>
        </div>
      </div>

      {bots.length > 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="p-6 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-800">Botlarınız</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {bots.map((bot: any) => (
              <Link key={bot.id} to={`/bots/${bot.id}`} className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold" style={{ background: bot.primary_color }}>
                    {bot.name[0]}
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">{bot.name}</p>
                    <p className="text-sm text-slate-500">{bot.sector}</p>
                  </div>
                </div>
                <span className="text-sm text-slate-400">{new Date(bot.created_at).toLocaleDateString("tr-TR")}</span>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
          <Bot className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-800 mb-2">Henüz bot yok</h3>
          <p className="text-slate-500 mb-6">İlk chatbotunuzu oluşturarak başlayın</p>
          <Link to="/bots/create" className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-700">
            <Plus className="w-5 h-5" /> İlk Botunuzu Oluşturun
          </Link>
        </div>
      )}
    </div>
  );
}
